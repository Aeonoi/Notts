import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { getNotes } from "../src/renderer/src/backend/app.js";

test("all notes and empty folders each need just one request", async (t) => {
  const notes = [{ _id: "a", title: "First" }];
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    const path = new URL(url).pathname;
    requests.push(path);
    return Response.json(path === "/api/markdown" ? notes : []);
  });

  assert.deepEqual(await getNotes(""), notes);
  assert.deepEqual(await getNotes("empty"), []);
  assert.deepEqual(requests, ["/api/markdown", "/api/folder/empty/notes"]);
});

test("a fast last note does not drop or reorder earlier notes", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    switch (new URL(url).pathname) {
      case "/api/folder/f/notes":
        return Response.json(["a", "deleted", "b"]);
      case "/api/markdown/a":
        await setImmediate();
        return Response.json({ _id: "a" });
      case "/api/markdown/deleted":
        return Response.json(null);
      case "/api/markdown/b":
        return Response.json({ _id: "b" });
      default:
        throw new Error("Unexpected request: " + url);
    }
  });

  assert.deepEqual(await getNotes("f"), [{ _id: "a" }, { _id: "b" }]);
});

test("one failed read leaves the other notes visible", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/notes")) return Response.json(["a", "b"]);
    if (url.endsWith("/a")) return Response.json({ _id: "a" });
    return new Response(null, { status: 500 });
  });

  assert.deepEqual(await getNotes("f"), [{ _id: "a" }]);
  assert.equal(log.mock.callCount(), 1);
});

test("folder errors are distinct from an empty folder", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    return new Response(null, { status: 500 });
  });
  await assert.rejects(getNotes("missing"), /500/);
});

test("cancelling a folder load also cancels its note requests", async (t) => {
  const controller = new AbortController();
  t.mock.method(globalThis, "fetch", async (url, { signal }) => {
    if (url.endsWith("/notes")) return Response.json(["a"]);
    controller.abort();
    signal.throwIfAborted();
  });

  await assert.rejects(getNotes("f", controller.signal), { name: "AbortError" });
});
