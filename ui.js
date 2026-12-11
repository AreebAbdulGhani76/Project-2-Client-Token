(function () {
  const STORAGE_KEY = "clinic_tokens_v1";
  const DAILY_LIMIT = 20;

  const form = document.getElementById("booking-form");
  const nameInput = document.getElementById("patient-name");
  const phoneInput = document.getElementById("patient-phone");
  const callNextBtn = document.getElementById("call-next-btn");
  const statusFilter = document.getElementById("status-filter");
  const searchInput = document.getElementById("search-query");
  const messageBanner = document.getElementById("message-banner");
  const queueSummary = document.getElementById("queue-summary");
  const tokenListEl = document.getElementById("token-list");

  function loadSavedTokens() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(
        item =>
          item &&
          typeof item === "object" &&
          Number.isInteger(item.token) &&
          typeof item.name === "string" &&
          typeof item.phone === "string" &&
          (item.status === "waiting" ||
            item.status === "called" ||
            item.status === "cancelled")
      );
    } catch (e) {
      return [];
    }
  }

  function saveTokens(tokens) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    } catch (e) {
      // Ignore storage quota/availability errors so UI stays responsive.
    }
  }

  const clinic = createClinic({
    limit: DAILY_LIMIT,
    tokens: loadSavedTokens(),
    strictPhone: true
  });

  function showMessage(text, isError) {
    messageBanner.textContent = text;
    messageBanner.className =
      "message is-visible " + (isError ? "is-error" : "is-success");
  }

  function handleCancel(token) {
    const result = clinic.cancel(token);
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveTokens(clinic.getTokens());
    showMessage("Token #" + token + " has been cancelled.", false);
    statusFilter.addEventListener("change", render);
  searchInput.addEventListener("input", render);

  render();
  }

  function render() {
    const allTokens = clinic.getTokens();
    const activeCount = allTokens.filter(
      t => t.status === "waiting" || t.status === "called"
    ).length;
    queueSummary.textContent = activeCount + " / " + DAILY_LIMIT + " active today";

    const tokens = clinic.getTokens({
      status: statusFilter.value,
      query: searchInput.value
    });

    tokenListEl.innerHTML = "";
    if (allTokens.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No tokens booked yet.";
      tokenListEl.appendChild(empty);
      return;
    }

    if (tokens.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No tokens match the current filter or search.";
      tokenListEl.appendChild(empty);
      return;
    }

    const ul = document.createElement("ul");
    ul.className = "token-list";

    tokens.forEach(item => {
      const li = document.createElement("li");
      li.className = "token-row";

      const numEl = document.createElement("span");
      numEl.className = "token-num";
      numEl.textContent = "#" + item.token;

      const nameEl = document.createElement("span");
      nameEl.className = "token-name";
      nameEl.textContent = item.name;

      const phoneEl = document.createElement("span");
      phoneEl.className = "token-phone";
      phoneEl.textContent = item.phone;

      const statusWrap = document.createElement("span");
      statusWrap.className = "token-status";
      const badge = document.createElement("span");
      badge.className = "badge badge-" + item.status;
      badge.textContent = item.status;
      statusWrap.appendChild(badge);

      const actionWrap = document.createElement("span");
      actionWrap.className = "token-action";
      if (item.status === "waiting") {
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn-cancel";
        cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", function () {
          handleCancel(item.token);
        });
        actionWrap.appendChild(cancelBtn);
      }

      li.appendChild(numEl);
      li.appendChild(nameEl);
      li.appendChild(phoneEl);
      li.appendChild(statusWrap);
      li.appendChild(actionWrap);
      ul.appendChild(li);
    });

    tokenListEl.appendChild(ul);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const result = clinic.book({
      name: nameInput.value,
      phone: phoneInput.value
    });

    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveTokens(clinic.getTokens());
    form.reset();
    nameInput.focus();
    showMessage("Booked Token #" + result.token + ".", false);
    statusFilter.addEventListener("change", render);
  searchInput.addEventListener("input", render);

  render();
  });

  callNextBtn.addEventListener("click", function () {
    const result = clinic.callNext();
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveTokens(clinic.getTokens());
    showMessage("Calling Token #" + result.token + ".", false);
    statusFilter.addEventListener("change", render);
  searchInput.addEventListener("input", render);

  render();
  });

  statusFilter.addEventListener("change", render);
  searchInput.addEventListener("input", render);

  render();
})();
