import { z } from "zod";
export class Fault extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function check(
  ok: unknown,
  message = "Invalid evidence or unsupported format.",
  status = 400,
): asserts ok {
  if (!ok) throw new Fault(message, status);
}
const text = (max: number) =>
  z
    .string()
    .trim()
    .min(3)
    .max(max)
    .regex(/^[a-zA-Z0-9 .,()'/-]+$/)
    .refine(
      (s) => !/(bearer|password|cookie=|token|secret|[a-z0-9]{32})/i.test(s),
    );
const path = z
  .string()
  .max(180)
  .regex(
    /^\/(?:[\w-]{1,32}(?:\.[\w-]{1,16})?\/)*(?:[\w-]{1,32}(?:\.[\w-]{1,16})?)?$/,
  );
const origin = z
  .string()
  .max(255)
  .regex(/^https?:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/)
  .refine(
    (s) => !/\.(localhost|local|internal|home|lan|arpa|invalid|onion)$/.test(s),
  );
export const create = z
  .strictObject({
    name: text(64),
    target: z.string().max(440),
    authorizationRef: text(96),
    authorized: z.literal(true),
    allowedOrigins: z.array(origin).length(1),
    allowedPaths: z.array(path).min(1).max(20),
    ports: z
      .array(z.union([z.literal(80), z.literal(443)]))
      .max(2)
      .default([]),
    portsAuthorized: z.boolean().default(false),
    synthetic: z.boolean().default(false),
  })
  .refine((s) => !s.ports.length || s.portsAuthorized, {
    path: ["portsAuthorized"],
  })
  .refine((s) => s.synthetic === s.allowedOrigins[0]?.endsWith(".test"), {
    path: ["synthetic"],
  });
export type Scope = z.infer<typeof create>;
export function scope(s: Scope, url: string) {
  check(
    s.allowedPaths.some((p) => s.allowedOrigins[0] + p === url),
    "Outside authorized scope.",
    403,
  );
  return url;
}
export const review = z
  .strictObject({
    assessmentId: z.uuid(),
    status: z.enum(["confirmed", "unverified", "rejected", "candidate"]),
    severity: z.enum(["low", "medium", "high"]),
    rationale: text(350),
  })
  .refine((r) => r.severity !== "high" || r.rationale.length >= 30);
export type Observation = {
  id: string;
  source: string;
  url: string;
  observedAt: string;
  sha256: string;
  facts: unknown;
};
export type Finding = import("./rules.js").Issue & {
  id: string;
  url: string;
  rationale: string;
  evidence: string[];
};
export type Summary = Scope & { id: string; createdAt: string };
export type Session = Summary & {
  observations: Observation[];
  findings: Finding[];
  events: {
    findingId: string;
    status: string;
    reason: string;
    createdAt: string;
    severity: string;
  }[];
};
