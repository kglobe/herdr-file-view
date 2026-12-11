// Cmd/Ctrl-click a Markdown, YAML or JSON path in a terminal → open it in a new tab (more room to read).
import { run } from "herdr";

export function handleLink({ link, source }) {
  if (link.kind !== "file" || !link.path || source.machine) return "pass"; // remote: the usual opener
  const file = link.path.replace(/\\/g, "/");
  run("tab.new", {
    name: file.slice(file.lastIndexOf("/") + 1),
    mod: "file-view",
    props: { file },
    ...(source.space ? { space: source.space } : {}),
  });
  return "handled";
}
