// Checks every redirect in redirects.json and every URL in gone.json.
// Usage:
//   node test-redirects.mjs http://localhost:3000        (local test)
//   node test-redirects.mjs https://divassojourn.com     (after deploy)
// Needs Node 18+. Run it from the folder that holds redirects.json and gone.json.

import { readFileSync } from "node:fs";

const base = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const redirects = JSON.parse(readFileSync("./redirects.json", "utf8"));
const gone = JSON.parse(readFileSync("./gone.json", "utf8"));

const enc = (p) => p.split("/").map(encodeURIComponent).join("/");
let ok = 0;
const fails = [];

async function check(path, expectStatus, expectTarget) {
  // Test the old URL with a trailing slash, the way WordPress served it.
  const old = base + enc(path) + (path === "/" ? "" : "/");
  try {
    const r = await fetch(old, { redirect: "manual" });
    const loc = r.headers.get("location") || "";
    const locPath = loc ? new URL(loc, base).pathname : "";
    const good = expectTarget
      ? [301, 308].includes(r.status) && locPath === expectTarget
      : r.status === expectStatus;
    if (good && expectTarget) {
      // The target itself must load directly (no second redirect, no 404).
      const t = await fetch(base + expectTarget, { redirect: "manual" });
      if (t.status !== 200) return fails.push(`${path} -> ${expectTarget} but target returns ${t.status}`);
    }
    good ? ok++ : fails.push(`${path}: got ${r.status} ${locPath} (expected ${expectTarget || expectStatus})`);
  } catch (e) {
    fails.push(`${path}: ${e.message}`);
  }
}

const jobs = [
  ...Object.entries(redirects).map(([from, to]) => () => check(from, null, to)),
  ...gone.map((p) => () => check(p, 410, null)),
];
for (let i = 0; i < jobs.length; i += 10) {
  await Promise.all(jobs.slice(i, i + 10).map((j) => j()));
}

console.log(`Passed: ${ok} / ${jobs.length}`);
if (fails.length) {
  console.log(`Failed: ${fails.length}`);
  fails.slice(0, 50).forEach((f) => console.log("  " + f));
  process.exitCode = 1;
}
