# Plan: Test account picker

## Build
- Make the opening screen a test-account picker with ready-made worker, client, and admin scenarios.
- Selecting a persona saves its demo role and scenario data, passes through the splash screen, and opens the correct role screen without account setup.
- Keep phone onboarding available and make both the picker and splash reachable from the screen navigator.
- Add focused coverage for account selection and overdue-bill demo data, update the project roadmap, and document the routing rule.

## Technical details
- Personas remain local demo profiles; no real authentication or backend accounts are created.
- Seed a deterministic overdue worker bill so that billing restrictions can be tested consistently.