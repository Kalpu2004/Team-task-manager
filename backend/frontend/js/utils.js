const API = (() => {
  const BASE = '/api';
  const token = () => localStorage.getItem('token');
  const req = async (method, path, body) => {
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (token()) opts.headers['Authorization'] = `Bearer ${token()}`;
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(BASE + path, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  };
  return {
    get: (p) => req('GET', p),
    post: (p, b) => req('POST', p, b),
    put: (p, b) => req('PUT', p, b),
    patch: (p, b) => req('PATCH', p, b),
    del: (p) => req('DELETE', p),
  };
})();

const Auth = {
  save: (token, user) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); },
  user: () => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } },
  token: () => localStorage.getItem('token'),
  isAdmin: () => Auth.user()?.role === 'admin',
  logout: () => { localStorage.clear(); window.location.href = '/pages/login.html'; },
  guard: () => { if (!Auth.token()) { window.location.href = '/pages/login.html'; return false; } return true; },
};

const toast = (msg, type = 'success') => {
  let c = document.getElementById('toast');
  if (!c) { c = document.createElement('div'); c.id = 'toast'; document.body.appendChild(c); }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3500);
};

const modal = {
  open: (id) => document.getElementById(id)?.classList.add('open'),
  close: (id) => document.getElementById(id)?.classList.remove('open'),
};

const renderSidebar = (activePage) => {
  const user = Auth.user();
  if (!user) return;
  const navItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard', href: '/pages/dashboard.html' },
    { id: 'projects', icon: '📁', label: 'Projects', href: '/pages/projects.html' },
    { id: 'tasks', icon: '✅', label: 'Tasks', href: '/pages/tasks.html' },
    ...(user.role === 'admin' ? [{ id: 'users', icon: '👥', label: 'Users', href: '/pages/users.html' }] : []),
  ];
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  sidebar.innerHTML = `
    <div class="sidebar-logo"><span>🚀</span> TaskFlow</div>
    <nav class="sidebar-nav">
      ${navItems.map(n => `<a class="nav-item ${activePage === n.id ? 'active' : ''}" href="${n.href}">
        <span class="icon">${n.icon}</span>${n.label}</a>`).join('')}
    </nav>
    <div class="sidebar-footer">
      <div class="user-chip">
        <div class="avatar">${user.name[0].toUpperCase()}</div>
        <div class="user-info">
          <div class="user-name">${user.name}</div>
          <div class="user-role">${user.role}</div>
        </div>
      </div>
      <button class="logout-btn" onclick="Auth.logout()">Sign Out</button>
    </div>`;
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—';
const isOverdue = (d, status) => d && status !== 'done' && new Date(d) < new Date();

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) e.target.classList.remove('open');
});
