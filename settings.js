function getUserIdFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.id || payload._id;
  } catch (err) {
    return null;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const userId = getUserIdFromToken();
  if (!userId) return window.location.href = "login.html";

  // ✅ Update username on header
  document.getElementById("usernameDisplay").innerText =
    localStorage.getItem("username") || "User";

  // ✅ Load profile
  try {
    const res = await fetch(`http://localhost:5000/api/user/${userId}`);
    const user = await res.json();

    document.getElementById("fullName").value = user.username || "";
    document.getElementById("email").value = user.email || "";
    document.getElementById("phone").value = user.phone || "";

  } catch (err) {
    console.log("Profile load error:", err);
  }

  // ✅ Save profile (fixed form submit)
  document.getElementById("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault(); // ✅ stop page reload

    const username = document.getElementById("fullName").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;

    const res = await fetch(`http://localhost:5000/api/user/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, phone }),
    });

    const data = await res.json();
    alert(data.message);

    localStorage.setItem("username", username);
    document.getElementById("usernameDisplay").innerText = username;
  });

  // ✅ Update password (fixed)
  document.getElementById("password-form").addEventListener("submit", async (e) => {
    e.preventDefault(); // ✅ stop reload

    const currentPassword = document.getElementById("currentPass").value;
    const newPassword = document.getElementById("newPass").value;
    const confirmPassword = document.getElementById("confirmPass").value;

    if (newPassword !== confirmPassword)
      return alert("New passwords do not match");

    const res = await fetch(`http://localhost:5000/api/user/${userId}/password`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    const data = await res.json();
    alert(data.message);
  });

  // ✅ Logout (fixed)
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "login.html";
  });

  // ✅ Dark mode
  const toggle = document.getElementById("dark-mode-toggle");

  toggle.addEventListener("change", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("darkMode", toggle.checked);
  });

  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    toggle.checked = true;
  }
});
