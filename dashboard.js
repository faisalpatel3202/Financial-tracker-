function getUserIdFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const payload = JSON.parse(atob(token.split(".")[1]));
  return payload.id;
}

document.addEventListener("DOMContentLoaded", async () => {

  const userId = getUserIdFromToken();
  if (!userId) return alert("Login required");

  // ✅ Set username
  document.getElementById("usernameDisplay").innerText =
    localStorage.getItem("username") || "User";

  try {
    // ✅ Load summary
    const summaryRes = await fetch(`http://localhost:5000/api/dashboard/${userId}`);
    const summary = await summaryRes.json();

    document.getElementById("totalIncome").innerText = `₹${summary.totalIncome}`;
    document.getElementById("totalExpenses").innerText = `₹${summary.totalExpenses}`;
    document.getElementById("currentBalance").innerText = `₹${summary.balance}`;

    // ✅ Load charts
    const chartRes = await fetch(`http://localhost:5000/api/dashboard/${userId}/charts`);
    const chartData = await chartRes.json();

    /* ✅ SALES ANALYTICS (income vs expense) */
    new Chart(document.getElementById("salesChart"), {
      type: "line",
      data: {
        labels: chartData.labels,
        datasets: [
          {
            label: "Income",
            data: chartData.incomeData,
            borderColor: "green",
            fill: false,
            tension: 0.3
          },
          {
            label: "Expense",
            data: chartData.expenseData,
            borderColor: "red",
            fill: false,
            tension: 0.3
          }
        ]
      }
    });

    /* ✅ EXPENSE BREAKDOWN PIE CHART */
    new Chart(document.getElementById("expenseChart"), {
      type: "pie",
      data: {
        labels: chartData.expenseCategories,
        datasets: [
          {
            data: chartData.expenseValues,
            backgroundColor: ["#E63946", "#F4A261", "#2A9D8F", "#E9C46A"]
          }
        ]
      }
    });

  } catch (err) {
    console.error("Dashboard Load Error:", err);
  }
});
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("username");
  window.location.href = "login.html";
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
