# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1, R6): Implement `createClinic` skeleton and `book({ name, phone })` in `logic.js` with sequential token numbering, name/phone validation, and Pakistani phone normalization (`strictPhone` support). Check: `T1` and `T2` pass in `tests.html`.
- [x] Task 2 (R2, R3, R6): Add duplicate waiting-phone check (normalized) and daily limit check (counting `waiting` + `called`, ignoring `cancelled`) to `book()` in `logic.js`. Check: `T3` and `T4` pass in `tests.html`.
- [x] Task 3 (R4, R6): Implement `cancel(token)` in `logic.js` so only `waiting` tokens can be cancelled and cancelled numbers are never reused. Check: `T5` and `T6` pass in `tests.html`.
- [x] Task 4 (R5, R6): Implement `callNext()` and `getTokens()` in `logic.js` so the lowest `waiting` token is marked `called` and empty queues return `{ ok: false, error }`. Check: `T7` and `T8` pass in `tests.html`.
- [x] Task 5 (R1–R6): Build `index.html` with the booking form, Call Next button, message banner, token list container, and clean CSS, loading `logic.js` and `ui.js` with normal `<script>` tags. Check: `index.html` opens cleanly with no console errors.
- [x] Task 6 (R1–R7): Implement `ui.js` to wire form submission, Call Next, per-row Cancel buttons on `waiting` tokens, clear error/status messages, and `localStorage` save/restore on refresh. Check: booking, cancelling, calling next, error messages, and page refresh (`R7`) all work in `index.html`.
- [x] Task 7 (R1–R7): Add custom tests (`T9`+) at the bottom of `tests.js` for Pakistani phone formats, duplicate normalized phones, re-booking after `called`/`cancelled`, and edge cases. Check: all tests (`T1`–`T8` and new tests) pass in `tests.html`.
- [x] Task 8 (R8): Update `getTokens(filter)` in `logic.js` to support optional `{ status, query }` filtering (matching `status` and case-insensitive `name` or normalized `phone`). Check: `T1`–`T10` pass in `tests.html`.
- [x] Task 9 (R8): Add status filter (`All`, `Waiting`, `Called`, `Cancelled`) and search input to `index.html`, and wire them in `ui.js` without modifying stored tokens. Check: filtering and searching work in `index.html` with no console errors.
- [x] Task 10 (R8): Write `T9` and `T10` for `R8` at the bottom of `tests.js`. Check: `T9` and `T10` are in place and pass once Task 8 is implemented.
