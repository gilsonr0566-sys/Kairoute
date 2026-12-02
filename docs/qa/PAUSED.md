# Paused test runs

Richard, Wed Dec 2 2026 3:36 AM Central: "Pause testing". No scheduled test runs and no new test cycles until he
says testing is back on.

Switched off in GitHub Actions (workflow disabled, files unchanged):

| Workflow | What it runs | Off since | Turn back on |
|---|---|---|---|
| real-world.yml | Real-world ride check (nightly) | Dec 2 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/real-world.yml/enable` |
| ride-accuracy.yml | Ride-time accuracy check | Dec 2 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/ride-accuracy.yml/enable` |
| press-all.yml | Every button pressed (nightly 2:40 AM) | already off on Dec 2 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/press-all.yml/enable` |

Waiting on Richard's yes before they are switched off too: client-feel.yml, fault-audit.yml, sight-audit.yml,
truth-nightly.yml, weekly-cities.yml (same command with `/disable`, then `/enable` to turn back on).

The release gate (beta2-gate.yml) still runs on a push: it is what allows a publish, not a scheduled test cycle.
