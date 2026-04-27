// ============================================
// Admin Pages - Login
// ============================================
function renderAdminLoginPage(app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <h1>🛡️ ${_('admin')}</h1>
          <p>پنل مدیریت همکار</p>
        </div>
        <form onsubmit="handleAdminLogin(event)">
          <div class="form-group">
            <label class="form-label">نام کاربری</label>
            <input type="text" class="form-input" name="username" required>
          </div>
          <div class="form-group">
            <label class="form-label">${_('password')}</label>
            <input type="password" class="form-input" name="password" required>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg mt-3">
            ${_('login')}
          </button>
        </form>
        <div class="text-center mt-2">
          <a href="#" onclick="navigateTo('home');return false;" style="color:var(--text-light);font-size:var(--font-sm);">
            ${_('back')} ${_('home')}
          </a>
        </div>
      </div>
    </div>
  `;
}

async function handleAdminLogin(event) {
  event.preventDefault();
  const form = event.target;

  try {
    showLoader();
    const data = await apiCall('/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        username: form.username.value,
        password: form.password.value
      })
    });

    saveAuth(data.token, { id: 'admin', role: 'admin', name: 'مدیر' });
    showToast('ورود موفق', 'success');
    navigateTo('admin-dashboard');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}

// ============================================
// Admin Pages - Dashboard
// ============================================
async function renderAdminDashboardPage(app) {
  if (state.user?.role !== 'admin') {
    navigateTo('admin-login');
    return;
  }

  app.innerHTML = `
    <div class="admin-page">
      <div class="admin-sidebar">
        <div class="admin-header">
          <span class="admin-logo">🛡️ همکار ادمین</span>
        </div>
        <div class="admin-menu-item active" onclick="navigateTo('admin-dashboard')">
          <i class="fas fa-tachometer-alt"></i> داشبورد
        </div>
        <div class="admin-menu-item" onclick="navigateTo('admin-users')">
          <i class="fas fa-users"></i> کاربران
        </div>
        <div class="admin-menu-item" onclick="navigateTo('admin-jobs')">
          <i class="fas fa-briefcase"></i> آگهی‌ها
        </div>
        <div class="admin-menu-item" onclick="navigateTo('admin-settings')">
          <i class="fas fa-cog"></i> تنظیمات
        </div>
        <div class="admin-menu-item" onclick="navigateTo('admin-contacts')">
          <i class="fas fa-envelope"></i> پیام‌ها
        </div>
        <div class="admin-menu-item danger" onclick="handleLogout()">
          <i class="fas fa-sign-out-alt"></i> خروج
        </div>
      </div>
      <div class="admin-content" id="adminContent">
        <h2>داشبورد مدیریت</h2>
        <div class="admin-stats-grid" id="adminStats">
          <div class="admin-stat-card"><div class="skeleton skeleton-text"></div></div>
          <div class="admin-stat-card"><div class="skeleton skeleton-text"></div></div>
          <div class="admin-stat-card"><div class="skeleton skeleton-text"></div></div>
          <div class="admin-stat-card"><div class="skeleton skeleton-text"></div></div>
        </div>
      </div>
    </div>
  `;

  loadAdminStats();
}

async function loadAdminStats() {
  try {
    const stats = await apiCall('/admin/stats');
    document.getElementById('adminStats').innerHTML = `
      <div class="admin-stat-card">
        <div class="admin-stat-value">${stats.totalUsers}</div>
        <div class="admin-stat-label">${_('totalUsers')}</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-value">${stats.totalJobs}</div>
        <div class="admin-stat-label">${_('totalJobs')}</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-value">${stats.activeJobs}</div>
        <div class="admin-stat-label">${_('activeJobs')}</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-value">${stats.totalContacts}</div>
        <div class="admin-stat-label">${_('totalContacts')}</div>
      </div>
    `;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ============================================
// Admin Pages - Users
// ============================================
async function renderAdminUsersPage(app) {
  if (state.user?.role !== 'admin') { navigateTo('admin-login'); return; }

  app.innerHTML = `
    <div class="admin-page">
      <div class="admin-sidebar">
        <div class="admin-header"><span class="admin-logo">🛡️ همکار ادمین</span></div>
        <div class="admin-menu-item" onclick="navigateTo('admin-dashboard')"><i class="fas fa-tachometer-alt"></i> داشبورد</div>
        <div class="admin-menu-item active" onclick="navigateTo('admin-users')"><i class="fas fa-users"></i> کاربران</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-jobs')"><i class="fas fa-briefcase"></i> آگهی‌ها</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-settings')"><i class="fas fa-cog"></i> تنظیمات</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-contacts')"><i class="fas fa-envelope"></i> پیام‌ها</div>
        <div class="admin-menu-item danger" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> خروج</div>
      </div>
      <div class="admin-content">
        <h2>مدیریت کاربران</h2>
        <div style="overflow-x:auto;">
          <table class="admin-table" id="adminUsersTable">
            <thead><tr><th>نام</th><th>شماره</th><th>شهر</th><th>نقش</th><th>تاریخ</th><th>عملیات</th></tr></thead>
            <tbody id="adminUsersBody"><tr><td colspan="6">${_('loading')}</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  loadAdminUsers();
}

