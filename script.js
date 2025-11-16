// script.js

document.addEventListener("DOMContentLoaded", () => {
  const loginBox = document.getElementById("loginBox");
  const dashboard = document.getElementById("dashboard");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logout");
  const loginMsg = document.getElementById("loginMsg");
  const welcomeEl = document.getElementById("welcome");
  const mainContent = document.getElementById("mainContent");

  const aboutBtn = document.getElementById("aboutBtn");
  const participantsBtn = document.getElementById("participantsBtn");
  const ceoBtn = document.getElementById("ceoBtn");

  let currentUser = null;

  function showLogin() {
    dashboard.style.display = "none";
    loginBox.style.display = "block";
    mainContent.innerHTML = "";
    currentUser = null;
  }

  function showDashboard(user) {
    currentUser = user;
    loginBox.style.display = "none";
    dashboard.style.display = "block";
    welcomeEl.textContent = `Welcome, ${user.sub} (role: ${user.role})`;
    renderAboutView();
  }

  function renderAboutView() {
    if (!currentUser) return;
    mainContent.innerHTML = `
      <h3>Your participant profile</h3>
      <p>You are logged in as <strong>${currentUser.sub}</strong>.</p>
      <p>This portal stores your session in a <code>session</code> cookie, using a JSON Web Token (JWT).</p>
      <ul>
        <li><strong>sub</strong>: ${currentUser.sub}</li>
        <li><strong>role</strong>: ${currentUser.role}</li>
      </ul>
      <p class="muted">
        Hint for CTF: intercept requests with your proxy and inspect the JWT header and payload.
      </p>
    `;
  }

  function renderParticipantsView() {
    if (!currentUser) return;
    mainContent.innerHTML = `
      <h3>Other dance participants</h3>
      <p>This is fake demo data to make the portal feel real.</p>
      <ul>
        <li>ananya_01 – Contemporary</li>
        <li>rahul_b – Hip-Hop</li>
        <li>megha_x – Classical</li>
        <li>jay_sid – Freestyle</li>
      </ul>
      <p class="muted">
        Your account: <strong>${currentUser.sub}</strong> (role: ${currentUser.role})
      </p>
    `;
  }

  function renderCeoDenied(message) {
    mainContent.innerHTML = `
      <h3>CEO Panel</h3>
      <p>Access denied. Only the club CEO can access this area.</p>
      <p class="muted">
        ${message || "Try inspecting and tampering with the JWT that is stored in your session cookie."}
      </p>
      <p class="muted">
        Hint: What happens if you change the <code>sub</code> claim and the <code>alg</code> field in the JWT header?
      </p>
    `;
  }

  function renderCeoFlag(flag, message) {
    mainContent.innerHTML = `
      <h3>CEO Panel <span class="badge">CTF pwned</span></h3>
      <p>${message}</p>
      <div class="flag-box">
        Flag: ${flag}
      </div>
      <p class="muted">
        You successfully bypassed authentication by abusing the <code>alg</code> parameter on the JWT.
      </p>
    `;
  }

  async function loadCurrentUser() {
    try {
      const res = await fetch("/api/me");
      if (!res.ok) {
        showLogin();
        return;
      }
      const data = await res.json();
      showDashboard(data.user);
    } catch (e) {
      console.error(e);
      showLogin();
    }
  }

  loginBtn.addEventListener("click", async () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    loginMsg.textContent = "";
    if (!username || !password) {
      loginMsg.textContent = "Please enter both name and password.";
      return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        loginMsg.textContent = data.message || "Login failed.";
        return;
      }

      loginMsg.textContent = "Signed in successfully. Loading dashboard...";
      // Cookie is set by the server; now fetch /api/me
      await loadCurrentUser();
    } catch (e) {
      console.error(e);
      loginMsg.textContent = "Network error. Please try again.";
    }
  });

  logoutBtn.addEventListener("click", async () => {
    try {
      await fetch("/api/logout");
    } catch (_) {}
    showLogin();
  });

  aboutBtn.addEventListener("click", () => renderAboutView());
  participantsBtn.addEventListener("click", () => renderParticipantsView());
  ceoBtn.addEventListener("click", async () => {
    if (!currentUser) {
      renderCeoDenied("You need to log in first.");
      return;
    }

    try {
      const res = await fetch("/api/admin");
      const data = await res.json();

      if (!res.ok) {
        renderCeoDenied(data.message || "Forbidden.");
      } else {
        renderCeoFlag(data.flag, data.message);
      }
    } catch (e) {
      console.error(e);
      renderCeoDenied("Network error when contacting CEO API.");
    }
  });

  // On first load, see if there is a valid JWT session cookie already
  loadCurrentUser();
});
