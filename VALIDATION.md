# Build validation

Validated on Node.js 24.22.3, December 4, 2026.

- `npm test`: **25 passed, 0 failed**.
- Parsed server and browser JavaScript with `node --check`.
- Exercised all main interface templates in a JavaScript DOM harness, including default internship filtering. This checks rendering logic; it is not a browser layout test.
- Started the local HTTP server and exercised profile save, manual role entry, eligibility output, source add/pause/remove, schedule changes, document text import, application notes, JSON export, and protected-route handling through the API.
- Read actual PDF and DOCX fixtures with the bundled document extractors.
- Verified database persistence after close/reopen, application preservation during refresh, cross-source deduplication, pagination, unlisted-job exclusion, source failure preservation, and successful closure handling.

## Hosted mode

The suite exercises invite-code registration, secure session cookies, origin checks, separate accounts, profile persistence across a process restart, and résumé imports through the hosted API using PDF and DOCX fixtures. Tests use a temporary local database to simulate the persistent disk.

A test run in a local environment does not verify that a Render service is running or that external providers are reachable from it. Verify the HTTPS URL, sign-in, CV import, refresh, and persistence once the service is created.
