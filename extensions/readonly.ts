import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const READONLY_TOOLS = new Set(["read", "grep", "ls", "find"]);
const READONLY_TOOL_LIST = Array.from(READONLY_TOOLS).join(", ");
const WIDGET_ID = "pi-readonly";
const WARNING_TEXT = "readonly mode enabled";

function enableReadonly(pi: ExtensionAPI): string[] {
  const allowed = pi
    .getAllTools()
    .map((tool) => tool.name)
    .filter((name) => READONLY_TOOLS.has(name));

  pi.setActiveTools(allowed);
  return allowed;
}

function setReadonlyWarning(ctx: ExtensionContext, enabled: boolean): void {
  if (!enabled) {
    ctx.ui.setWidget(WIDGET_ID, undefined);
    return;
  }

  const goldenYellow = "\x1b[38;5;220m";
  const reset = "\x1b[0m";
  ctx.ui.setWidget(WIDGET_ID, [`${goldenYellow}${WARNING_TEXT}${reset}`]);
}

export default function (pi: ExtensionAPI) {
  let readonlyEnabled = false;
  let previousActiveTools: string[] | undefined;

  pi.registerCommand("readonly", {
    description: `Toggle readonly mode; when enabled, allow only ${READONLY_TOOL_LIST}`,
    handler: async (_args, ctx) => {
      if (readonlyEnabled) {
        readonlyEnabled = false;

        const allToolNames = new Set(pi.getAllTools().map((tool) => tool.name));
        const toolsToRestore = (previousActiveTools ?? []).filter((name) =>
          allToolNames.has(name)
        );

        if (toolsToRestore.length > 0) {
          pi.setActiveTools(toolsToRestore);
        }

        previousActiveTools = undefined;
        setReadonlyWarning(ctx, false);
        ctx.ui.notify("Readonly mode disabled.", "info");
        return;
      }

      readonlyEnabled = true;
      previousActiveTools = pi.getActiveTools();
      const allowed = enableReadonly(pi);
      const label = allowed.length > 0 ? allowed.join(", ") : "none";
      setReadonlyWarning(ctx, true);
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
