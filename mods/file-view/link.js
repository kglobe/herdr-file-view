// Cmd/Ctrl-click a Markdown, YAML or JSON path in a terminal → open it in a new tab (more room to read).
import { run, readTextFile, exec } from "herdr";
import { candidates, slashes, fromWsl } from "./paths.js";

export async function handleLink({ link, source }) {
  if (link.kind !== "file") return "pass";
  let list = candidates(link, slashes(source.cwd ?? ""));
  if (source.machine === "wsl") {
    // WSL files read through W: and /mnt; Windows can't follow WSL symlinks (~/vault → /mnt/d/vault), so resolve them there
    const linux = list.filter((p) => p.startsWith("/"));
    const real = linux.every((p) => p.startsWith("/mnt/")) ? linux : await exec("realpath", ["-m", "--", ...linux], { on: source.machine, timeout: 5000 })
      .then((r) => (r.code === 0 ? r.stdout.trim().split("\n") : linux), () => linux);
    list = real.map(fromWsl).filter(Boolean);
  } else if (source.machine) return "pass"; // other remotes: the usual opener
  if (!list.length) return "pass";
  let file = list[0];
  if (list.length > 1) for (const f of list) if ((await readTextFile(f).catch(() => null)) !== null) { file = f; break; }
  run("tab.new", {
    name: file.slice(file.lastIndexOf("/") + 1),
    mod: "file-view",
    props: { file },
    ...(source.space ? { space: source.space } : {}),
  });
  return "handled";
}
