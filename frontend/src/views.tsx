import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import {
  CircleAlert,
  TriangleAlert,
  ShieldAlert,
  ClipboardList,
  ArrowRight,
  ChevronRight,
  Search,
  FileDown,
  Printer,
} from "lucide-react";
import { levels, stats, report } from "../../backend/src/report.js";
import type {
  Session,
  Finding,
  Observation,
} from "../../backend/src/schema.js";
export function Evidence({ o }: { o: Observation }) {
  return (
    <details>
      <summary>
        {o.source} · {o.observedAt}
        <small>{o.url}</small>
      </summary>
      <pre>{JSON.stringify(o.facts, null, 2)}</pre>
      <small>
        Observation · {o.id}
        <br />
        SHA-256 · {o.sha256}
      </small>
    </details>
  );
}
export function Review({
  s,
  f,
  save,
}: {
  s: Session;
  f: Finding;
  save: (data: unknown) => void;
}) {
  return (
    <>
      <div className="flex gap-2">
        <span className={f.severity}>{f.rule}</span> · {f.confidence} confidence
      </div>
      <p>{f.url}</p>
      <h3>Business impact</h3>
      <p>{f.impact}</p>
      <h3>Recommended fix</h3>
      <p>{f.remediation}</p>
      <h3>Linked observations</h3>
      {s.observations
        .filter((o) => f.evidence.includes(o.id))
        .map((o) => (
          <Evidence key={o.id} o={o} />
        ))}
      <form
        className="mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          save({
            ...Object.fromEntries(new FormData(e.currentTarget)),
            assessmentId: s.id,
          });
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <label>
            Review status
            <select name="status" defaultValue={f.status}>
              {["confirmed", "candidate", "unverified", "rejected"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Risk severity
            <select name="severity" defaultValue={f.severity}>
              {levels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Decision and business impact
          <textarea
            name="rationale"
            defaultValue={f.rationale}
            minLength={3}
            maxLength={350}
            required
          />
          <small>
            Plain text only. High risk requires at least 30 characters of
            justification. Confirmed reasons appear in reports.
          </small>
        </label>
        <button className="primary">Save review</button>
      </form>
      {s.events
        .filter((x) => x.findingId === f.id)
        .map((x, i) => (
          <p key={i}>
            {x.createdAt} · {x.status} · {x.severity} — {x.reason}
          </p>
        ))}
    </>
  );
}
export function Table({
  s,
  open,
  more,
}: {
  s: Session | null;
  open: (f: Finding) => void;
  more?: () => void;
}) {
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState("");
  const rows = (s?.findings || []).filter(
    (f) =>
      (!filter || f.status === filter) &&
      [f.rule, f.title, f.url, f.severity]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <section className="panel tablebox">
      <div className="row p-5">
        <h2>{more ? "Findings overview" : "Findings register"}</h2>
        {more ? (
          <button className="link" onClick={more}>
            View all <ArrowRight />
          </button>
        ) : (
          <div className="flex gap-2 flex-wrap">
            <label className="search">
              <Search />
              <input
                type="search"
                aria-label="Search findings"
                placeholder="Search findings"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <select
              aria-label="Filter status"
              className="filter"
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {["candidate", "confirmed", "rejected", "unverified"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="overflow-auto">
        <table>
          <thead>
            <tr>
              {[
                "Finding",
                "Severity",
                "Confidence",
                "Source",
                "Status",
                "",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(more ? rows.slice(0, 5) : rows).map((f) => (
              <tr key={f.id} onClick={() => open(f)}>
                <td>
                  <button className="plain">{f.title}</button>
                  <small>
                    {f.rule} · {f.url}
                  </small>
                </td>
                <td>
                  <span className={"badge " + f.severity}>{f.severity}</span>
                </td>
                <td>{f.confidence}</td>
                <td>
                  {
                    s?.observations.find((o) => f.evidence.includes(o.id))
                      ?.source
                  }
                </td>
                <td>
                  <span className={"badge " + f.status}>{f.status}</span>
                </td>
                <td>
                  <ChevronRight />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="p-7 text-center">
          {s?.findings.length
            ? "No matching findings."
            : "No findings yet. Import evidence to begin review."}
        </p>
      )}
    </section>
  );
}
const colors = ["#ff727e", "#fbb74a", "#60a7ff"];
export function Metrics({
  s,
  review,
}: {
  s: Session | null;
  review: () => void;
}) {
  const { confirmed, counts, candidate, unverified } = s
    ? stats(s)
    : { confirmed: [], counts: [0, 0, 0], candidate: 0, unverified: 0 };
  const chart = counts.map((value, i) => ({ name: levels[i], value }));
  return (
    <>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[CircleAlert, TriangleAlert, ShieldAlert, ClipboardList].map(
          (Icon, i) => (
            <section
              key={i}
              className={"panel metric " + (levels[i] || "candidate")}
            >
              <div className="row">
                <span>{i === 3 ? "Candidates" : levels[i] + " risk"}</span>
                <i>
                  <Icon />
                </i>
              </div>
              <strong>{counts[i] ?? candidate}</strong>
              <small>
                {i === 3 ? "Awaiting review" : "Confirmed findings"}
              </small>
            </section>
          ),
        )}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <section className="panel">
          <h2>Risk distribution</h2>
          <div className="chart">
            <div className="riskRing">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      confirmed.length ? chart : [{ name: "Empty", value: 1 }]
                    }
                    dataKey="value"
                    innerRadius="74%"
                    outerRadius="96%"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {(confirmed.length ? colors : ["#24334b"]).map((c) => (
                      <Cell key={c} fill={c} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div>
                <strong>{confirmed.length}</strong>
                <small>Confirmed</small>
              </div>
            </div>
            <div className="grow">
              {levels.map((l, i) => (
                <div className="legend" key={l}>
                  <b style={{ background: colors[i] }} />
                  {l}
                  <span>{counts[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="panel">
          <div className="row">
            <h2>Remediation priorities</h2>
            <button className="link" onClick={review}>
              Review <ArrowRight />
            </button>
          </div>
          {confirmed.length ? (
            confirmed.slice(0, 3).map((f) => (
              <div className="priority" key={f.id}>
                <span className={f.severity}>{f.rule}</span> {f.remediation}
              </div>
            ))
          ) : (
            <div className="empty">
              <ClipboardList />
              <h3>No confirmed findings</h3>
              <p>Priorities appear after analyst review.</p>
            </div>
          )}
          {unverified > 0 && <small>{unverified} unverified</small>}
        </section>
      </div>
    </>
  );
}
export function Report({ s }: { s: Session }) {
  const r = report(s);
  const [error, setError] = useState("");
  async function download(format: string) {
    setError("");
    try {
      const res = await fetch(
        "/api/assessments/" + s.id + "/export?format=" + format,
      );
      if (!res.ok) throw Error();
      const link = document.createElement("a");
      link.download =
        "webguard-" +
        (s.synthetic ? "synthetic-" : "") +
        s.id +
        "." +
        (format === "markdown" ? "md" : format);
      const url = URL.createObjectURL(await res.blob());
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      setError("Report download failed. Reopen the assessment and try again.");
    }
  }
  return (
    <>
      <div className="flex gap-2 flex-wrap">
        {["markdown", "json", "html"].map((f) => (
          <button key={f} onClick={() => download(f)}>
            <FileDown />
            {f === "markdown" ? "Markdown" : f.toUpperCase()}
          </button>
        ))}
        <button onClick={() => window.print()}>
          <Printer />
          Print / PDF
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <article>
        <h1>{r.title}</h1>
        {r.sections.map(([h, ...lines], i) => (
          <section key={i}>
            <h2>{h}</h2>
            {lines.map((l, j) => (
              <p key={j}>{l}</p>
            ))}
          </section>
        ))}
      </article>
    </>
  );
}
