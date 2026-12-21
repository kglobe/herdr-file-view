// node test_paths.mjs
import assert from "node:assert/strict";
import { slashes, dirname, basename, resolve, openCmd, candidates, fromWsl } from "./mods/file-view/paths.js";

// links clicked in a WSL terminal, as Windows paths
assert.equal(fromWsl("/home/u/GitHub/a/.x/p.md"), "W:/GitHub/a/.x/p.md");
assert.equal(fromWsl("/home/u"), "W:/");
assert.equal(fromWsl("/mnt/c/Users/u/a.md"), "C:/Users/u/a.md");
assert.equal(fromWsl("/mnt/d"), "D:/");
assert.equal(fromWsl("/tmp/a.md"), null);
assert.equal(fromWsl("C:/home/u/a.md"), null);
assert.deepEqual(candidates({ path: "/home/u/a.md", raw: "/home/u/a.md" }, "/home/u").map(fromWsl).filter(Boolean), ["W:/a.md"]);

// clicked links: Herdr can drop the drive; try cwd's drive, then C:, D:
assert.deepEqual(candidates({ path: "/Users/u/a.md", raw: "/Users/u/a.md" }, "D:/GitHub/x"),
  ["D:/Users/u/a.md", "C:/Users/u/a.md", "/Users/u/a.md"]);
assert.deepEqual(candidates({ path: null, raw: "/Users/u/a.md" }, "C:/w"), ["C:/Users/u/a.md", "D:/Users/u/a.md", "/Users/u/a.md"]);
assert.deepEqual(candidates({ path: "C:\\Users\\u\\a.md", raw: "C:/Users/u/a.md:12" }), ["C:/Users/u/a.md"]);
assert.deepEqual(candidates({ path: null, raw: "file:///C:/Users/u/a.md" }), ["C:/Users/u/a.md"]);
assert.deepEqual(candidates({ path: "/home/u/a.md", raw: "/home/u/a.md" }, "/home/u"), ["C:/home/u/a.md", "D:/home/u/a.md", "/home/u/a.md"]);
assert.deepEqual(candidates({ path: null, raw: "a.md" }), []);
// relative links resolve against the terminal's cwd, "~/" against the home in it
assert.deepEqual(candidates({ path: null, raw: "docs/req/R-01.md" }, "/home/u/repo"), ["/home/u/repo/docs/req/R-01.md"]);
assert.deepEqual(candidates({ path: "docs/a.md", raw: "docs/a.md:3" }, "D:/GitHub/x"), ["D:/GitHub/x/docs/a.md"]);
assert.deepEqual(candidates({ path: null, raw: "~/0-icsc/w.md" }, "/home/u/repo"), ["/home/u/0-icsc/w.md"]);
assert.deepEqual(candidates({ path: null, raw: "~/w.md" }, "D:/x"), []);
// OSC 8 file URIs from agents keep their leading slash and are decoded, never joined to the cwd
assert.deepEqual(candidates({ path: null, raw: "file:///home/u/k/docs/a.md" }, "/home/u/k").map(fromWsl).filter(Boolean), ["W:/k/docs/a.md"]);
assert.deepEqual(candidates({ path: null, raw: "file:///home/u/k/%E4%BA%A4%E6%8E%A5.md" }, "/home/u/k").map(fromWsl).filter(Boolean), ["W:/k/交接.md"]);
assert.deepEqual(candidates({ path: null, raw: "file://localhost/home/u/a.md" }, "/x").at(-1), "/home/u/a.md");
assert.deepEqual(candidates({ path: null, raw: "docs/a.md" }, "/home/u/repo").map(fromWsl).filter(Boolean), ["W:/repo/docs/a.md"]);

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
