// node test_paths.mjs
import assert from "node:assert/strict";
import { slashes, dirname, basename, resolve, openCmd } from "./mods/file-view/paths.js";

assert.equal(slashes("D:\\GitHub\\a\\plan.md"), "D:/GitHub/a/plan.md");
assert.equal(dirname("D:/GitHub/a/plan.md"), "D:/GitHub/a");
assert.equal(dirname("D:/plan.md"), "D:/");
assert.equal(dirname("/home/u/plan.md"), "/home/u");
assert.equal(dirname("/plan.md"), "/");
assert.equal(basename("D:/GitHub/a/plan.md"), "plan.md");

// relative links inside a Markdown file
assert.equal(resolve("D:/GitHub/a/docs", "../README.md"), "D:/GitHub/a/README.md");
assert.equal(resolve("D:/GitHub/a", "./docs/x.md"), "D:/GitHub/a/docs/x.md");
assert.equal(resolve("D:/", "x.md"), "D:/x.md");
// absolute links, incl. a file:///D:/ URL with its scheme stripped
assert.equal(resolve("D:/GitHub/a", "/D:/other/y.md"), "D:/other/y.md");
assert.equal(resolve("D:/GitHub/a", "E:/z.md"), "E:/z.md");
// POSIX stays as before
assert.equal(resolve("/home/u/docs", "../a.md"), "/home/u/a.md");
assert.equal(resolve("/home/u", "/etc/b.md"), "/etc/b.md");

// system opener: URLs untouched, Windows file paths back to backslashes
assert.deepEqual(openCmd("windows", "https://x.dev/a/b"), ["explorer", ["https://x.dev/a/b"]]);
assert.deepEqual(openCmd("windows", "D:/GitHub/a/report.pdf"), ["explorer", ["D:\\GitHub\\a\\report.pdf"]]);
assert.deepEqual(openCmd("linux", "/a/b.pdf"), ["xdg-open", ["/a/b.pdf"]]);
assert.deepEqual(openCmd("macos", "/a/b.pdf"), ["open", ["/a/b.pdf"]]);
assert.deepEqual(openCmd(undefined, "/a/b.pdf"), ["open", ["/a/b.pdf"]]);

console.log("paths ok");
