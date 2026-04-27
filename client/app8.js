// ============================================
// Admin Pages - Settings
// ============================================
async function renderAdminSettingsPage(app) {
  if (state.user?.role !== 'admin') { navigateTo('admin-login'); return; }

  app.innerHTML = `
    <div class="admin-page">
      <div class="admin-sidebar">
        <div class="admin-header"><span class="admin-logo">🛡️ همکار ادمین</span></div>
        <div class="admin-menu-item" onclick="navigateTo('admin-dashboard')"><i class="fas fa-tachometer-alt"></i> داشبورد</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-users')"><i class="fas fa-users"></i> کاربران</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-jobs')"><i class="fas fa-briefcase"></i> آگهی‌ها</div>
        <div class="admin-menu-item active" onclick="navigateTo('admin-settings')"><i class="fas fa-cog"></i> تنظیمات</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-contacts')"><i class="fas fa-envelope"></i> پیام‌ها</div>
        <div class="admin-menu-item danger" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> خروج</div>
      </div>
      <div class="admin-content" id="adminSettingsContent">
        <div class="skeleton skeleton-card" style="height:300px;"></div>
      </div>
    </div>
  `;

  try {
    const settings = await apiCall('/admin/settings');
    const container = document.getElementById('adminSettingsContent');
    container.innerHTML = `
      <h2>تنظیمات سایت</h2>
      <div class="admin-card">
        <form onsubmit="handleSaveSettings(event)">
          <div class="form-group">
            <label class="form-label">نام سایت</label>
            <input type="text" class="form-input" name="siteName" value="${escapeHtml(settings.siteName || 'همکار')}">
          </div>
          <div class="form-group">
            <label class="form-label">توضیحات سایت</label>
            <input type="text" class="form-input" name="siteDescription" value="${escapeHtml(settings.siteDescription || '')}">
          </div>
          <div class="form-group">
            <label class="form-label">رنگ اصلی</label>
            <input type="color" class="form-input" name="primaryColor" value="${settings.primaryColor || '#1a237e'}" style="width:60px;height:40px;padding:4px;">
          </div>
          <div class="form-group">
            <label class="form-label">رنگ فرعی (دکمه‌ها)</label>
            <input type="color" class="form-input" name="secondaryColor" value="${settings.secondaryColor || '#ff6f00'}" style="width:60px;height:40px;padding:4px;">
          </div>
          <div class="form-group">
            <label class="form-label">ایمیل پشتیبانی</label>
            <input type="email" class="form-input" name="contactEmail" value="${escapeHtml(settings.contactEmail || '')}" dir="ltr">
          </div>
          <div class="form-group">
            <label class="form-label">شماره تماس پشتیبانی</label>
            <input type="tel" class="form-input" name="contactPhone" value="${escapeHtml(settings.contactPhone || '')}" dir="ltr">
          </div>
          <div class="form-group">
            <label class="form-label">درباره ما</label>
            <textarea class="form-textarea" name="aboutUs">${escapeHtml(settings.aboutUs || '')}</textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg">
            <i class="fas fa-save"></i> ${_('save')}
          </button>
        </form>
      </div>
    `;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleSaveSettings(event) {
  event.preventDefault();
  const form = event.target;

  try {
    showLoader();
    await apiCall('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({
        siteName: form.siteName.value,
        siteDescription: form.siteDescription.value,
        primaryColor: form.primaryColor.value,
        secondaryColor: form.secondaryColor.value,
        contactEmail: form.contactEmail.value,
        contactPhone: form.contactPhone.value,
        aboutUs: form.aboutUs.value
      })
    });
    showToast(_('settingsSaved'), 'success');
    applySettings();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}

async function applySettings() {
  try {
    const settings = await apiCall('/settings');
    if (settings.primaryColor) {
      document.documentElement.style.setProperty('--primary', settings.primaryColor);
    }
    if (settings.secondaryColor) {
      document.documentElement.style.setProperty('--secondary', settings.secondaryColor);
    }
    document.title = settings.siteName || 'همکار';
  } catch (err) {
    // silent
  }
}

