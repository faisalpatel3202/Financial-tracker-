function getUserIdFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const payload = JSON.parse(atob(token.split(".")[1]));
  return payload.id;
}

document.getElementById("transactionForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const userId = getUserIdFromToken();
  if (!userId) return alert("Login required");

  const transaction = {
    userId,
    type: document.getElementById("type").value,
    amount: Number(document.getElementById("amount").value),
    category: document.getElementById("category").value,
    description: document.getElementById("description").value,
    date: new Date()
  };

  try {
    const res = await fetch("http://localhost:5000/api/transactions/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(transaction)
    });

    const data = await res.json();

    alert("✅ Transaction Added Successfully!");
    

  } catch (err) {
    console.error("Add Transaction Error:", err);
    alert("❌ Failed to add transaction");
  }
});
