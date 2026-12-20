import type { Session } from "./schema.js";
export const levels = ["high", "medium", "low"];
export function stats(s: Session) {
  const confirmed = s.findings.filter((f) => f.status === "confirmed");
  const count = (status: string) =>
    s.findings.filter((f) => f.status === status).length;
  return {
    confirmed,
    counts: levels.map((l) => confirmed.filter((f) => f.severity === l).length),
    candidate: count("candidate"),
    unverified: count("unverified"),
    rejected: count("rejected"),
  };
}
export function report(s: Session) {
  const { confirmed, counts, candidate, unverified, rejected } = stats(s);
  const title =
    (s.synthetic ? "SYNTHETIC PRACTICE · " : "") + "WebGuard — " + s.name;
  const sections = [
    [
      "Executive summary",
      s.target + " · " + s.createdAt,
      confirmed.length +
        (confirmed.length === 1
          ? " confirmed issue. "
          : " confirmed issues. ") +
        (confirmed.length
          ? "Prioritize " + confirmed[0].title + "."
          : "No confirmed findings. This does not establish safety."),
      levels.map((l, i) => counts[i] + " " + l).join(" · "),
      candidate +
        " candidates · " +
        unverified +
        " unverified · " +
        rejected +
        " rejected",
    ],
    [
      "Scope and methodology",
      ...s.allowedPaths.map((p) => s.allowedOrigins[0] + p),
      "Authorization recorded locally. Approved TCP ports: " +
        (s.ports.join(", ") || "none") +
        ".",
      "Offline review of supplied observations using deterministic rules and analyst decisions. Sources: " +
        ([...new Set(s.observations.map((o) => o.source))].join(", ") ||
          "none") +
        ".",
    ],
    [
      "Remediation priorities",
      ...confirmed.map((f, i) => i + 1 + ". " + f.rule + " — " + f.remediation),
      "Verify changes by repeating only the approved observation.",
    ],
    ...confirmed.map((f) => [
      f.rule + " · " + f.title,
      f.url,
      f.severity + " risk · " + f.confidence + " confidence",
      f.rationale,
      f.impact,
      f.remediation,
      "Evidence: " + f.evidence.join(", "),
    ]),
    [
      "Limitations",
      "Point-in-time evidence only. No authenticated testing, exploitation, crawling or assurance of security. Imported facts depend on the supplied records. Cookie values, raw headers and tool messages omitted.",
    ],
    ...s.observations.map((o) => [
      "Evidence · " + o.id,
      o.source + " · " + o.observedAt,
      o.url,
      JSON.stringify(o.facts),
      "SHA-256 · " + o.sha256,
    ]),
  ];
  return {
    title,
    sections,
    counts: {
      high: counts[0],
      medium: counts[1],
      low: counts[2],
      candidate,
      unverified,
      rejected,
    },
    confirmed,
    evidence: s.observations,
  };
}
export function render(s: Session, format: string) {
  const data = report(s);
  if (format === "json") return JSON.stringify(data, null, 2);
  if (format === "markdown")
    return (
      "# " +
      data.title +
      "\n\n" +
      data.sections
        .map(
          ([heading, ...lines]) =>
            "## " + heading + "\n\n" + lines.join("\n\n"),
        )
        .join("\n\n")
    );
  const esc = (v: string) =>
    v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>' +
    esc(data.title) +
    "</title><style>@page{size:A4;margin:16mm}body{font:11pt/1.55 system-ui;color:#13233b;max-width:780px;margin:auto;overflow-wrap:anywhere}section{break-inside:avoid}h2{color:#09685d;font-size:15pt;border-bottom:1px solid #bdd}</style><h1>" +
    esc(data.title) +
    "</h1>" +
    data.sections
      .map(
        ([h, ...lines]) =>
          "<section><h2>" +
          esc(h) +
          "</h2>" +
          lines.map((l) => "<p>" + esc(l) + "</p>").join("") +
          "</section>",
      )
      .join("") +
    "</html>"
  );
}
