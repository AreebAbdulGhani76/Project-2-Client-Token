function normalizePhone(phone) {
  if (typeof phone !== "string") {
    return "";
  }
  return phone.trim().replace(/[\s-]+/g, "");
}

function createClinic(options = {}) {
  const { limit = 20, tokens = [], strictPhone = false } = options || {};
  const list = Array.isArray(tokens) ? tokens.map(t => ({ ...t })) : [];

  function book(input = {}) {
    const { name, phone } = input || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    if (!cleanName) {
      return { ok: false, error: "Patient name is required." };
    }

    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone) {
      return { ok: false, error: "Phone number is required." };
    }

    if (strictPhone && !/^03\d{9}$/.test(cleanPhone)) {
      return {
        ok: false,
        error: "Enter a valid Pakistani mobile number (e.g. 03001234567 or 0300-1234567)."
      };
    }

    const hasWaitingDuplicate = list.some(
      t => t.status === "waiting" && normalizePhone(t.phone) === cleanPhone
    );
    if (hasWaitingDuplicate) {
      return {
        ok: false,
        error: "This phone number already has a waiting token."
      };
    }

    const activeCount = list.filter(
      t => t.status === "waiting" || t.status === "called"
    ).length;
    if (activeCount >= limit) {
      return {
        ok: false,
        error: "Daily patient limit (" + limit + ") has been reached."
      };
    }

    const nextToken = list.length === 0
      ? 1
      : Math.max(...list.map(t => t.token)) + 1;

    list.push({
      token: nextToken,
      name: cleanName,
      phone: cleanPhone,
      status: "waiting"
    });

    return { ok: true, token: nextToken };
  }

  function cancel(token) {
    const tokenNumber = Number(token);
    if (!Number.isInteger(tokenNumber) || tokenNumber <= 0) {
      return { ok: false, error: "Invalid token number." };
    }

    const item = list.find(t => t.token === tokenNumber);
    if (!item) {
      return { ok: false, error: "Token #" + tokenNumber + " was not found." };
    }

    if (item.status !== "waiting") {
      return {
        ok: false,
        error: "Token #" + tokenNumber + " cannot be cancelled because it is already " + item.status + "."
      };
    }

    item.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    const waiting = list.filter(t => t.status === "waiting");
    if (waiting.length === 0) {
      return { ok: false, error: "No waiting patients in the queue." };
    }

    const next = waiting.reduce(
      (lowest, t) => (t.token < lowest.token ? t : lowest),
      waiting[0]
    );
    next.status = "called";
    return { ok: true, token: next.token };
  }

  function getTokens(filter = {}) {
    const { status = "all", query = "" } = filter || {};
    const cleanStatus =
      typeof status === "string" && status.trim() ? status.trim().toLowerCase() : "all";
    const rawQuery = typeof query === "string" ? query.trim().toLowerCase() : "";
    const phoneQuery = normalizePhone(typeof query === "string" ? query : "");

    return list
      .filter(t => {
        if (cleanStatus !== "all" && t.status !== cleanStatus) {
          return false;
        }
        if (rawQuery) {
          const nameMatches = t.name.toLowerCase().includes(rawQuery);
          const phoneMatches = phoneQuery
            ? normalizePhone(t.phone).includes(phoneQuery)
            : false;
          return nameMatches || phoneMatches;
        }
        return true;
      })
      .map(t => ({ ...t }));
  }

  return {
    book,
    cancel,
    callNext,
    getTokens
  };
}
