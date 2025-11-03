function getUserIdFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const payload = JSON.parse(atob(token.split(".")[1]));
  return payload.id;
}

document.addEventListener("DOMContentLoaded", async () => {

  const userId = getUserIdFromToken();
  if (!userId) return alert("Login required");

  // ✅ username display
  document.getElementById("usernameDisplay").innerText =
    localStorage.getItem("username") || "User";

  try {
    const res = await fetch(`http://localhost:5000/api/reports/${userId}`);
    const data = await res.json();

    /* ✅ SUMMARY CARDS */
    document.getElementById("totalTransactions").innerText = data.transactions.length;

    const totalIncome = data.transactions
      .filter(t => t.type === "Income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = data.transactions
      .filter(t => t.type === "Expense")
      .reduce((sum, t) => sum + t.amount, 0);

    document.getElementById("totalIncome").innerText = `₹${totalIncome}`;
    document.getElementById("totalExpenses").innerText = `₹${totalExpenses}`;
    document.getElementById("netSavings").innerText = `₹${totalIncome - totalExpenses}`;

    /* ✅ ADD RECENT TRANSACTIONS TABLE */
    document.getElementById("reportTableBody").innerHTML = data.transactions
      .slice(0, 10)
      .map(t => `
        <tr>
          <td>${new Date(t.date).toLocaleDateString()}</td>
          <td>${t.type}</td>
          <td>${t.category}</td>
          <td>₹${t.amount}</td>
        </tr>
      `)
      .join("");

    /* ✅ MONTHLY BAR CHART */
    new Chart(document.getElementById("monthlyReportChart"), {
      type: "bar",
      data: {
        labels: data.monthlyLabels,
        datasets: [
          {
            label: "Income",
            data: data.monthlyIncome,
            backgroundColor: "green"
          },
          {
            label: "Expenses",
            data: data.monthlyExpense,
            backgroundColor: "red"
          }
        ]
      }
    });

    /* ✅ CATEGORY PIE CHART */
    new Chart(document.getElementById("categoryChart"), {
      type: "pie",
      data: {
        labels: data.categoryLabels,
        datasets: [{
          data: data.categoryValues,
          backgroundColor: ["#E63946", "#F4A261", "#2A9D8F", "#E9C46A"]
        }]
      }
    });

  } catch (err) {
    console.error("Reports Error:", err);
  }
});
// ✅ DARK MODE SUPPORT
const toggle = document.getElementById("dark-mode-toggle");

// Load saved mode
if (localStorage.getItem("darkMode") === "enabled") {
  document.body.classList.add("dark");
  toggle.checked = true;
}

toggle.addEventListener("change", () => {
  if (toggle.checked) {
    document.body.classList.add("dark");
    localStorage.setItem("darkMode", "enabled");
  } else {
    document.body.classList.remove("dark");
    localStorage.setItem("darkMode", "disabled");
  }
});
