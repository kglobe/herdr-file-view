// Cmd/Ctrl-click a Markdown, YAML or JSON path in a terminal → open it in a new tab (more room to read).
import { run, readTextFile } from "herdr";
import { candidates, slashes, fromWsl } from "./paths.js";

export async function handleLink({ link, source }) {
  if (link.kind !== "file") return "pass";
  let list = candidates(link, slashes(source.cwd ?? ""));
  if (source.machine === "wsl") list = list.map(fromWsl).filter(Boolean); // WSL files read through W: and /mnt
  else if (source.machine) return "pass"; // other remotes: the usual opener
  if (!list.length) return "pass";
  let file = list[0];
  for (const f of list) if ((await readTextFile(f).catch(() => null)) !== null) { file = f; break; }
  run("tab.new", {
    name: file.slice(file.lastIndexOf("/") + 1),
    mod: "file-view",
    props: { file },
    ...(source.space ? { space: source.space } : {}),
  });
  return "handled";
}
