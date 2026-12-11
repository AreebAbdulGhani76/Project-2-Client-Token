// The 8 given tests. Do not change them. Add your own at the bottom.
function p(n) { return { name: "Patient " + n, phone: "0300-" + n }; }
function clinic(n) { const c = createClinic({ limit: 3 }); for (let i = 1; i <= n; i++) accepted(c.book(p(i)), "Booking " + i); return c; }
function statusOf(c, token) { const t = c.getTokens().find(x => x.token === token); return t ? t.status : "missing"; }

test("T1 (R1) The first patient gets token 1", () => {
  const r = clinic(0).book(p(1)); accepted(r); equal(r.token, 1, "Token");
});
test("T2 (R1) The second patient gets token 2", () => {
  const r = clinic(1).book(p(2)); accepted(r); equal(r.token, 2, "Token");
});
test("T3 (R2) The same phone cannot have two waiting tokens", () => {
  const c = clinic(1); refused(c.book(p(1))); equal(c.getTokens().length, 1, "Number of tokens");
});
test("T4 (R3) With a limit of 3, the fourth booking is refused", () => {
  const c = clinic(3); refused(c.book(p(4))); equal(c.getTokens().length, 3, "Number of tokens");
});
test("T5 (R4) Token 2 can be cancelled", () => {
  const c = clinic(3); accepted(c.cancel(2)); equal(statusOf(c, 2), "cancelled", "Status");
});
test("T6 (R3, R4) After token 2 is cancelled, the next booking gets token 4, not 2", () => {
  const c = clinic(3); refused(c.book(p(4)), "Booking when full"); c.cancel(2); const r = c.book(p(4)); accepted(r); equal(r.token, 4, "Token");
});
test("T7 (R5) Call next picks the lowest waiting token", () => {
  const c = clinic(3); c.cancel(1); const r = c.callNext(); accepted(r); equal(r.token, 2, "Token"); equal(statusOf(c, 2), "called", "Status");
});
test("T8 (R6) Nobody waiting gives a clear message", () => {
  refused(clinic(0).callNext());
});

// MY TESTS (write these after the client change)
test("T9 (R8) Filter tokens by status without changing stored data", () => {
  const c = createClinic({ limit: 5, strictPhone: true });
  accepted(c.book({ name: "Ali", phone: "03001111111" }));
  accepted(c.book({ name: "Sara", phone: "03002222222" }));
  accepted(c.book({ name: "Bilal", phone: "03003333333" }));
  accepted(c.callNext());
  accepted(c.cancel(2));

  const waiting = c.getTokens({ status: "waiting" });
  equal(waiting.length, 1, "Waiting count");
  equal(waiting[0].token, 3, "Waiting token");

  const called = c.getTokens({ status: "called" });
  equal(called.length, 1, "Called count");
  equal(called[0].token, 1, "Called token");

  const cancelled = c.getTokens({ status: "cancelled" });
  equal(cancelled.length, 1, "Cancelled count");
  equal(cancelled[0].token, 2, "Cancelled token");

  equal(c.getTokens({ status: "all" }).length, 3, "All tokens still stored");
});

test("T10 (R8) Search by name or formatted phone (special case: hyphen/space & no-match)", () => {
  const c = createClinic({ limit: 5, strictPhone: true });
  accepted(c.book({ name: "Ali Raza", phone: "0300-1234567" }));
  accepted(c.book({ name: "Sara Khan", phone: "0301 9876543" }));

  const byName = c.getTokens({ query: "ali" });
  equal(byName.length, 1, "Case-insensitive name match");
  equal(byName[0].token, 1, "Matched Ali");

  const byFormattedPhone = c.getTokens({ query: "0301-987" });
  equal(byFormattedPhone.length, 1, "Hyphenated query matches normalized phone");
  equal(byFormattedPhone[0].token, 2, "Matched Sara");

  const noMatch = c.getTokens({ query: "9999999" });
  equal(noMatch.length, 0, "No-match returns empty list");
  equal(c.getTokens().length, 2, "Original tokens unchanged");
});
