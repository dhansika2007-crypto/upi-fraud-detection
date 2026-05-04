(function () {
  const storageKey = "upiFraudData";

  function saveData(data) {
    localStorage.setItem(storageKey, JSON.stringify(data));
  }

  function loadData() {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function ensureTransactionData() {
    const data = loadData();
    if (!data || !data.transaction) {
      window.location.href = "transaction.html";
      return null;
    }
    return data;
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = document.getElementById("email").value.trim();
      saveData({ user: { email } });
      window.location.href = "transaction.html";
    });
  }

  const transactionForm = document.getElementById("transactionForm");
  if (transactionForm) {
    transactionForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const amount = Number(document.getElementById("amount").value);
      const frequency = document.getElementById("frequency").value;
      const locationChange = document.getElementById("locationChange").value;
      const unusualAmount = amount > 4000 ? "yes" : "no";

      const current = loadData() || {};
      current.transaction = {
        amount,
        frequency,
        locationChange,
        unusualAmount
      };
      saveData(current);
      window.location.href = "features.html";
    });
  }

  const featureFrequency = document.getElementById("featureFrequency");
  if (featureFrequency) {
    const data = ensureTransactionData();
    if (!data) return;

    const txn = data.transaction;
    document.getElementById("featureFrequency").textContent = txn.frequency.toUpperCase();
    document.getElementById("featureAmount").textContent = "INR " + txn.amount.toFixed(2);
    document.getElementById("featureLocation").textContent = txn.locationChange === "yes" ? "Yes" : "No";
    document.getElementById("featureUnusual").textContent = txn.unusualAmount === "yes" ? "Yes" : "No";

    const runModelBtn = document.getElementById("runModelBtn");
    runModelBtn.addEventListener("click", function () {
      let score = 0.15;
      if (txn.frequency === "high") score += 0.35;
      if (txn.locationChange === "yes") score += 0.25;
      if (txn.unusualAmount === "yes") score += 0.25;
      score = Math.min(0.99, score);

      let risk = "LOW";
      if (score >= 0.75) risk = "HIGH";
      else if (score >= 0.45) risk = "MEDIUM";

      data.result = {
        score: score.toFixed(2),
        risk,
        status: risk === "HIGH" ? "BLOCKED" : "ALLOWED"
      };

      saveData(data);
      window.location.href = "result.html";
    });
  }

  const fraudScore = document.getElementById("fraudScore");
  if (fraudScore) {
    const data = ensureTransactionData();
    if (!data || !data.result) {
      window.location.href = "features.html";
      return;
    }

    const result = data.result;
    fraudScore.textContent = result.score;

    const riskLevel = document.getElementById("riskLevel");
    riskLevel.textContent = result.risk;
    riskLevel.className = "";
    riskLevel.classList.add(
      result.risk === "HIGH"
        ? "risk-high"
        : result.risk === "MEDIUM"
          ? "risk-medium"
          : "risk-low"
    );

    document.getElementById("statusText").textContent = result.status;
    document.getElementById("alertText").textContent =
      result.risk === "HIGH" ? "Alert generated" : "No alert generated";
  }
})();
