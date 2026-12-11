# plan.md: HOW we will build it

## Files
- `index.html`: Page structure and styles (booking form, Call Next button, status filter & search bar, status message area, and token list), loading `logic.js` and `ui.js` via standard `<script>` tags (no `type="module"`).
- `logic.js`: Pure business rules in `createClinic({ limit, tokens, strictPhone })` with no DOM or `localStorage` access.
- `ui.js`: DOM event handlers, status/search filtering, rendering the token list (with a Cancel button beside each `waiting` token), showing clear error/success messages, and reading/writing `localStorage`.
- `tests.js`: Locked tests `T1`–`T8` (unchanged) plus additional unit tests at the bottom for phone normalization/validation and edge cases.

## Data
- Saved in `localStorage` under a single key (e.g., `clinic_tokens_v1`) as a JSON array of token objects:
  - `[{ token: 1, name: "Patient Name", phone: "03001234567", status: "waiting" }]`
- `status` is always one of `"waiting"`, `"called"`, or `"cancelled"`.
- Next token number is derived as `max(token) + 1` (or `1` if the list is empty), so cancelled token numbers are never reused.

## Functions
- `createClinic({ limit = 20, tokens = [], strictPhone = false })` in `logic.js`:
  - `normalizePhone(phone)`: trims whitespace and strips spaces/hyphens so `03001234567`, `0300-1234567`, and `0300 1234567` normalize to `03001234567`.
  - `book({ name, phone })` (R1, R2, R3, R6): validates non-empty name/phone (and `^03\d{9}$` when `strictPhone` is `true`, keeping `T1`–`T8` passing when `false`), checks for duplicate `waiting` normalized phone, checks active (`waiting` + `called`) count < `limit`, assigns next sequential token, returns `{ ok: true, token }` or `{ ok: false, error }`.
  - `cancel(token)` (R4, R6): finds token with status `"waiting"`, marks it `"cancelled"`, returns `{ ok: true }` or `{ ok: false, error }`.
  - `callNext()` (R5, R6): finds lowest token number with status `"waiting"`, marks it `"called"`, returns `{ ok: true, token }` or `{ ok: false, error }`.
  - `getTokens(filter)` (R7, R8): returns a shallow copy of the token list; when optional `{ status, query }` is provided, filters by `status` (unless `"all"`/empty) and matches `query` case-insensitively against `name` or normalized `phone`.

## How we will test
- Open `tests.html` in a browser to verify locked tests `T1`–`T8` pass without modification.
- Add unit tests in `tests.js` (under `// MY TESTS`) for Pakistani phone normalization/validation (`strictPhone: true`) and R8 status/search filtering.
- Manually test `index.html` in a browser for booking, duplicate refusal, 20-patient limit, cancelling via row button, calling next, and refreshing the page (`R7`).
