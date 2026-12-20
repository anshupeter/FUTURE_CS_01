import { DatabaseSync } from "node:sqlite";
import { randomUUID as uuid, createHash } from "node:crypto";
import {
  check,
  type Scope,
  type Session,
  type Summary,
  type review,
} from "./schema.js";
import type { z } from "zod";
import type { RecordInput } from "./imports.js";
const now = () => new Date().toISOString();
export function database(file: string) {
  const db = new DatabaseSync(file);
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA busy_timeout=3000;",
  );
  if (db.prepare("PRAGMA user_version").get()?.user_version === 0)
    db.exec(`
 BEGIN;
 CREATE TABLE assessments(id TEXT PRIMARY KEY,scope_json TEXT NOT NULL,created_at TEXT NOT NULL);
 CREATE TABLE observations(id TEXT PRIMARY KEY,assessment_id TEXT REFERENCES assessments ON DELETE CASCADE,source TEXT,url TEXT,observed_at TEXT,sanitized_json TEXT,sha256 TEXT);
 CREATE TABLE findings(id TEXT PRIMARY KEY,assessment_id TEXT REFERENCES assessments ON DELETE CASCADE,url TEXT,rule TEXT,title TEXT,severity TEXT,confidence TEXT,status TEXT,rationale TEXT,impact TEXT,remediation TEXT,UNIQUE(assessment_id,url,rule));
 CREATE TABLE finding_evidence(finding_id TEXT REFERENCES findings ON DELETE CASCADE,observation_id TEXT REFERENCES observations ON DELETE CASCADE,PRIMARY KEY(finding_id,observation_id));
 CREATE TABLE review_events(id TEXT PRIMARY KEY,finding_id TEXT REFERENCES findings ON DELETE CASCADE,old_status TEXT,new_status TEXT,severity TEXT,reason TEXT,created_at TEXT);
 PRAGMA user_version=1; COMMIT;`);
  if (db.prepare("PRAGMA user_version").get()?.user_version !== 1)
    throw Error("Unsupported database version");
  const sql = (q: string) => db.prepare(q);
  const list = (): Summary[] =>
    sql("SELECT * FROM assessments ORDER BY created_at DESC")
      .all()
      .map((r) => ({
        ...JSON.parse(String(r.scope_json)),
        id: r.id,
        createdAt: r.created_at,
      }));
  function get(id: string): Session {
    const s = list().find((x) => x.id === id);
    check(s, "Assessment not found.", 404);
    const observations = sql(
      "SELECT id,source,url,observed_at observedAt,sanitized_json,sha256 FROM observations WHERE assessment_id=? ORDER BY observed_at DESC",
    )
      .all(id)
      .map(({ sanitized_json, ...o }) => ({
        ...o,
        facts: JSON.parse(String(sanitized_json)),
      }));
    const findings = sql(
      `SELECT f.*,json_group_array(e.observation_id) evidence FROM findings f JOIN finding_evidence e ON f.id=e.finding_id WHERE f.assessment_id=? GROUP BY f.id ORDER BY CASE severity WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END, f.rowid DESC`,
    )
      .all(id)
      .map((f) => ({ ...f, evidence: JSON.parse(String(f.evidence)) }));
    const events = sql(
      "SELECT finding_id findingId,new_status status,reason,review_events.created_at createdAt,review_events.severity FROM review_events JOIN findings ON findings.id=finding_id WHERE assessment_id=? ORDER BY review_events.created_at DESC",
    ).all(id);
    return { ...s, observations, findings, events } as unknown as Session;
  }
  function transaction(fn: () => void) {
    db.exec("BEGIN IMMEDIATE");
    try {
      fn();
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  return {
    db,
    list,
    get,
    add(s: Scope) {
      const id = uuid();
      sql("INSERT INTO assessments VALUES(?,?,?)").run(
        id,
        JSON.stringify(s),
        now(),
      );
      return get(id);
    },
    remove(id: string) {
      sql("DELETE FROM assessments WHERE id=?").run(id);
    },
    save(id: string, rows: RecordInput[]) {
      transaction(() => {
        for (const { source, url, observedAt, facts, issues } of rows) {
          const oid = uuid(),
            json = JSON.stringify(facts);
          sql("INSERT INTO observations VALUES(?,?,?,?,?,?,?)").run(
            oid,
            id,
            source,
            url,
            observedAt,
            json,
            createHash("sha256").update(json).digest("hex"),
          );
          for (const i of issues) {
            sql(
              "INSERT INTO findings VALUES(?,?,?,?,?,?,?,?,'',?,?) ON CONFLICT(assessment_id,url,rule) DO NOTHING",
            ).run(
              uuid(),
              id,
              url,
              i.rule,
              i.title,
              i.severity,
              i.confidence,
              i.status,
              i.impact,
              i.remediation,
            );
            sql(
              "INSERT INTO finding_evidence SELECT id,? FROM findings WHERE assessment_id=? AND url=? AND rule=?",
            ).run(oid, id, url, i.rule);
          }
        }
      });
    },
    update(id: string, b: z.infer<typeof review>) {
      transaction(() => {
        const old = sql(
          "SELECT status FROM findings WHERE id=? AND assessment_id=?",
        ).get(id, b.assessmentId);
        check(old, "Finding not found.", 404);
        sql(
          "UPDATE findings SET status=?,severity=?,rationale=? WHERE id=?",
        ).run(b.status, b.severity, b.rationale, id);
        sql("INSERT INTO review_events VALUES(?,?,?,?,?,?,?)").run(
          uuid(),
          id,
          old.status,
          b.status,
          b.severity,
          b.rationale,
          now(),
        );
      });
    },
  };
}
