<p align="center">
  <img src="assets/hero-banner.svg" alt="Cron Rhythm Studio — Cron AST Parser, 24x7 Rhythm Matrix, Transpiler & DST Auditor" width="100%" />
</p>

<h1 align="center">Cron Rhythm Studio</h1>

<p align="center">Zero-dependency Python 3.9+ cron AST parser, humanizer, 24×7 rhythm matrix, multi-dialect transpiler, and DST anomaly auditor — with web workstation, desktop shell, and MCP server.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/python-%3E%3D3.9-3776AB?style=flat-square" alt="Python 3.9+" />
  <img src="https://img.shields.io/badge/version-2.5.0-informational?style=flat-square" alt="version 2.5.0" />
  <img src="https://img.shields.io/badge/tests-pytest-green?style=flat-square" alt="pytest suite" />
</p>

| Runtime deps | Python | Loopback endpoint | License |
| :---: | :---: | :---: | :---: |
| 0 external packages | 3.9+ | `http://127.0.0.1:5174` | MIT |

## 30-Second Quickstart

```bash
git clone https://github.com/1nc0gn30/cron-rhythm-studio.git
cd cron-rhythm-studio
python3 -m pip install -e ".[dev]"

# Launch the loopback web workstation on http://127.0.0.1:5174
cron-rhythm-studio serve --host 127.0.0.1 --port 5174
```

Run from a source checkout without installing:

```bash
PYTHONPATH=src python3 -m cron_rhythm_studio.cli serve --port 5174
```

Or start the desktop shell / static public build:

```bash
npm run app            # Electron desktop shell (electron/main.cjs)
npm run serve:public   # static public/ directory on port 5174
```

## What It Does

`cron-rhythm-studio` parses standard 5-field UNIX crontabs and extended macros (`@hourly`, `@daily`, `@weekly`, `@monthly`, `@yearly`) into a structured schedule AST, translates schedules into plain English, computes upcoming execution timestamps across IANA timezones, renders 168-hour (24×7) trigger density matrices, audits fleet schedules for concurrent thundering-herd collisions and DST spring-forward/fall-back anomalies, and transpiles schedules to Kubernetes `CronJob`, GitHub Actions, AWS EventBridge, `systemd` `OnCalendar`, and 6-field Quartz Scheduler expressions.

```mermaid
flowchart LR
    expr["cron expression"] --> parse["parse → AST"]
    parse --> next["next: upcoming timestamps"]
    parse --> human["humanize: plain English"]
    parse --> trans["transpile: k8s / actions / eventbridge / systemd / quartz"]
    parse --> rhythm["rhythm: 24x7 density matrix"]
    parse --> dst["dst-audit + tz-board: IANA zone checks"]
    parse --> fleet["fleet: collision audit + jitter"]
    parse --> serve["serve 127.0.0.1:5174 / mcp stdio"]
```

## CLI & API

Installed entrypoints: `cron-rhythm`, `cron-rhythm-studio`, and `cronrhythm` (`bin/` adds `cron-rhythm` and `cron-rhythm-studio` launchers; `python3 -m cron_rhythm_studio.cli` works from source).

| Task | CLI | HTTP (on `http://127.0.0.1:5174`) |
| :--- | :--- | :--- |
| Parse to AST JSON | `cron-rhythm parse "*/15 9-17 * * 1-5" --json` | `GET /api/parse?expr=...` |
| Plain-English description | `cron-rhythm humanize "0 2 * * 0"` | `GET /api/humanize?expr=...` |
| Next executions | `cron-rhythm next "30 4 1,15 * *" -n 10 --json` | `GET /api/next?expr=...&count=10` |
| Transpile dialect | `cron-rhythm transpile "0 */6 * * *" --target kubernetes` | `GET /api/transpile?expr=...&target=...` |
| 24×7 density matrix | `cron-rhythm rhythm "*/10 8-20 * * 1-5" --json` | `GET /api/rhythm?expr=...` |
| DST skip/duplicate audit | `cron-rhythm dst-audit "30 2 * * *" --tz America/New_York --json` | `GET/POST /api/dst-audit` |
| Multi-zone board | `cron-rhythm tz-board "0 14 * * 1-5" --json` | `GET/POST /api/tz-board` |
| Fleet collision audit | `cron-rhythm fleet "0 * * * *" "0 */2 * * *" --json` | `GET/POST /api/fleet` |
| Preset catalog | `cron-rhythm presets --json` | `GET /api/presets` |
| Health / version | `cron-rhythm diagnostics --json` | `GET /health`, `GET /api/health` |
| MCP server (stdio) | `cron-rhythm mcp` | `GET /api/mcp/config` |
| Export bundle | — | `GET /api/export-bundle` |

More CLI forms:

```bash
cron-rhythm --help
cron-rhythm transpile "0 3 * * 1-5" --target systemd
cron-rhythm fleet --demo --json                    # built-in microservice fleet sample
cron-rhythm tz-board "0 14 * * 1-5" --json
cron-rhythm diagnostics --json                     # aliases: doctor, platform
cron-rhythm-studio test                            # internal self-verification suite
```