// ============================================
// Admin Pages - Contacts
// ============================================
async function renderAdminContactsPage(app) {
  if (state.user?.role !== 'admin') { navigateTo('admin-login'); return; }

  app.innerHTML = `
    <div class="admin-page">
      <div class="admin-sidebar">
        <div class="admin-header"><span class="admin-logo">🛡️ همکار ادمین</span></div>
        <div class="admin-menu-item" onclick="navigateTo('admin-dashboard')"><i class="fas fa-tachometer-alt"></i> داشبورد</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-users')"><i class="fas fa-users"></i> کاربران</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-jobs')"><i class="fas fa-briefcase"></i> آگهی‌ها</div>
        <div class="admin-menu-item" onclick="navigateTo('admin-settings')"><i class="fas fa-cog"></i> تنظیمات</div>
        <div class="admin-menu-item active" onclick="navigateTo('admin-contacts')"><i class="fas fa-envelope"></i> پیام‌ها</div>
        <div class="admin-menu-item danger" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> خروج</div>
      </div>
      <div class="admin-content">
        <h2>پیام‌های تماس</h2>
        <div id="adminContactsList">${_('loading')}</div>
      </div>
    </div>
  `;

  loadAdminContacts();
}

async function loadAdminContacts() {
  try {
    const contacts = await apiCall('/admin/contacts');
    const container = document.getElementById('adminContactsList');
    
    if (contacts.length === 0) {
      container.innerHTML = `<div class="empty-state"><i class="fas fa-envelope-open"></i><p>هیچ پیامی وجود ندارد</p></div>`;
      return;
    }

    container.innerHTML = contacts.map(contact => `
      <div class="admin-card" style="${contact.isRead ? 'opacity:0.7;' : 'border-right:3px solid var(--secondary);'}">
        <div style="display:flex;justify-content:space-between;align-items:start;">
          <div>
            <h4>${escapeHtml(contact.name)}</h4>
            <p style="font-size:var(--font-sm);color:var(--text-light);" dir="ltr">${escapeHtml(contact.phone)}</p>
            <p style="margin-top:8px;">${escapeHtml(contact.message || '---')}</p>
            <small style="color:var(--text-light);">${formatDate(contact.createdAt)}</small>
          </div>
          ${!contact.isRead ? `
            <button class="btn btn-sm btn-outline" onclick="markContactRead('${contact._id}')">
              خوانده شد
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function markContactRead(contactId) {
  try {
    await apiCall(`/admin/contacts/${contactId}/read`, { method: 'PUT' });
    loadAdminContacts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ============================================
// App Initialization
// ============================================
function initApp() {
  loadAuth();
  applySettings();
  
  // Handle hash-based routing
  function handleHashChange() {
    const hash = window.location.hash.slice(1) || 'home';
    const parts = hash.split('/');
    const page = parts[0];
    const params = {};
    
    if (parts[1]) {
      if (page === 'job' || page === 'job-detail') params.id = parts[1];
      if (page === 'worker' || page === 'worker-detail') params.id = parts[1];
    }
    
    // Map short URLs
    const pageMap = {
      'job': 'job-detail',
      'worker': 'worker-detail',
      'admin': 'admin-dashboard',
    };
    
    const mappedPage = pageMap[page] || page;
    renderPage(mappedPage, params);
  }

  window.addEventListener('hashchange', handleHashChange);
  
  // Initial render
  if (window.location.hash) {
    handleHashChange();
  } else {
    navigateTo('home');
  }

  // Hide loader after init
  setTimeout(hideLoader, 800);
}

// ==================== Global Error Handler ====================
window.addEventListener('unhandledrejection', function(event) {
  console.error('Unhandled promise rejection:', event.reason);
  showToast('خطای غیرمنتظره - لطفاً دوباره تلاش کنید', 'error');
  hideLoader();
});

// ==================== Service Worker Registration (PWA) ====================
if ('serviceWorker' in navigator) {
  // می‌تونی بعداً فایل sw.js رو اضافه کنی
  // navigator.serviceWorker.register('/sw.js');
}

// ==================== Start App ====================
document.addEventListener('DOMContentLoaded', initApp);