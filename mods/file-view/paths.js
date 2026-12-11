// Paths are kept with forward slashes: Windows accepts them, and "D:/x" keeps its drive.
const DRIVE = /^[a-z]:$/i;

export const slashes = (p) => p.replace(/\\/g, "/");
export const basename = (p) => p.slice(p.lastIndexOf("/") + 1);

export function dirname(p) {
  const d = p.slice(0, p.lastIndexOf("/"));
  return !d ? "/" : DRIVE.test(d) ? d + "/" : d;
}

// The system opener for a URL or a local file: [command, args].
export function openCmd(platform, target) {
  if (platform === "windows") {
    return ["explorer", [/^[a-z][a-z0-9+.-]*:\/\//i.test(target) ? target : target.replace(/\//g, "\\")]];
  }
  return [platform === "linux" ? "xdg-open" : "open", [target]];
}

export function resolve(base, rel) {
  const out = [];
  const abs = rel.startsWith("/") || /^[a-z]:\//i.test(rel);
  for (const s of (abs ? rel : `${base}/${rel}`).split("/")) {
    if (s === "" || s === ".") continue;
    if (s === "..") out.pop(); else out.push(s);
  }
  return DRIVE.test(out[0] ?? "") ? out.join("/") : "/" + out.join("/");
}
