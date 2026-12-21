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

// Files a clicked terminal link may mean, most likely first. Herdr's plain-path detector can drop
// a Windows drive ("C:/x/a.md" arrives as "/x/a.md"), so a driveless path also tries the cwd's drive, C: and D:.
export function candidates(link, cwd = "") {
  let raw = slashes(link.raw ?? "");
  // file:///home/x → /home/x, file:///C:/x → C:/x, percent-decoded (OSC 8 links from agents)
  if (/^file:/i.test(raw)) raw = safeDecode(raw.replace(/^file:(\/\/localhost)?\/*/i, "/").replace(/^\/([a-z]:\/)/i, "$1"));
  raw = raw.replace(/:\d+(:\d+)?$/, "");
  const p = slashes(link.path ?? "") || (raw.startsWith("/") ? raw : "");
  const out = [];
  if (/^[a-z]:\//i.test(raw)) out.push(raw);
  if (/^[a-z]:\//i.test(p)) out.push(p);
  else if (p.startsWith("/")) {
    const drive = cwd.match(/^[a-z]:/i)?.[0];
    for (const d of [drive, "C:", "D:"]) if (d) out.push(d.toUpperCase() + p);
    out.push(p);
  } else if (!out.length && cwd && (p || raw)) {
    // relative to the terminal's cwd; "~/" only when cwd shows the home (/home/<user>/…)
    const rel = p || raw, home = cwd.match(/^\/home\/[^/]+/)?.[0];
    if (!rel.startsWith("~")) out.push(resolve(cwd, rel));
    else if (home && rel.startsWith("~/")) out.push(home + rel.slice(1));
  }
  return [...new Set(out)];
}

function safeDecode(s) {
  try { return decodeURIComponent(s); } catch { return s; } // a stray % stays as typed
}

// A path from the WSL machine as Windows sees it: /mnt/c/x → C:/x, the WSL home → W:/ (subst at login).
// shortcut: other WSL paths (/tmp, /etc) give null and pass to the usual opener; use \\wsl.localhost if needed.
export function fromWsl(p) {
  const m = p.match(/^\/mnt\/([a-z])(\/.*)?$/i);
  if (m) return m[1].toUpperCase() + ":" + (m[2] ?? "/");
  const h = p.match(/^\/home\/[^/]+(\/.*)?$/);
  return h ? "W:" + (h[1] ?? "/") : null;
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
