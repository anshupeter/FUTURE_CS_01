import { createRequire } from "node:module";
import { z } from "zod";
import { evaluate, issue, type Issue } from "./rules.js";
import { scope, check, type Scope } from "./schema.js";
const sax = createRequire(import.meta.url)("sax");
export type RecordInput = {
  source: string;
  url: string;
  observedAt: string;
  facts: unknown;
  issues: Issue[];
};
const zap = z.object({
  site: z
    .array(
      z.object({
        "@name": z.string(),
        alerts: z
          .array(
            z.object({
              pluginid: z.coerce.string().regex(/^[1-9]\d{0,5}$/),
              riskcode: z.coerce.string().regex(/^[0123]$/),
              instances: z
                .array(z.object({ uri: z.string() }))
                .min(1)
                .max(100),
            }),
          )
          .max(100),
      }),
    )
    .length(1),
});
const envelope = z.strictObject({
  source: z.enum(["DevTools", "ZAP", "Nmap"]),
  version: z.string().regex(/^\d+(?:\.\d+){0,3}$/),
  observedAt: z.iso.datetime().refine((s) => Date.parse(s) <= Date.now()),
  url: z.string(),
  confirmed: z.literal(true),
  unexpected: z.array(z.number().int()).max(2).default([]),
  content: z.string().min(1).max(524288),
});
export function parseImport(s: Scope, body: unknown): RecordInput[] {
  const b = envelope.parse(body),
    url = scope(s, b.url),
    source = b.source + " " + b.version,
    observedAt = b.observedAt;
  check(
    Buffer.byteLength(b.content) <= 524288,
    "Evidence exceeds 512 KiB.",
    413,
  );
  const base = { source, url, observedAt };
  if (b.source === "Nmap") {
    check(
      s.portsAuthorized && s.ports.length,
      "Separate port approval required.",
      403,
    );
    const ports = xml(b.content, new URL(url).hostname, s.ports);
    check(
      b.unexpected.every((p) =>
        ports.some((x) => x.port === p && x.state === "open"),
      ),
    );
    return [
      {
        ...base,
        facts: { ports, unexpected: b.unexpected },
        issues: b.unexpected.map((p) => ({
          ...issue("WG10"),
          rule: "WG10-" + p,
          title: "Unexpected open TCP port " + p,
        })),
      },
    ];
  }
  const data = JSON.parse(b.content.trim());
  if (b.source === "DevTools")
    return [{ ...base, ...evaluate(data, url, observedAt) }];
  const site = zap.parse(data).site[0];
  check(
    site["@name"].replace(/\/$/, "") === s.allowedOrigins[0],
    "ZAP site outside scope.",
    403,
  );
  const rows: RecordInput[] = [];
  for (const alert of site.alerts)
    for (const { uri } of alert.instances) {
      const id = alert.pluginid;
      const mapped = (
        {
          10038: "WG02",
          10020: "WG03",
          10021: "WG04",
          10035: "WG01",
          10010: "WG06",
          10011: "WG05",
          10054: "WG07",
        } as const
      )[Number(id) as 10038 | 10020 | 10021 | 10035 | 10010 | 10011 | 10054];
      const issues: Issue[] =
        alert.riskcode === "0"
          ? []
          : mapped
            ? [
                {
                  ...issue(mapped),
                  rule: "ZAP-" + id,
                  confidence: "low",
                  title: "Passive alert · " + issue(mapped).title,
                },
              ]
            : [
                {
                  rule: "ZAP-" + id,
                  title: "Passive alert " + id,
                  severity: Number(alert.riskcode) >= 2 ? "medium" : "low",
                  confidence: "low",
                  status: "candidate",
                  impact:
                    "Applicability and business impact need analyst review.",
                  remediation:
                    "Verify the alert against the original passive report and review the rule guidance before applying a fix.",
                },
              ];
      rows.push({
        ...base,
        url: scope(s, uri),
        facts: { pluginId: id, reportedRisk: alert.riskcode },
        issues,
      });
      check(rows.length <= 100, "Limit imports to 100 instances.", 413);
    }
  check(rows.length, "No passive instances found.");
  return rows;
}
function xml(raw: string, host: string, approved: number[]) {
  check(!/<!|\0|<\?(?!xml(?:\s|-)\b)/i.test(raw));
  const parser = sax.parser(true, { strictEntities: true }),
    stack: string[] = [],
    ports: { port: number; state: string }[] = [];
  let hosts = 0,
    named = false,
    nodes = 0,
    root = 0;
  parser.onopentag = ({
    name,
    attributes: a,
  }: {
    name: string;
    attributes: Record<string, string>;
  }) => {
    stack.push(name);
    const route = stack.join("/");
    check(
      ++nodes <= 3000 &&
        stack.length <= 16 &&
        !/script$|^os$|^extraports$/.test(name),
    );
    if (stack.length === 1) check(name === "nmaprun" && ++root === 1);
    if (name === "host") check(route === "nmaprun/host" && ++hosts === 1);
    if (name === "hostname") {
      check(
        route === "nmaprun/host/hostnames/hostname" && a.name === host,
        "Host outside scope.",
        403,
      );
      named = true;
    }
    if (name === "port") {
      const port = Number(a.portid);
      check(
        route === "nmaprun/host/ports/port" &&
          a.protocol === "tcp" &&
          approved.includes(port) &&
          String(port) === a.portid &&
          !ports.some((x) => x.port === port),
        "Unapproved or duplicate port.",
        403,
      );
      ports.push({ port, state: "" });
    }
    if (name === "state") {
      const item = ports.at(-1);
      check(
        route === "nmaprun/host/ports/port/state" &&
          item &&
          !item.state &&
          ["open", "closed", "filtered"].includes(a.state),
      );
      item.state = a.state;
    }
  };
  parser.onclosetag = () => stack.pop();
  parser.write(raw).close();
  check(named && ports.length && ports.every((x) => x.state));
  return ports;
}