async function loadAdminUsers() {
  try {
    const data = await apiCall('/admin/users?limit=100');
    const tbody = document.getElementById('adminUsersBody');
    tbody.innerHTML = data.users.map(user => `
      <tr>
        <td>${escapeHtml(user.name)}</td>
        <td dir="ltr">${escapeHtml(user.phone)}</td>
        <td>${escapeHtml(user.city)}</td>
        <td><span class="tag ${user.role === 'admin' ? 'tag-danger' : user.role === 'employer' ? 'tag-primary' : 'tag-success'}">${user.role}</span></td>
        <td>${formatDate(user.createdAt)}</td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="adminDeleteUser('${user._id}')">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function adminDeleteUser(userId) {
  if (!confirm(_('confirmDelete'))) return;
  try {
    await apiCall(`/admin/users/${userId}`, { method: 'DELETE' });
    showToast('کاربر حذف شد', 'success');
    loadAdminUsers();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ============================================
// Admin Pages - Jobs
// ============================================
async function renderAdminJobsPage(app) {
  if (state.user?.role !== 'admin') { navigateTo('admin-login'); return; }

  app.innerHTML = `
    <div class="admin-page">
      <div class="admin-sidebar">
        <div class="admin-header"><span class="admin-logo">🛡️ همکار ادمین</span></div>
        <div class="admin-menu-item" onclick="navigateTo('admin-dashboard')"><i class="fas fa-tachometer-alt"></i> داشبورد</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-users')"><i class="fas fa-users"></i> کاربران</div>
        <div class="admin-menu-item active" onclick="navigateTo('admin-jobs')"><i class="fas fa-briefcase"></i> آگهی‌ها</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-settings')"><i class="fas fa-cog"></i> تنظیمات</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-contacts')"><i class="fas fa-envelope"></i> پیام‌ها</div>
        <div class="admin-menu-item danger" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> خروج</div>
      </div>
      <div class="admin-content">
        <h2>مدیریت آگهی‌ها</h2>
        <div style="overflow-x:auto;">
          <table class="admin-table">
            <thead><tr><th>عنوان</th><th>کارفرما</th><th>شهر</th><th>وضعیت</th><th>تاریخ</th><th>عملیات</th></tr></thead>
            <tbody id="adminJobsBody"><tr><td colspan="6">${_('loading')}</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  loadAdminJobs();
}

async function loadAdminJobs() {
  try {
    const data = await apiCall('/admin/jobs?limit=100');
    const tbody = document.getElementById('adminJobsBody');
    tbody.innerHTML = data.jobs.map(job => `
      <tr>
        <td>${escapeHtml(job.title)}</td>
        <td>${escapeHtml(job.employer?.name || '---')}</td>
        <td>${escapeHtml(job.city)}</td>
        <td><span class="tag ${job.isActive ? 'tag-success' : 'tag-danger'}">${job.isActive ? 'فعال' : 'غیرفعال'}</span></td>
        <td>${formatDate(job.createdAt)}</td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="adminDeleteJob('${job._id}')">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function adminDeleteJob(jobId) {
  if (!confirm(_('confirmDelete'))) return;
  try {
    await apiCall(`/admin/jobs/${jobId}`, { method: 'DELETE' });
    showToast('آگهی حذف شد', 'success');
    loadAdminJobs();
  } catch (err) {
    showToast(err.message, 'error');
  }
}