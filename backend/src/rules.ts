import { z } from "zod";
export const manual = z.strictObject({
  status: z.number().int().min(100).max(599).nullable(),
  html: z.boolean(),
  headers: z.record(
    z.string().regex(/^[a-zA-Z0-9-]{1,64}$/),
    z.string().max(4096),
  ),
  cookies: z
    .array(
      z.strictObject({
        flags: z.string().max(2048),
        session: z.boolean(),
        needsJS: z.boolean(),
      }),
    )
    .max(50),
  tls: z
    .strictObject({
      verified: z.boolean(),
      expires: z.iso.datetime().optional(),
      starts: z.iso.datetime().optional(),
      issuer: z
        .string()
        .max(80)
        .regex(/^[\w .,'-]+$/)
        .refine((s) => !/(secret|token|password|bearer|[a-z0-9]{32})/i.test(s))
        .optional(),
    })
    .optional(),
});
export const catalog = {
  WG01: [
    "Missing HSTS",
    "Returning visitors may use an insecure connection.",
    "Verify HTTPS coverage before enabling Strict-Transport-Security.",
  ],
  WG02: [
    "Missing content security policy",
    "HTML lacks an enforced browser resource policy. This does not establish script injection.",
    "Test a restrictive Content-Security-Policy before enforcement.",
  ],
  WG03: [
    "Missing frame protection",
    "Embedding could mislead users on interactive pages.",
    "Set CSP frame-ancestors or a suitable X-Frame-Options policy.",
  ],
  WG04: [
    "MIME sniffing protection absent",
    "Browsers may interpret content as an unintended type.",
    "Set accurate MIME types and X-Content-Type-Options to nosniff.",
  ],
  WG05: [
    "Session cookie without Secure",
    "Session data could travel over plaintext HTTP.",
    "Enforce HTTPS and set Secure.",
  ],
  WG06: [
    "Session cookie without HttpOnly",
    "Page scripts may read session data.",
    "Set HttpOnly where client access is unnecessary.",
  ],
  WG07: [
    "SameSite attribute missing",
    "Cross-site handling depends on browser defaults.",
    "Choose Lax, Strict or None with Secure after workflow testing.",
  ],
  WG08: [
    "Certificate validation issue",
    "Users may encounter trust failures or service interruptions.",
    "Check identity, dates and chain. Renew if necessary and repeat validation.",
  ],
  WG10: [
    "Unexpected service exposure",
    "Public exposure needs owner verification.",
    "Confirm the business need and restrict unnecessary access.",
  ],
};
export type Rule = keyof typeof catalog;
export type Issue = {
  rule: string;
  title: string;
  impact: string;
  remediation: string;
  severity: string;
  confidence: string;
  status: string;
};
export function issue(rule: Rule): Issue {
  const [title, impact, remediation] = catalog[rule];
  return {
    rule,
    title,
    impact,
    remediation,
    severity: ["WG05", "WG06", "WG08"].includes(rule) ? "medium" : "low",
    confidence: rule === "WG10" ? "low" : "medium",
    status: rule === "WG10" ? "unverified" : "candidate",
  };
}
export function evaluate(input: unknown, url: string, time: string) {
  const data = manual.parse(input),
    https = url.startsWith("https:");
  if (data.tls && !https) throw Error("TLS requires HTTPS");
  if (
    data.tls?.starts &&
    data.tls.expires &&
    Date.parse(data.tls.starts) >= Date.parse(data.tls.expires)
  )
    throw Error("Invalid validity period");
  if (data.status === null) {
    if (
      !data.tls ||
      data.tls.verified ||
      data.cookies.length ||
      Object.keys(data.headers).length ||
      data.html
    )
      throw Error("Only a failed TLS observation may omit HTTP status");
    return {
      facts: {
        status: null,
        tls: data.tls,
        notes: ["No HTTP response observed."],
      },
      issues: [issue("WG08")],
    };
  }
  const headers = Object.fromEntries(
    Object.entries(data.headers).map(([k, v]) => [k.toLowerCase(), v.trim()]),
  );
  const csp = headers["content-security-policy"] || "";
  const facts = {
    hsts: !!headers["strict-transport-security"],
    csp: !!csp,
    reportOnly: !!headers["content-security-policy-report-only"],
    frameAncestors: /(?:^|[;,])\s*frame-ancestors\s+(?!\*)[^;\s,]+/i.test(csp),
    xfo: /^(deny|sameorigin)$/i.test(headers["x-frame-options"] || ""),
    nosniff: /^nosniff$/i.test(headers["x-content-type-options"] || ""),
    versionDisclosed: /\d+\.\d+/.test(
      [headers.server, headers["x-powered-by"]].join(" "),
    ),
    referrerPolicy: !!headers["referrer-policy"],
  };
  const cookies = data.cookies.map((c) => {
    const flags = c.flags
      .split(";")
      .slice(1)
      .map((s) => s.trim().toLowerCase());
    return {
      session: c.session,
      needsJS: c.needsJS,
      secure: flags.includes("secure"),
      httpOnly: flags.includes("httponly"),
      sameSite:
        flags.find((s) => /^samesite=(strict|lax|none)$/.test(s))?.slice(9) ||
        "unspecified",
    };
  });
  const rules: Rule[] = [];
  if (https && !facts.hsts) rules.push("WG01");
  if (data.html && !facts.csp) rules.push("WG02");
  if (data.html && !facts.frameAncestors && !facts.xfo) rules.push("WG03");
  if (!facts.nosniff) rules.push("WG04");
  if (https && cookies.some((c) => c.session && !c.secure)) rules.push("WG05");
  if (cookies.some((c) => c.session && !c.needsJS && !c.httpOnly))
    rules.push("WG06");
  if (cookies.some((c) => c.sameSite === "unspecified")) rules.push("WG07");
  const tls = data.tls;
  if (
    tls &&
    (!tls.verified ||
      (tls.expires && Date.parse(tls.expires) <= Date.parse(time)) ||
      (tls.starts && Date.parse(tls.starts) > Date.parse(time)))
  )
    rules.push("WG08");
  const notes = [];
  if (facts.versionDisclosed)
    notes.push("WG09 · Minimize version disclosure and verify patch status.");
  if (!facts.referrerPolicy)
    notes.push("WG11 · Consider an explicit Referrer-Policy.");
  return {
    facts: {
      status: data.status,
      html: data.html,
      headers: facts,
      cookies,
      tls,
      notes,
    },
    issues: rules.map(issue),
  };
}
