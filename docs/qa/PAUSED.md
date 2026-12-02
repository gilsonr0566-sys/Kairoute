# Paused test runs

Richard, Wed Dec 2 2026 3:36 AM Central: "Pause testing". No scheduled test runs and no new test cycles until he
says testing is back on.

Switched off in GitHub Actions (workflow disabled, files unchanged):

| Workflow | What it runs | Off since | Turn back on |
|---|---|---|---|
| real-world.yml | Real-world ride check (nightly) | Dec 2 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/real-world.yml/enable` |
| ride-accuracy.yml | Ride-time accuracy check | Dec 2 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/ride-accuracy.yml/enable` |
| press-all.yml | Every button pressed (nightly 2:40 AM) | already off on Dec 2 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/press-all.yml/enable` |
| client-feel.yml | Client feel, real finger taps on the live site (daily) | Dec 2 (Richard tapped yes, 4:00 AM Central) | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/client-feel.yml/enable` |
| fault-audit.yml | Fault audit (planted random bugs) | Dec 2 (Richard tapped yes, 4:00 AM Central) | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/fault-audit.yml/enable` |
| sight-audit.yml | Sight audit (weekly) | Dec 2 (Richard tapped yes, 4:00 AM Central) | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/sight-audit.yml/enable` |
| truth-nightly.yml | Truth checks (nightly) | Dec 2 (Richard tapped yes, 4:00 AM Central) | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/truth-nightly.yml/enable` |
| weekly-cities.yml | Weekly cities run | Dec 2 (Richard tapped yes, 4:00 AM Central) | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/weekly-cities.yml/enable` |

The release gate (beta2-gate.yml) still runs on a push: it is what allows a publish, not a scheduled test cycle.
