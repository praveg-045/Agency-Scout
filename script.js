/* ============================================
   AgencyScout — Frontend ↔ Backend glue
   Talks to the Node.js/Express/MongoDB API.
   ============================================ */

// 👉 Change this if your backend runs on a different host/port
const API_BASE = "http://localhost:5000/api";

/* ---------- tiny fetch wrapper ---------- */
async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = localStorage.getItem('token');
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({ ok: false, message: 'Invalid response' }));
    if (!res.ok) data.ok = false;
    return data;
  } catch (err) {
    return { ok: false, message: 'Network error — is the backend running?' };
  }
}

/* ---------- session helpers ---------- */
function saveSession({ token, user, role }) {
  localStorage.setItem('token', token);
  localStorage.setItem('role',  role);
  localStorage.setItem('user',  JSON.stringify(user));
  localStorage.setItem('userName',  user.shopName || user.companyName || user.ownerName || user.email);
  localStorage.setItem('userEmail', user.email);
  localStorage.setItem(`${role}:token`, token);
  localStorage.setItem(`${role}:user`, JSON.stringify(user));
  localStorage.setItem(`${role}:userName`, user.shopName || user.companyName || user.ownerName || user.email);
  localStorage.setItem(`${role}:userEmail`, user.email);
}

function activateSession(role) {
  const token = localStorage.getItem(`${role}:token`);
  const user = localStorage.getItem(`${role}:user`);
  if (!token || !user) return false;
  localStorage.setItem('token', token);
  localStorage.setItem('role', role);
  localStorage.setItem('user', user);
  localStorage.setItem('userName', localStorage.getItem(`${role}:userName`) || '');
  localStorage.setItem('userEmail', localStorage.getItem(`${role}:userEmail`) || '');
  return true;
}

function clearSession(role = localStorage.getItem('role')) {
  ['token','role','user','userName','userEmail','selectedCompany','selectedCompanyId','searchItem'].forEach(k => localStorage.removeItem(k));
  if (role) {
    [`${role}:token`,`${role}:user`,`${role}:userName`,`${role}:userEmail`].forEach(k => localStorage.removeItem(k));
  }
}

function currentUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
}

/* ---------- Navigation ---------- */
function goToLogin()        { window.location.href = "login.html"; }
function goToCompanyLogin() { window.location.href = "company_login.html"; }
function goToCompany()      { window.location.href = "company.html"; }

function logout() {
  clearSession();
  showToast("Logged out successfully", "success");
  setTimeout(() => window.location.href = "index.html", 500);
}

/* ---------- Hero search ---------- */
function searchProduct() {
  const input = document.getElementById("searchInput");
  if (!input) return;
  const value = input.value.trim();
  if (value === "") { showToast("Please enter a product to search", "error"); return; }
  localStorage.setItem("searchItem", value);
  if (localStorage.getItem("token") && localStorage.getItem("role") === "shopkeeper") {
    window.location.href = "dashboard.html";
  } else {
    window.location.href = "login.html";
  }
}

