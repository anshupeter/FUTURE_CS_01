import {
  useState,
  type FormEvent,
  type ReactNode,
  useRef,
  useEffect,
} from "react";
import { ShieldCheck, X, Upload } from "lucide-react";
import type { Session } from "../../backend/src/schema.js";
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="row mb-5">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Create({ save }: { save: (body: unknown) => void }) {
  const [origin, setOrigin] = useState(""),
    [ports, setPorts] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const site = origin.trim().replace(/\/$/, "").toLowerCase();
    const allowedPaths = String(d.get("paths"))
      .split(",")
      .map((p) => p.trim());
    save({
      name: d.get("name"),
      target: site + allowedPaths[0],
      allowedOrigins: [site],
      allowedPaths,
      authorized: true,
      authorizationRef: d.get("ref"),
      portsAuthorized: ports,
      ports: d.getAll("ports").map(Number),
      synthetic: site.endsWith(".test"),
    });
  }
  return (
    <form onSubmit={submit}>
      <p className="notice">
        Enter your authorized website or a .test practice domain. WebGuard saves
        the scope locally without contacting the site.
      </p>
      <label>
        Assessment name
        <input
          name="name"
          placeholder="Website review"
          minLength={3}
          maxLength={64}
          required
        />
      </label>
      <label>
        Exact origin
        <input
          type="url"
          placeholder="https://shop.test"
          required
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
        />
        <small>
          Paste the homepage URL. A single trailing slash is optional.
        </small>
      </label>
      <label>
        Approved paths
        <input name="paths" defaultValue="/" required />
        <small>
          Comma separated, e.g. /, /about. First path is the target. No queries.
        </small>
      </label>
      <label>
        Authorization reference
        <input
          name="ref"
          placeholder="Permission record ID"
          minLength={3}
          maxLength={96}
          required
        />
        <small>
          Use a non-sensitive reference. Keep credentials and personal data out
          of all fields.
        </small>
      </label>
      <label>
        <input
          type="checkbox"
          checked={ports}
          onChange={(e) => setPorts(e.target.checked)}
        />{" "}
        Separate Nmap evidence permission for this host
      </label>
      {ports && (
        <div className="flex gap-6">
          {[80, 443].map((p) => (
            <label key={p}>
              <input type="checkbox" name="ports" value={p} /> TCP {p}
            </label>
          ))}
        </div>
      )}
      <label>
        <input type="checkbox" required /> I own or have explicit permission for
        this exact scope, including any selected ports, or I am using a
        synthetic .test fixture.
      </label>
      <button className="primary">
        <ShieldCheck />
        Create assessment
      </button>
    </form>
  );
}
export function Import({
  s,
  save,
}: {
  s: Session;
  save: (body: unknown) => void;
}) {
  const [source, setSource] = useState("DevTools"),
    [error, setError] = useState(""),
    [tls, setTls] = useState(""),
    [url, setUrl] = useState(s.target);
  const [cookies, setCookies] = useState<number[]>([]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget),
      v = (key: string) => String(d.get(key) || "").trim();
    try {
      let content;
      if (source === "DevTools") {
        const headers: Record<string, string> = {};
        for (const line of v("headers").split("\n").filter(Boolean)) {
          const index = line.indexOf(":"),
            name = line.slice(0, index).trim().toLowerCase();
          if (
            index < 1 ||
            ![
              "strict-transport-security",
              "content-security-policy",
              "content-security-policy-report-only",
              "x-frame-options",
              "x-content-type-options",
              "referrer-policy",
              "server",
              "x-powered-by",
            ].includes(name)
          )
            throw Error("Enter only the listed headers, one per line.");
          headers[name] = line.slice(index + 1).trim();
        }
        content = JSON.stringify({
          headers,
          status: v("status") ? Number(v("status")) : null,
          html: d.has("html"),
          cookies: cookies.map((i) => ({
            flags: "redacted=; " + v("flags" + i),
            session: d.has("session" + i),
            needsJS: d.has("js" + i),
          })),
          tls:
            tls && url.startsWith("https:")
              ? {
                  verified: tls === "yes",
                  issuer: v("issuer") || undefined,
                  starts: v("starts")
                    ? new Date(v("starts")).toISOString()
                    : undefined,
                  expires: v("expires")
                    ? new Date(v("expires")).toISOString()
                    : undefined,
                }
              : undefined,
        });
      } else {
        const file = d.get("file") as File;
        if (file.size > 524288) throw Error("File exceeds 512 KiB.");
        content = await file.text();
      }
      setError("");
      save({
        source,
        content,
        url,
        version: v("version"),
        confirmed: true,
        observedAt: new Date(v("time")).toISOString(),
        unexpected: d.getAll("unexpected").map(Number),
      });
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <form onSubmit={submit}>
      <label>
        Evidence source
        <select value={source} onChange={(e) => setSource(e.target.value)}>
          <option>DevTools</option>
          <option>ZAP</option>
          <option disabled={!s.ports.length}>Nmap</option>
        </select>
      </label>
      <label>
        Approved URL
        <select value={url} onChange={(e) => setUrl(e.target.value)}>
          {s.allowedPaths.map((p) => (
            <option key={p}>{s.allowedOrigins[0] + p}</option>
          ))}
        </select>
      </label>
      <div className="grid sm:grid-cols-2 gap-3">
        <label>
          Tool version
          <input
            name="version"
            placeholder="1.0"
            pattern="[0-9]+([.][0-9]+){0,3}"
            required
          />
        </label>
        <label>
          Observed at (local)
          <input type="datetime-local" name="time" required />
        </label>
      </div>
      {source === "DevTools" ? (
        <>
          <label>
            HTTP status
            <input
              name="status"
              type="number"
              min="100"
              max="599"
              required={tls !== "no"}
            />
            <small>
              For a failed TLS handshake leave HTTP fields empty and select
              Failed below.
            </small>
          </label>
          <label>
            <input type="checkbox" name="html" /> HTML response
          </label>
          <label>
            Observed response headers
            <textarea
              name="headers"
              rows={4}
              placeholder={
                "X-Content-Type-Options: nosniff\nX-Frame-Options: DENY"
              }
            />
            <small>
              Enter all present HSTS, CSP, CSP-Report-Only, X-Frame-Options,
              X-Content-Type-Options, Referrer-Policy, Server and X-Powered-By
              headers using full names. Omitted headers count as absent. Remove
              nonces and sensitive values.
            </small>
          </label>
          {url.startsWith("https:") && (
            <label>
              Certificate verification
              <select value={tls} onChange={(e) => setTls(e.target.value)}>
                <option value="">Not inspected</option>
                <option value="yes">Passed</option>
                <option value="no">Failed</option>
              </select>
            </label>
          )}
          {tls && url.startsWith("https:") && (
            <>
              <label>
                Issuer (optional)
                <input name="issuer" maxLength={80} />
              </label>
              <label>
                Valid from (local)
                <input type="datetime-local" name="starts" />
              </label>
              <label>
                Expires (local)
                <input type="datetime-local" name="expires" />
              </label>
            </>
          )}
          {cookies.map((i) => (
            <fieldset key={i} className="panel">
              <label>
                Cookie attributes only
                <input
                  name={"flags" + i}
                  placeholder="Secure; HttpOnly; SameSite=Lax"
                />
              </label>
              <label>
                <input type="checkbox" name={"session" + i} /> Confirmed session
                cookie
              </label>
              <label>
                <input type="checkbox" name={"js" + i} /> JavaScript access
                required or unknown
              </label>
              <button
                type="button"
                onClick={() => setCookies(cookies.filter((n) => n !== i))}
              >
                Remove cookie
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            onClick={() => setCookies([...cookies, (cookies.at(-1) || 0) + 1])}
          >
            + Add cookie flags
          </button>
        </>
      ) : (
        <>
          <label>
            {source === "ZAP"
              ? "Passive JSON report"
              : "Sanitized XML with exact hostname"}{" "}
            · 512 KiB maximum
            <input
              key={source}
              name="file"
              type="file"
              accept={source === "ZAP" ? ".json" : ".xml"}
              required
            />
          </label>
          {source === "Nmap" &&
            s.ports.map((p) => (
              <label key={p}>
                <input type="checkbox" name="unexpected" value={p} /> Flag TCP{" "}
                {p} as unexpected if observed open
              </label>
            ))}
        </>
      )}
      <label>
        <input type="checkbox" required /> I verified scope, removed sensitive
        data and checked that this {s.synthetic ? "synthetic " : ""}evidence
        comes from{" "}
        {source === "ZAP"
          ? "passive browsing only"
          : source === "Nmap"
            ? "separately approved ports only"
            : "the recorded response"}
        .
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="primary">
        <Upload />
        Import evidence
      </button>
    </form>
  );
}
