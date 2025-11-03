/* -------------------------------
   ✅ Toast Notification Function
--------------------------------- */
function showToast(message, type = "success") {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.className = "toast show " + type;

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* -------------------------------
   ✅ REGISTER USER
--------------------------------- */
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !email || !password) {
      return showToast("Please fill all fields!", "error");
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
      });

      const data = await res.json();

      if (res.ok) {
        showToast("✅ Registration Successful!", "success");
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1500);
      } else {
        showToast(data.message || "Registration failed", "error");
      }

    } catch (err) {
      showToast("Server error. Try again.", "error");
    }
  });
}

/* -------------------------------
   ✅ LOGIN USER
--------------------------------- */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
      return showToast("Please enter username & password", "error");
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("username", data.username);

        showToast("✅ Login Successful!", "success");

        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 1500);
      } else {
        showToast(data.message || "Invalid credentials", "error");
      }

    } catch (err) {
      showToast("Server error. Try again.", "error");
    }
  });
}
