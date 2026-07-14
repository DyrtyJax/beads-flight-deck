import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

test("server-renders the Beads roadmap shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Beads Flight Deck<\/title>/i);
  assert.match(html, /BEADS ROADMAP/);
  assert.match(html, /READ ONLY/);
  assert.match(html, /PLATFORM/);
  assert.match(html, /PRODUCT/);
  assert.match(html, /EXPERIENCE/);
  assert.match(html, /Sample workspace/);
  assert.match(html, /Roadmap filters/);
  assert.match(html, /Decision Needed/i);
  assert.match(html, /Incomplete/i);
  assert.match(html, /Epics with open work waiting on an unresolved blocking dependency/i);
});
