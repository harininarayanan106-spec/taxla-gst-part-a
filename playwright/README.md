# TAXLA — Playwright UI End-to-End Tests

This folder houses the UI test suite for TAXLA's frontend application.

---

## Safety Guardrails
- **Loopback Hosts Only:** The test configuration strictly enforces `localhost` / `127.0.0.1`.
- Never navigates to external government/statutory portals.
- Uses synthetic test data only.

---

## Running Tests

From the frontend root (`D:\taxla-frontend`):

```bash
# 1. Ensure build is ready
npm run build

# 2. Run Playwright E2E tests
npm run test:e2e

# 3. Run with interactive UI
npm run test:e2e:ui
```

