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
test("T9 (R1) Accepts and normalizes Pakistani mobile formats with strictPhone", () => {
  const c = createClinic({ limit: 5, strictPhone: true });
  accepted(c.book({ name: "Ali", phone: "03001234567" }));
  accepted(c.book({ name: "Sara", phone: "0301-1234567" }));
  accepted(c.book({ name: "Bilal", phone: "0302 1234567" }));
  const list = c.getTokens();
  equal(list[0].phone, "03001234567", "Plain format");
  equal(list[1].phone, "03011234567", "Hyphen format");
  equal(list[2].phone, "03021234567", "Space format");
});

test("T10 (R1, R6) Refuses empty name or invalid Pakistani mobile with strictPhone", () => {
  const c = createClinic({ limit: 5, strictPhone: true });
  refused(c.book({ name: "   ", phone: "03001234567" }), "Blank name");
  refused(c.book({ name: "Ali", phone: "" }), "Empty phone");
  refused(c.book({ name: "Ali", phone: "04001234567" }), "Wrong prefix");
  refused(c.book({ name: "Ali", phone: "0300123456" }), "Too short");
  equal(c.getTokens().length, 0, "No tokens added");
});