Transpile targets (`--target`): `unix`, `quartz`, `aws`, `systemd`, `github`, `kubernetes`, `all` (default).

### ZothOS v3.4.0 CLI Integration

On ZothOS v3.4.0 workstations, `cron-rhythm` is symlinked in `/usr/local/bin/cron-rhythm`:

```bash
cron-rhythm humanize "*/5 * * * *"
cron-rhythm web              # Starts http://127.0.0.1:5174
cron-rhythm desktop          # Launches the Electron workstation shell
```

### Model Context Protocol (MCP) Tools

The `cron-rhythm mcp` subcommand runs a JSON-RPC 2.0 stdio server (`cron-rhythm-studio`, protocol `2024-11-05`). Register it with:

```json
{
  "mcpServers": {
    "cron-rhythm-studio": {
      "command": "cron-rhythm-studio",
      "args": ["mcp"]
    }
  }
}
```

| MCP Tool | Description |
| :--- | :--- |
| `cron_parse_expression` | Parse and validate a cron string into per-field AST sets |
| `cron_next_runs` / `cron_calculate_timeline` | Compute upcoming ISO-8601 execution timestamps |
| `cron_humanize` | Translate cron syntax into human-readable English |
| `cron_transpile` | Convert cron syntax to Kubernetes, GitHub Actions, AWS EventBridge, `systemd`, or Quartz |
| `cron_rhythm_matrix` | Compute the 7×24 weekly execution density matrix |
| `cron_audit_fleet` | Detect multi-job concurrency collisions and suggest desynchronized schedules |
| `cron_audit_dst_anomalies` | Audit spring-forward skipped runs and fall-back duplicate runs in IANA zones |
| `cron_multizone_flight_board` | Project next execution across global timezones simultaneously |
| `cron_list_presets` / `cron_preset_catalog` | Query curated schedule presets by category or keyword |
| `cron_diagnostics` | Inspect host OS, Python runtime, and timezone database availability |

The web UI served by `serve` follows Google Material 3 styling (`public/atelier.css`, `public/wave.css`, `public/zoth-theme.css`).

<details>
<summary>Repository layout</summary>

```text
.
├── assets/hero-banner.svg       # hero banner rendered above
├── bin/
│   ├── cron-rhythm.js           # node launcher: web / desktop / CLI passthrough (port 5174)
│   └── cron-rhythm-studio-tui
├── electron/main.cjs            # desktop shell entry (npm run app)
├── public/                      # static workstation (npm run serve:public)
│   ├── index.html
│   ├── atelier.css / wave.css / zoth-theme.css   # Google Material 3 styling
│   └── assets/ ...              # banners, fonts, artifacts
├── server.py                    # standalone server wrapper (default 127.0.0.1:5174)
├── src/cron_rhythm_studio/
│   ├── parser.py                # 5-field & macro cron lexer, validator, AST builder
│   ├── timeline_engine.py       # deterministic next-run iterator
│   ├── rhythm_matrix.py         # 24×7 hourly rhythm matrix calculator
│   ├── humanizer.py             # token-level English schedule translator
│   ├── transpiler.py            # cross-dialect emitter (k8s, actions, eventbridge, systemd, quartz)
│   ├── fleet_optimizer.py       # concurrency collision detector & jitter desynchronizer
│   ├── timezone_auditor.py      # IANA DST skipped/duplicate analyzer & world tz board
│   ├── catalog.py               # production schedule preset catalog
│   ├── compat.py                # multi-OS platform info
│   ├── models.py                # schedule AST and report types
│   ├── mcp_server.py            # JSON-RPC 2.0 stdio MCP server
│   └── cli.py                   # CLI entrypoint & REST/UI server (127.0.0.1:5174)
└── tests/                       # pytest suite (pytest tests/)
```

</details>

## Testing & Verification

```bash
# Run the pytest test suite
python3 -m pytest -q

# Run internal CLI self-test
cron-rhythm-studio test

# Scan repository with gitleaks
gitleaks detect --source . --no-banner --redact
```

- **Zoth Studio v2 Dossier**: [https://zoth.nullai.tech/tools/cron-rhythm-studio](https://zoth.nullai.tech/tools/cron-rhythm-studio)
- **Default Loopback Endpoint**: `http://127.0.0.1:5174`
- **Runtime Dependencies**: Zero external Python runtime packages (100% Python `stdlib`)

## Support

Cron Rhythm Studio is 100% free and open-source software. Optional community support is available via [Buy Us a Coffee (Stripe)](https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X).

## License

MIT License — Copyright (c) 2026 [1nc0gn30](https://1nc0gn30.si) (`@1nc0gn30`) & [NullAI](https://nullai.tech). See [LICENSE](LICENSE) for full text.

Built by [Neal Frazier Tech](https://github.com/1nc0gn30) (`@1nc0gn30`) on the [NullAI Platform](https://nullai.tech).
