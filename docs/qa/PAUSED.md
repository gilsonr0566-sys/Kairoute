# Test runs: back on

Richard, Tue Dec 22 2026 11:33 AM Central: "All" (testing back on). The pause he asked for on Wed Dec 2 3:36 AM Central
("Pause testing") is over. Hourly reports stay off.

Turned back on in GitHub Actions on Dec 22 (each checked as "active" afterwards). None of them uses AI, Fable or a paid
service: they read the helper's free lookups only, with AI and paid paths refused.

| Workflow | What it runs | State | Switch off again |
|---|---|---|---|
| real-world.yml | Real-world ride check (nightly) | active since Dec 22 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/real-world.yml/disable` |
| ride-accuracy.yml | Ride-time accuracy check (hourly) | active since Dec 22 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/ride-accuracy.yml/disable` |
| press-all.yml | Every button pressed (nightly 2:40 AM) | active since Dec 22 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/press-all.yml/disable` |
| client-feel.yml | Client feel, real finger taps on the live site (daily) | active since Dec 22 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/client-feel.yml/disable` |
| fault-audit.yml | Fault audit (planted random bugs) | active since Dec 22; its Sunday schedule fires only once the file is on main, until then by hand | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/fault-audit.yml/disable` |
| sight-audit.yml | Sight audit (weekly) | active since Dec 22 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/sight-audit.yml/disable` |
| truth-nightly.yml | Truth checks (nightly) | active since Dec 22 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/truth-nightly.yml/disable` |
| weekly-cities.yml | Weekly cities run | active since Dec 22 | `gh api -X PUT repos/gilsonr0566-sys/Kairoute/actions/workflows/weekly-cities.yml/disable` |

The release gate (beta2-gate.yml) runs on every push as before. Pushes no longer need [skip ci].
