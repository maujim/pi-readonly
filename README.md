# pi-readonly

A pi extension that adds `/readonly`, a slash command for switching the active tool set to read-only inspection tools.

## Usage

Run in pi:

```text
/readonly
```

After enabling readonly mode, only these tools remain active:

- `read`
- `grep`
- `ls`
- `find`

The extension also blocks any later tool call outside that allowlist in case another extension re-enables tools during the same runtime.

## Install

```bash
pi install git:github.com/maujim/pi-readonly
```

Then reload pi:

```text
/reload
```
