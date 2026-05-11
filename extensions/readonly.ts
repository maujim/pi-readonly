import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const READONLY_TOOLS = new Set(["read", "grep", "ls", "find"]);
const READONLY_TOOL_LIST = Array.from(READONLY_TOOLS).join(", ");

function enableReadonly(pi: ExtensionAPI): string[] {
  const allowed = pi
    .getAllTools()
    .map((tool) => tool.name)
    .filter((name) => READONLY_TOOLS.has(name));

  pi.setActiveTools(allowed);
  return allowed;
}

export default function (pi: ExtensionAPI) {
  let readonlyEnabled = false;

  pi.registerCommand("readonly", {
    description: `Disable all tools except ${READONLY_TOOL_LIST}`,
    handler: async (_args, ctx) => {
      readonlyEnabled = true;
      const allowed = enableReadonly(pi);
      const label = allowed.length > 0 ? allowed.join(", ") : "none";
      ctx.ui.notify(`Readonly mode enabled. Active tools: ${label}`, "info");
    },
  });

  // Defense in depth: if another extension re-enables tools after /readonly,
  // keep blocking anything outside the readonly allowlist for this runtime.
  pi.on("tool_call", async (event) => {
    if (readonlyEnabled && !READONLY_TOOLS.has(event.toolName)) {
      return {
        block: true,
        reason: `Readonly mode allows only: ${READONLY_TOOL_LIST}`,
      };
    }
  });
}
