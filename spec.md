# spec.md: WHAT we are building

## Goal
A simple single-day web page for a small clinic receptionist to issue sequential patient tokens, call the next waiting patient, cancel waiting tokens, and prevent crowding or turn disputes at the desk.

## Features
- Book a token with patient name and phone number.
- Cancel a waiting token via a Cancel button beside each waiting token.
- Call the next waiting patient.
- Show all tokens with their number, name, phone, and status (`waiting`, `called`, or `cancelled`).
- Filter tokens by status (`all`, `waiting`, `called`, `cancelled`) and search by patient name or phone number.
- Persist tokens in `localStorage` across page refreshes.

## Rules
- R1: A booking needs a non-empty name and a valid phone number. Tokens start at 1 and go up by 1. Accept Pakistani mobile formats `03001234567`, `0300-1234567`, and `0300 1234567` (normalized by removing spaces and hyphens to `03XXXXXXXXX`).
- R2: One phone number (after normalization) cannot have two `waiting` tokens. After being `called` or `cancelled`, the patient can book again.
- R3: The daily limit is 20 patients. `cancelled` tokens do not count toward the limit; `called` and `waiting` tokens do count.
- R4: Only a `waiting` token can be cancelled. A cancelled token number is never used again.
- R5: "Call next" picks the lowest `waiting` token number and marks it `called`.
- R6: If an operation is refused, or nobody is `waiting`, nothing changes in the data and the page shows a clear error message.
- R7: Saved token data persists in `localStorage` and is restored when the page is refreshed.
- R8: The receptionist can filter the displayed token list by status (`all`, `waiting`, `called`, or `cancelled`) and search by patient name or phone number without modifying stored tokens.

## Edge cases
- Empty or whitespace-only name or phone number: refuse booking with a clear message; change nothing.
- Invalid Pakistani mobile format (e.g., wrong prefix or not 11 digits after removing spaces/hyphens): refuse booking with a clear message; change nothing.
- Same phone number in different formats (e.g., `0300-1234567` vs `0300 1234567` vs `03001234567`) while a token is `waiting`: treat as duplicate and refuse.
- Daily limit reached (20 active `waiting` + `called` tokens): refuse new bookings, even if some earlier tokens were `cancelled`.
- Cancelling a token that is missing, already `called`, or already `cancelled`: refuse with a clear message; change nothing.
- Clicking "Call next" when no token has status `waiting`: refuse with a clear message; change nothing.
- Corrupted or missing `localStorage` data on page load: fall back safely to an empty token list without crashing.
- Filter/search with no matching tokens: show a clear empty-results message in the list without modifying saved tokens or token numbering.

## Not included
- User login or authentication.
- SMS or push notifications.
- Automatic daily reset or multi-day history (single-day version; manual reset is outside app scope, no Clear/New Day button).
- Separate token-number input box for cancelling.

## Change log
- Version 1: first version
- Version 2: Added R8 (filter tokens by status and search by patient name or phone number).
