// Cmd/Ctrl-click a Markdown, YAML or JSON path in a terminal → open it in a new tab (more room to read).
import { run, readTextFile } from "herdr";
import { candidates, slashes } from "./paths.js";

export async function handleLink({ link, source }) {
  if (link.kind !== "file" || source.machine) return "pass"; // remote: the usual opener
  const list = candidates(link, slashes(source.cwd ?? ""));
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
