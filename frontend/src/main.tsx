import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  FolderClock,
  ShieldAlert,
  Layers,
  FileText,
  Plus,
  ShieldCheck,
  Globe,
  FlaskConical,
  Upload,
  Menu,
  Trash2,
  ArrowRight,
  LockKeyhole,
  ChevronRight,
  Database,
} from "lucide-react";
import { Create, Import, Modal } from "./forms.js";
import { Table, Metrics, Report, Review, Evidence } from "./views.js";
import type { Session, Summary, Finding } from "../../backend/src/schema.js";
import "./style.css";
const pages = ["Overview", "Assessments", "Findings", "Evidence", "Report"];
const root = "/api/assessments";
async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const r = await fetch(path, {
    method,
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
  const data = r.status === 204 ? null : await r.json();
  if (!r.ok) throw Error(data.error.message);
  return data;
}
function App() {
  const [s, set] = useState<Session | null>(null),
    [list, history] = useState<Summary[]>([]),
    [page, nav] = useState(0),
    [modal, show] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(true),
    [menu, toggle] = useState(false),
    [finding, pick] = useState<Finding>(),
    [remove, del] = useState<Summary>();
  const go = (n: number) => {
    nav(n);
    toggle(false);
    fail("");
    window.scrollTo(0, 0);
  };
  const close = () => {
    show("");
    fail("");
  };
  async function run(fn: () => Promise<void>) {
    wait(true);
    fail("");
    try {
      await fn();
      close();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function refresh(id?: string) {
    const items = await api<Summary[]>(root);
    history(items);
    set(
      items.length
        ? await api<Session>(root + "/" + (id || items[0].id))
        : null,
    );
  }
  useEffect(() => {
    void run(() => refresh());
  }, []);
  const save = (path: string, body: unknown, n: number, method = "POST") =>
    run(async () => {
      const result = await api<Session>(path, method, body);
      set(result);
      if (path === root) history([result, ...list]);
      go(n);
    });
  function practice() {
    run(async () => {
      const origin = "https://shop.test",
        target = origin + "/";
      const session = await api<Session>(root, "POST", {
        name: "Storefront practice",
        target,
        allowedOrigins: [origin],
        allowedPaths: ["/"],
        authorized: true,
        authorizationRef: "Synthetic training fixture",
        synthetic: true,
        portsAuthorized: true,
        ports: [443],
      });
      history([session, ...list]);
      set(session);
      const content = JSON.stringify({
        status: 200,
        html: true,
        headers: {
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy-Report-Only": "default-src 'self'",
        },
        cookies: [
          { flags: "redacted=; HttpOnly", session: true, needsJS: false },
        ],
        tls: { verified: true },
      });
      set(
        await api<Session>(root + "/" + session.id + "/import", "POST", {
          source: "DevTools",
          version: "1.0",
          confirmed: true,
          observedAt: new Date().toISOString(),
          content,
          url: target,
        }),
      );
      go(0);
    });
  }
  const open = (f: Finding) => {
    pick(f);
    show("Review");
  };
  const alert = error && <p role="alert">{error}</p>;
  return (
    <div className={busy ? "busy" : ""} aria-busy={busy}>
      {menu && (
        <button
          className="overlay"
          aria-label="Hide menu"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={menu ? "visibleNav" : ""}>
        <div className="brand">
          <ShieldCheck />
          Web<span>Guard</span>
        </div>
        <small>WORKSPACE</small>
        <nav>
          {[LayoutDashboard, FolderClock, ShieldAlert, Layers, FileText].map(
            (Icon, i) => (
              <button
                key={i}
                aria-current={page === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                <Icon />
                {pages[i]}
              </button>
            ),
          )}
        </nav>
        <footer>
          <LockKeyhole />
          <div>
            Local storage<small>SQLite · On this device</small>
          </div>
        </footer>
      </aside>
      <main>
        <header>
          <button
            className="hamburger"
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
          <span>Workspace</span>
          <ChevronRight />
          {pages[page]}
          <div className="offline">
            <b />
            Offline mode
          </div>
          <i className="avatar">LA</i>
        </header>
        <div className="content">
          <div className="row">
            <div>
              <h1>{page === 0 ? "Assessment overview" : pages[page]}</h1>
              <p>
                {
                  [
                    "Review security posture and prioritize remediation.",
                    "Manage saved assessments on this device.",
                    "Inspect evidence and record a risk decision.",
                    "Sanitized observations and integrity hashes.",
                    "Preview confirmed findings before sharing.",
                  ][page]
                }
              </p>
            </div>
            {page === 3 && s ? (
              <button
                className="primary"
                onClick={() => show("Import evidence")}
              >
                <Upload />
                Import evidence
              </button>
            ) : (
              <button
                className="primary"
                onClick={() => show("New assessment")}
              >
                <Plus />
                New assessment
              </button>
            )}
          </div>
          {!modal && alert}
          {busy && <p role="status">Working locally…</p>}
          {!s && !busy && (
            <section className="panel hero">
              <div>
                <small>GET STARTED</small>
                <h2>Your first assessment</h2>
                <p>
                  Record an authorized scope or explore the workflow with
                  synthetic evidence.
                </p>
                <button onClick={practice}>
                  <FlaskConical />
                  Load practice assessment
                </button>
              </div>
              <div className="art">
                <ShieldCheck />
              </div>
            </section>
          )}
          {s && page !== 1 && (
            <section className="panel target">
              <i>
                <Globe />
              </i>
              <div className="grow">
                <h2>
                  {s.name}{" "}
                  {s.synthetic && (
                    <span className="badge medium">Synthetic</span>
                  )}
                </h2>
                <p>{s.target}</p>
                <details>
                  <summary>Authorized scope</summary>
                  {s.allowedPaths.map((p) => (
                    <p key={p}>{s.allowedOrigins[0] + p}</p>
                  ))}
                  <small>
                    {s.authorizationRef} · TCP{" "}
                    {s.ports.join(", ") || "not approved"} · {s.createdAt}
                  </small>
                </details>
              </div>
              {page !== 3 && (
                <button onClick={() => show("Import evidence")}>
                  <Upload />
                  Import evidence
                </button>
              )}
            </section>
          )}
          {page === 0 && <Metrics s={s} review={() => go(2)} />}
          {(page === 0 || page === 2) && (
            <Table
              key={page + "-" + s?.id}
              s={s}
              open={open}
              more={page === 0 ? () => go(2) : undefined}
            />
          )}
          {page === 1 && (
            <>
              <button className="self-start" onClick={practice}>
                <FlaskConical />
                Load practice assessment
              </button>
              {list.map((a) => (
                <section key={a.id} className="panel row">
                  <div>
                    <h2>
                      {a.name} {a.synthetic && "· Synthetic"}
                    </h2>
                    <p>{a.target}</p>
                    <small>{a.createdAt}</small>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        run(async () => {
                          await refresh(a.id);
                          go(0);
                        })
                      }
                    >
                      Open
                      <ArrowRight />
                    </button>
                    <button
                      aria-label={"Delete " + a.name}
                      onClick={() => {
                        del(a);
                        show("Delete assessment");
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </section>
              ))}
            </>
          )}
          {page === 3 && s && (
            <section className="panel">
              <h2>
                <Database className="inline mr-2" />
                Evidence register · {s.observations.length}
              </h2>
              {!s.observations.length && (
                <p>
                  Import DevTools observations, passive ZAP JSON or separately
                  approved Nmap XML.
                </p>
              )}
              {s.observations.map((o) => (
                <div key={o.id}>
                  <Evidence o={o} />
                  {s.findings
                    .filter((f) => f.evidence.includes(o.id))
                    .map((f) => (
                      <button
                        className="link mr-4"
                        key={f.id}
                        onClick={() => open(f)}
                      >
                        {f.rule}
                      </button>
                    ))}
                </div>
              ))}
            </section>
          )}
          {page === 4 && s && <Report s={s} />}
        </div>
      </main>
      {modal && (
        <Modal
          title={modal === "Review" ? finding!.title : modal}
          close={close}
        >
          {modal === "New assessment" && (
            <Create save={(body) => save(root, body, 0)} />
          )}
          {modal === "Import evidence" && s && (
            <Import
              s={s}
              save={(body) => save(root + "/" + s.id + "/import", body, 3)}
            />
          )}
          {modal === "Review" && finding && s && (
            <Review
              s={s}
              f={finding}
              save={(body) =>
                save("/api/findings/" + finding.id, body, page, "PATCH")
              }
            />
          )}
          {modal === "Delete assessment" && remove && (
            <>
              <p>
                Permanently delete {remove.name}, its evidence and review
                history?
              </p>
              <button
                className="high mt-4"
                onClick={() =>
                  run(async () => {
                    await api(root + "/" + remove.id, "DELETE");
                    await refresh(remove.id === s?.id ? undefined : s?.id);
                  })
                }
              >
                Delete permanently
              </button>
            </>
          )}
          {alert}
        </Modal>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
