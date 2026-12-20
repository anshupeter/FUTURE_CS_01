import { chromium } from "playwright";
import { application } from "../../dist/backend/src/app.js";
import { dispatch } from "./http.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { app, store } = application(":memory:");
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1400, height: 960 },
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text());
  });
  const base = "http://127.0.0.1:3001";
  await page.route("**/*", async (route) => {
    const request = route.request(),
      u = new URL(request.url());
    if (u.origin !== base) return route.abort();
    const r = await dispatch(
      app,
      u.pathname + u.search,
      request.postData(),
      request.method(),
      { ...request.headers(), host: u.host },
    );
    await route.fulfill({
      status: r.status,
      headers: Object.fromEntries(r.headers),
      body: Buffer.from(await r.arrayBuffer()),
    });
  });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto(base);
  await page.getByText("Your first assessment").waitFor();
  await page.screenshot({ path: "dist/empty.png" });
  await click("Load practice assessment");
  await page.getByText("Synthetic", { exact: true }).waitFor();
  await page.screenshot({ path: "dist/desktop.png", fullPage: true });
  await click("Findings");
  await click("Session cookie without Secure");
  await page.getByLabel("Review status").selectOption("confirmed");
  await page
    .locator("[name=rationale]")
    .fill("Session role verified for practice.");
  await click("Save review");
  await page.locator("dialog").waitFor({ state: "detached" });
  await click("Report");
  await page.getByText(/1 confirmed issue/).waitFor();
  for (const name of ["Markdown", "JSON", "HTML"]) {
    const download = page.waitForEvent("download");
    await click(name);
    const file = await download;
    assert.match(
      file.suggestedFilename(),
      /^webguard-synthetic-.*\.(md|json|html)$/,
    );
    assert.equal(await file.failure(), null);
    const content = readFileSync(await file.path(), "utf8");
    assert.match(content, /SYNTHETIC PRACTICE/);
    assert.match(content, /Session role verified for practice/);
    if (name === "JSON") assert.equal(JSON.parse(content).counts.medium, 1);
  }
  await page.pdf({ path: "dist/test.pdf" });
  await click("Overview");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(350);
  await page.screenshot({ path: "dist/mobile.png", fullPage: true });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await click("Menu");
  await click("Assessments");
  await click("Delete Storefront practice");
  await click("Delete permanently");
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.equal(store.list().length, 0);
  await page.setViewportSize({ width: 1280, height: 850 });
  await click("New assessment");
  await page.locator("[name=name]").fill("Practice review");
  await page.locator("[type=url]").fill("https://shop.test/");
  await page.locator("[name=ref]").fill("Practice permission");
  await page.locator("dialog [type=checkbox]").last().check();
  await page.locator("[name=paths]").fill("/?query");
  await click("Create assessment");
  await page.getByRole("alert").filter({ hasText: "Approved paths" }).waitFor();
  await page.locator("[name=paths]").fill("/");
  await click("Create assessment");
  await click("Import evidence");
  assert.equal(store.list()[0].target, "https://shop.test/");
  await page.locator("[name=version]").fill("1.2");
  await page.locator("[name=time]").fill("2025-01-01T12:00");
  await page.locator("[name=status]").fill("200");
  await page.locator("[name=headers]").fill("X-Frame-Options: DENY");
  await page.locator("dialog [type=checkbox]").last().check();
  await page.locator("dialog button.primary").click();
  await page.getByText(/Evidence register · 1/).waitFor();
  assert.equal(store.get(store.list()[0].id).findings.length, 2);
  assert.deepEqual(errors, []);
  console.log("Desktop review, print, mobile navigation and deletion passed.");
} finally {
  await browser.close();
  store.db.close();
}