/* ---------- Toast ---------- */
function showToast(message, type = "") {
  let toast = document.querySelector(".toast");
  if (!toast) { toast = document.createElement("div"); toast.className = "toast"; document.body.appendChild(toast); }
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '⚠' : '•'}</span> ${message}`;
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2800);
}

/* ---------- Auth (shopkeeper) ---------- */
async function login() {
  const inputs = document.querySelectorAll(".login-container input");
  const email = inputs[0]?.value.trim();
  const pass  = inputs[1]?.value.trim();
  if (!email || !pass) return showToast("Please fill in both fields", "error");

  const res = await api('/auth/shopkeeper/login', { method: 'POST', body: { email, password: pass } });
  if (!res.ok) {
    if (res.needsVerification) {
      showToast(res.message, "error");
      localStorage.setItem('pendingEmail', email);
      localStorage.setItem('pendingRole', 'shopkeeper');
      setTimeout(() => window.location.href = 'verify_otp.html', 900);
      return;
    }
    return showToast(res.message || "Login failed", "error");
  }
  saveSession({ token: res.token, user: res.user, role: 'shopkeeper' });
  showToast("Welcome back!", "success");
  setTimeout(() => window.location.href = "dashboard.html", 600);
}

async function registerShop() {
  const form = document.querySelector(".register-container");
  const get  = i => form.querySelectorAll('input')[i].value.trim();
  const payload = {
    shopName:  get(0), ownerName: get(1), address: get(2), mobile: get(3),
    email:     get(4), password:  get(5), city:    get(6), pincode: get(7),
  };
  if (!payload.shopName || !payload.ownerName || !payload.email || !payload.password || !payload.mobile) {
    return showToast("Please fill all required fields", "error");
  }
  const res = await api('/auth/shopkeeper/register', { method: 'POST', body: payload });
  if (!res.ok) return showToast(res.message || "Registration failed", "error");

  localStorage.setItem('pendingEmail', payload.email);
  localStorage.setItem('pendingRole',  'shopkeeper');
  showToast("OTP sent — check your email", "success");
  setTimeout(() => window.location.href = "verify_otp.html", 700);
}

/* ---------- Auth (company) ---------- */
async function loginCompany() {
  const inputs = document.querySelectorAll(".login-container input");
  const email = inputs[0]?.value.trim();
  const pass  = inputs[1]?.value.trim();
  if (!email || !pass) return showToast("Please fill in both fields", "error");

  const res = await api('/auth/company/login', { method: 'POST', body: { email, password: pass } });
  if (!res.ok) {
    if (res.needsVerification) {
      localStorage.setItem('pendingEmail', email);
      localStorage.setItem('pendingRole',  'company');
      showToast(res.message, "error");
      setTimeout(() => window.location.href = 'verify_otp.html', 900);
      return;
    }
    return showToast(res.message || "Login failed", "error");
  }
  saveSession({ token: res.token, user: res.user, role: 'company' });
  showToast("Welcome back!", "success");
  setTimeout(() => window.location.href = "company.html", 600);
}

async function registerCompany() {
  const form = document.querySelector(".register-container");
  const get  = i => form.querySelectorAll('input')[i].value.trim();
  const payload = {
    companyName: get(0), ownerName: get(1), address: get(2),
    mobile:      get(3), email:     get(4), password: get(5),
  };
  if (!payload.companyName || !payload.ownerName || !payload.email || !payload.password || !payload.mobile) {
    return showToast("Please fill all required fields", "error");
  }
  const res = await api('/auth/company/register', { method: 'POST', body: payload });
  if (!res.ok) return showToast(res.message || "Registration failed", "error");

  localStorage.setItem('pendingEmail', payload.email);
  localStorage.setItem('pendingRole',  'company');
  showToast("OTP sent — check your email", "success");
  setTimeout(() => window.location.href = "verify_otp.html", 700);
}

/* ---------- OTP verification ---------- */
async function verifyOtp() {
  const email = localStorage.getItem('pendingEmail');
  const role  = localStorage.getItem('pendingRole');
  const inputs = document.querySelectorAll('.otp-input');
  const otp = Array.from(inputs).map(i => i.value).join('');
  if (!email || !role) return showToast("Session expired — please register again", "error");
  if (otp.length !== 6) return showToast("Enter the 6-digit OTP", "error");

  const path = role === 'company' ? '/auth/company/verify-otp' : '/auth/shopkeeper/verify-otp';
  const res = await api(path, { method: 'POST', body: { email, otp } });
  if (!res.ok) return showToast(res.message || "Verification failed", "error");

  saveSession({ token: res.token, user: res.user, role });
  localStorage.removeItem('pendingEmail');
  localStorage.removeItem('pendingRole');
  showToast("✓ Email verified — redirecting...", "success");
  setTimeout(() => {
    window.location.href = role === 'company' ? 'company.html' : 'dashboard.html';
  }, 700);
}

async function resendOtp() {
  const email = localStorage.getItem('pendingEmail');
  const role  = localStorage.getItem('pendingRole');
  if (!email || !role) return showToast("Session expired — please register again", "error");
  const path = role === 'company' ? '/auth/company/resend-otp' : '/auth/shopkeeper/resend-otp';
  const res = await api(path, { method: 'POST', body: { email } });
  showToast(res.message || (res.ok ? "OTP resent" : "Could not resend"), res.ok ? "success" : "error");
}

/* ---------- user chip in dashboards ---------- */
function renderUserChip(targetId = "userChip") {
  const el = document.getElementById(targetId);
  if (!el) return;
  const name = localStorage.getItem("userName") || "Guest";
  const initial = name.charAt(0).toUpperCase();
  el.innerHTML = `<span class="avatar">${initial}</span><span>${name}</span>`;
}

/* ---------- require auth guard (redirect if not logged in) ---------- */
function requireAuth(role) {
  const token = localStorage.getItem('token');
  const currentRole = localStorage.getItem('role');
  if (role && (!token || currentRole !== role)) {
    if (activateSession(role)) return true;
    window.location.href = role === 'company' ? 'company_login.html' : 'login.html';
    return false;
  }
  if (!token) { window.location.href = role === 'company' ? 'company_login.html' : 'login.html'; return false; }
  return true;
}

/* ---------- notification bell (used on both dashboards) ---------- */
async function refreshNotifications() {
  const res = await api('/notifications', { auth: true });
  if (!res.ok) return;
  const count = document.getElementById('notifCount');
  const list  = document.getElementById('notifList');
  if (count) {
    count.textContent = res.unreadCount || '';
    count.style.display = res.unreadCount > 0 ? 'flex' : 'none';
  }
  if (list) {
    if (!res.notifications.length) {
      list.innerHTML = `<div class="notif-empty">No notifications yet</div>`;
    } else {
      list.innerHTML = res.notifications.map(n => `
        <div class="notif-item ${n.isRead ? '' : 'unread'}" data-id="${n._id}">
          <div class="notif-dot"></div>
          <div class="notif-body">
            <div class="notif-title">${n.title}</div>
            <div class="notif-msg">${n.message}</div>
            <div class="notif-time">${new Date(n.createdAt).toLocaleString()}</div>
          </div>
        </div>
      `).join('');
    }
  }
}

function toggleNotifPanel() {
  const panel = document.getElementById('notifPanel');
  if (!panel) return;
  const open = panel.classList.toggle('open');
  if (open) refreshNotifications();
}

async function markAllNotifRead() {
  await api('/notifications/read-all', { method: 'PATCH', auth: true });
  refreshNotifications();
}
