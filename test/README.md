# Test layout

- `unit/` covers chat rules and theme parsing/application.
- `integration/` covers SMS routes, the served chat page, and HTTP assets/health.
- `security/` covers password and session-token invariants.
- `deployment/` checks that package scripts and deployment workflow stay aligned.

Run all checks with `npm test`, or select a suite with `npm run test:unit`,
`npm run test:integration`, `npm run test:security`, or `npm run test:deployment`.
Use `npm run test:smoke` to check the HTTP server and static assets by themselves.