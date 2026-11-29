
/* =========================================
   EduFlow - Demo Authentication
   Local demo login; no backend requests
========================================= */

const DEMO_ACCOUNTS = {
  STUDENT: {
    id: 2,
    userId: 2,
    username: "student1",
    password: "password123",
    fullName: "Ava Martinez",
    email: "student1@eduflow.edu",
    role: "STUDENT",
  },

  ADMIN: {
    id: 1,
    userId: 1,
    username: "Rajiv",
    password: "Rajiv@01060",
    fullName: "Rajiv",
    email: "rajiv@eduflow.edu",
    role: "ADMIN",
  },
};

function normalizeRole(role) {
  return String(role || "STUDENT").trim().toUpperCase();
}

function isAdminRole(role) {
  return normalizeRole(role) === "ADMIN";
}

function getSelectedLoginRole() {
  const active = document.querySelector(
    ".login-role-picker .role-option.active"
  );

  return normalizeRole(active?.dataset.loginRole || "STUDENT");
}

function authenticateDemoUser(username, password, selectedRole) {
  const account = Object.values(DEMO_ACCOUNTS).find(
    (item) =>
      item.username.toLowerCase() ===
      String(username || "").trim().toLowerCase()
  );

  if (!account || account.password !== String(password || "")) {
    return {
      ok: false,
      message: "Invalid username or password.",
    };
  }

  if (normalizeRole(account.role) !== normalizeRole(selectedRole)) {
    return {
      ok: false,
      message: "Selected role does not match this account.",
    };
  }

  return {
    ok: true,
    user: {
      id: account.id,
      userId: account.userId,
      username: account.username,
      fullName: account.fullName,
      email: account.email,
      role: normalizeRole(account.role),
      token: `demo-token-${account.role.toLowerCase()}`,
      joinedAt: new Date().toISOString(),
    },
  };
}

/* Save and retrieve the current demo user */

function saveCurrentUser(user) {
  localStorage.setItem("eduflowUser", JSON.stringify(user));
  localStorage.setItem("currentUser", JSON.stringify(user));
}

function getCurrentUser() {
  try {
    const stored =
      localStorage.getItem("eduflowUser") ||
      localStorage.getItem("currentUser");

    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error("Could not read demo session:", error);
    return null;
  }
}

function logoutDemoUser() {
  localStorage.removeItem("eduflowUser");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("token");

  if (typeof updateAuthUI === "function") {
    updateAuthUI();
  }

  if (typeof openAuthModal === "function") {
    openAuthModal();
  }
}

/* Authentication modal helpers */

function showAuthFeedback(message, type = "error") {
  const feedback = document.querySelector(
    "#auth-feedback, .auth-feedback"
  );

  if (!feedback) {
    alert(message);
    return;
  }

  feedback.textContent = message;
  feedback.className = `auth-feedback ${type}`;
  feedback.style.display = "block";
}

function clearAuthFeedback() {
  const feedback = document.querySelector(
    "#auth-feedback, .auth-feedback"
  );

  if (feedback) {
    feedback.textContent = "";
    feedback.style.display = "none";
  }
}

function closeModal(modalId = "auth-modal") {
  const modal = document.getElementById(modalId);

  if (modal) {
    modal.classList.remove("active", "show", "open");
    modal.style.display = "none";
  }
}

function openAuthModal() {
  const modal = document.getElementById("auth-modal");

  if (modal) {
    modal.style.display = "flex";
    modal.classList.add("active", "show");
  }
}

function showDemoToast(message) {
  if (typeof toast === "function") {
    toast(message, "success");
  } else {
    console.log(message);
  }
}

/* Login and registration tabs */

function bindAuthUI() {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");

  // Remove old backend login behavior by replacing the handler.
  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const username =
        document.getElementById("login-username")?.value.trim() || "";

      const password =
        document.getElementById("login-password")?.value || "";

      const selectedRole = getSelectedLoginRole();

      if (!username || !password) {
        showAuthFeedback(
          "Please enter both username and password.",
          "error"
        );
        return;
      }

      const result = authenticateDemoUser(
        username,
        password,
        selectedRole
      );

      if (!result.ok) {
        showAuthFeedback(result.message, "error");
        return;
      }

      const sessionUser = result.user;
      saveCurrentUser(sessionUser);

      clearAuthFeedback();
      closeModal("auth-modal");

      if (typeof updateAuthUI === "function") {
        updateAuthUI();
      }

      if (typeof addDashboardActivity === "function") {
        addDashboardActivity({
          userId: sessionUser.id,
          title: "Logged in",
          description: "Signed in to the demo dashboard.",
          type: "login",
        });
      }

      if (typeof showPage === "function") {
        showPage(
          isAdminRole(sessionUser.role)
            ? "admin-page"
            : "dashboard-page"
        );
      }

      showDemoToast(
        isAdminRole(sessionUser.role)
          ? "Welcome back, Admin."
          : `Welcome back, ${sessionUser.fullName}.`
      );

      if (typeof renderDashboard === "function") {
        renderDashboard();
      }

      if (typeof renderAdminDashboard === "function") {
        renderAdminDashboard();
      }
    });
  }

  // Demo registration is disabled because this uses fixed demo accounts.
  if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();

      showAuthFeedback(
        "Demo mode is enabled. Please use the demo login credentials.",
        "error"
      );
    });
  }

  // Student/Admin role selector
  document.querySelectorAll(".role-option").forEach((option) => {
    option.addEventListener("click", function () {
      document.querySelectorAll(".role-option").forEach((item) => {
        item.classList.remove("active");
      });

      this.classList.add("active");
      clearAuthFeedback();
    });
  });

  // Login/register tab buttons
  document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
    tab.addEventListener("click", function () {
      const selectedTab = this.dataset.authTab;

      document.querySelectorAll("[data-auth-tab]").forEach((item) => {
        item.classList.toggle("active", item === this);
      });

      if (loginForm) {
        loginForm.style.display =
          selectedTab === "login" ? "" : "none";
      }

      if (registerForm) {
        registerForm.style.display =
          selectedTab === "register" ? "" : "none";
      }

      clearAuthFeedback();
    });
  });

  // Close modal buttons
  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => {
      closeModal(button.dataset.closeModal || "auth-modal");
    });
  });

  // Password show/hide buttons
  document.querySelectorAll("[data-toggle-password]").forEach((button) => {
    button.addEventListener("click", () => {
      const inputId = button.dataset.togglePassword;
      const input = document.getElementById(inputId);

      if (!input) return;

      input.type = input.type === "password" ? "text" : "password";
      button.textContent = input.type === "password" ? "Show" : "Hide";
    });
  });
}

/* Make functions available to the rest of the app */

window.saveCurrentUser = saveCurrentUser;
window.getCurrentUser = getCurrentUser;
window.logoutDemoUser = logoutDemoUser;
window.openAuthModal = openAuthModal;
window.closeModal = closeModal;
window.authenticateDemoUser = authenticateDemoUser;

/* Initialize */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bindAuthUI);
} else {
  bindAuthUI();
}
