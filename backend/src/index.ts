import { mkdirSync } from "node:fs";
import { application } from "./app.js";
const port = Number(process.env.PORT || 3001);
mkdirSync("data", { recursive: true });
const { app } = application("data/webguard.sqlite");
app.listen(port, "127.0.0.1", () =>
  console.log("WebGuard at http://127.0.0.1:" + port),
);
