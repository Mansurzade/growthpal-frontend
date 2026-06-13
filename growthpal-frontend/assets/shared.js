/* ===== GROWTHPAL DEPLOY — shared.js ===== */

// ── API BASE ──────────────────────────────────────────────────
// Render backend URL-ini buraya yaz (deploy etdikdən sonra)
const API_BASE = window.GP_API || "https://growthpal-backend.onrender.com/";

// ── AUTH HELPERS ──────────────────────────────────────────────
function getToken() { return localStorage.getItem("gp_token"); }
function getUser() { return localStorage.getItem("gp_user"); }
function setAuth(token, username) {
  localStorage.setItem("gp_token", token);
  localStorage.setItem("gp_user", username);
}
function clearAuth() {
  localStorage.removeItem("gp_token");
  localStorage.removeItem("gp_user");
}
function isLoggedIn() { return !!getToken(); }

// ── AUTH GUARD ────────────────────────────────────────────────
// Protected səhifələrdə bu funksiyanı çağır
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

// ── API HELPER ────────────────────────────────────────────────
async function api(path, options = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const resp = await fetch(API_BASE + path, { ...options, headers });

  if (resp.status === 401) {
    clearAuth();
    window.location.href = "login.html";
    return null;
  }
  return resp.json();
}

// ── NAV HTML ──────────────────────────────────────────────────
const NAV_HTML = `
<nav class="main-nav">
  <a href="index.html" class="nav-logo">
    <img src="assets/icon.png" alt="GrowthPal">
    <span class="nav-logo-text">GrowthPal</span>
  </a>
  <div class="nav-links">
    <a href="focus.html"        data-page="focus">Focus</a>
    <a href="growth-field.html" data-page="growth-field">Growth Field</a>
    <a href="progress.html"     data-page="progress">Progress</a>
    <a href="profile.html"      data-page="profile">Profile</a>
    <a href="faq.html"          data-page="faq">FAQ</a>
  </div>
  <button class="nav-btn" id="nav-auth-btn">Log in</button>
</nav>`;

// ── FOOTER HTML ───────────────────────────────────────────────
const FOOTER_HTML = `
<footer class="main-footer">
  <div class="footer-inner">
    <div>
      <div class="footer-logo">
        <img src="assets/icon.png" alt="GrowthPal" style="width:26px;height:26px;image-rendering:pixelated">
        <span class="footer-logo-text">GrowthPal</span>
      </div>
      <p class="footer-tagline">© 2025 GrowthPal.<br>Grow your focus, one harvest at a time.</p>
    </div>
    <div class="footer-col">
      <h4>Explore</h4>
      <a href="focus.html">Focus Assistant</a>
      <a href="growth-field.html">Growth Field</a>
      <a href="progress.html">Progress</a>
    </div>
    <div class="footer-col">
      <h4>Resources</h4>
      <a href="terms.html" target="_blank">Terms &amp; Privacy</a>
      <a href="faq.html">FAQ</a>
    </div>
    <div class="footer-col">
      <h4>Contact</h4>
      <a href="#" class="contact-link">Get in touch</a>
      <a href="mailto:growthpal.focus@gmail.com">growthpal.focus@gmail.com</a>
    </div>
  </div>
  <div class="footer-bottom">
    <span>GrowthPal — Grow your focus. Harvest your time.</span>
    <span>growthpal.focus@gmail.com</span>
  </div>
</footer>

<div class="modal-overlay" id="mailModal">
  <div class="modal-box">
    <button class="modal-close" id="modalClose">×</button>
    <h3>Get in touch</h3>
    <p class="sub">Questions, feedback, or just want to say hi.</p>
    <div class="form-group"><label>Name</label><input type="text" id="cName" placeholder="Your name"></div>
    <div class="form-group"><label>Email</label><input type="email" id="cEmail" placeholder="you@example.com"></div>
    <div class="form-group"><label>Message</label><textarea id="cMsg" placeholder="Your message..."></textarea></div>
    <button class="btn-submit" id="cSubmit">SEND</button>
  </div>
</div>`;

// ── INJECT LAYOUT ─────────────────────────────────────────────
function injectLayout() {
  document.body.insertAdjacentHTML("afterbegin", NAV_HTML);
  document.body.insertAdjacentHTML("beforeend", FOOTER_HTML);

  // Active nav
  const page = document.body.dataset.page;
  if (page) {
    document.querySelectorAll(".nav-links a").forEach(a => {
      if (a.dataset.page === page) a.classList.add("active");
    });
  }

  // Auth button
  const authBtn = document.getElementById("nav-auth-btn");
  if (isLoggedIn()) {
    authBtn.textContent = "Log out";
    authBtn.onclick = () => { clearAuth(); window.location.href = "index.html"; };
  } else {
    authBtn.textContent = "Log in";
    authBtn.onclick = () => { window.location.href = "login.html"; };
  }

  // Mail modal
  const modal = document.getElementById("mailModal");
  document.querySelectorAll(".contact-link").forEach(l => {
    l.addEventListener("click", e => { e.preventDefault(); modal.classList.add("open"); });
  });
  document.getElementById("modalClose").addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
  document.getElementById("cSubmit").addEventListener("click", () => {
    const name = document.getElementById("cName").value.trim();
    const email = document.getElementById("cEmail").value.trim();
    const msg = document.getElementById("cMsg").value.trim();
    if (!name || !email || !msg) { alert("Please fill all fields."); return; }
    window.location.href = `mailto:growthpal.focus@gmail.com?subject=GrowthPal%20Contact&body=Name%3A%20${encodeURIComponent(name)}%0AEmail%3A%20${encodeURIComponent(email)}%0A%0A${encodeURIComponent(msg)}`;
    modal.classList.remove("open");
  });
}

// ── REVEAL ANIMATION ──────────────────────────────────────────
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
}

// ── LEVEL TIER ────────────────────────────────────────────────
function getLevelTier(level) {
  if (level <= 2) return { name: "SEEDLING", cls: "tier-1" };
  if (level <= 4) return { name: "GROWER", cls: "tier-2" };
  if (level <= 6) return { name: "CULTIVATOR", cls: "tier-3" };
  if (level <= 9) return { name: "DEEP GROWER", cls: "tier-4" };
  if (level <= 14) return { name: "FIELD MASTER", cls: "tier-5" };
  if (level <= 19) return { name: "GRAND CULTIVATOR", cls: "tier-6" };
  return { name: "LEGENDARY HARVESTER", cls: "tier-7" };
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  injectLayout();
  initReveal();
});
