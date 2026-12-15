import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderClientCheckoutLabel } from "./client-component.mjs";
import { signServerCheckoutMetadata } from "./sdk-barrel.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const NODE_BUILTINS = /\bfrom\s+["']node:(async_hooks|crypto|fs|net|tls)["']/;
const REL_IMPORT = /\bfrom\s+["'](\.[^"']+)["']/g;

function collectReachableFiles(entry, visited = new Set()) {
  const abs = path.resolve(entry);
  if (visited.has(abs)) return visited;
  visited.add(abs);
  const src = fs.readFileSync(abs, "utf8");
  for (const m of src.matchAll(REL_IMPORT)) {
    collectReachableFiles(path.resolve(path.dirname(abs), m[1]), visited);
  }
  return visited;
}

const clientGraph = collectReachableFiles(path.join(dir, "client-component.mjs"));
for (const file of clientGraph) {
  const src = fs.readFileSync(file, "utf8");
  assert.equal(
    NODE_BUILTINS.test(src),
    false,
    `FAIL: Turbopack client bundle error - ${path.basename(file)} pulls Node built-in module into browser graph`,
  );
}

assert.equal(renderClientCheckoutLabel(), "Builder Pack ($5.00)");
assert.equal(signServerCheckoutMetadata("usr_1", "sec_1").length, 64);

console.log("PASS: Client module graph is Node-builtin-free and server signing still works.");
