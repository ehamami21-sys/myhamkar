// ============================================
// Pages - Login & Register
// ============================================
function renderLoginPage(app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <h1>🤝 ${_('siteName')}</h1>
          <p>${_('siteDesc')}</p>
        </div>
        <h2 style="margin-bottom:24px;text-align:center;">${_('login')}</h2>
        <form id="loginForm" onsubmit="handleLogin(event)">
          <div class="form-group">
            <label class="form-label">${_('phone')} *</label>
            <input type="tel" class="form-input" name="phone" placeholder="۰۷۷۱۲۳۴۵۶۷" required dir="ltr">
          </div>
          <div class="form-group">
            <label class="form-label">${_('password')} *</label>
            <input type="password" class="form-input" name="password" placeholder="••••" required>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg mt-3">
            ${_('login')}
          </button>
        </form>
        <div class="auth-link">
          ${_('noAccount')} <a href="#" onclick="navigateTo('register');return false;">${_('registerLink')}</a>
        </div>
        <div class="text-center mt-2">
          <a href="#" onclick="navigateTo('home');return false;" style="color:var(--text-light);font-size:var(--font-sm);">${_('back')} ${_('home')}</a>
        </div>
      </div>
    </div>
  `;
}

async function handleLogin(event) {
  event.preventDefault();
  const form = event.target;
  const phone = form.phone.value.trim();
  const password = form.password.value;

  if (!phone || !password) {
    showToast(_('required'), 'error');
    return;
  }

  try {
    showLoader();
    const data = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password })
    });

    saveAuth(data.token, data.user);
    showToast(_('loginSuccess'), 'success');
    navigateTo('home');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}

function renderRegisterPage(app) {
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <h1>🤝 ${_('siteName')}</h1>
          <p>${_('siteDesc')}</p>
        </div>
        <h2 style="margin-bottom:24px;text-align:center;">${_('register')}</h2>
        <form id="registerForm" onsubmit="handleRegister(event)">
          <div class="form-group">
            <label class="form-label">${_('name')} *</label>
            <input type="text" class="form-input" name="name" placeholder="${_('name')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">${_('phone')} *</label>
            <input type="tel" class="form-input" name="phone" placeholder="۰۷۷۱۲۳۴۵۶۷" required dir="ltr">
          </div>
          <div class="form-group">
            <label class="form-label">${_('city')} *</label>
            <select class="form-select" name="city" required>
              <option value="">${_('city')}</option>
              ${renderCityOptions()}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${_('role')} *</label>
            <select class="form-select" name="role" required>
              <option value="worker">${_('worker')}</option>
              <option value="employer">${_('employer')}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${_('password')} *</label>
            <input type="password" class="form-input" name="password" placeholder="حداقل ۴ کاراکتر" required minlength="4">
          </div>
          <div class="form-group" id="companyField" style="display:none;">
            <label class="form-label">${_('company')}</label>
            <input type="text" class="form-input" name="company" placeholder="${_('company')}">
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg mt-3">
            ${_('register')}
          </button>
        </form>
        <div class="auth-link">
          ${_('haveAccount')} <a href="#" onclick="navigateTo('login');return false;">${_('loginLink')}</a>
        </div>
      </div>
    </div>
  `;

  // Show/hide company field based on role selection
  document.querySelector('[name="role"]').addEventListener('change', function() {
    document.getElementById('companyField').style.display = this.value === 'employer' ? 'block' : 'none';
  });
}

async function handleRegister(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const city = form.city.value;
  const role = form.role.value;
  const password = form.password.value;
  const company = form.company?.value?.trim() || '';

  if (!name || !phone || !city || !password) {
    showToast(_('required'), 'error');
    return;
  }

  try {
    showLoader();
    const data = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, phone, city, role, password, company })
    });

    saveAuth(data.token, data.user);
    showToast(_('registerSuccess'), 'success');
    navigateTo('home');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}

function renderCityOptions() {
  const cities = [
    'کابل', 'هرات', 'مزار شریف', 'قندهار', 'جلال‌آباد', 'کندز',
    'بامیان', 'غزنی', 'خوست', 'فراه', 'نیمروز', 'بادغیس',
    'پکتیا', 'پکتیکا', 'لوگر', 'وردک', 'پروان', 'کاپیسا',
    'پنجشیر', 'تخار', 'بدخشان', 'بغلان', 'سمنگان', 'سرپل',
    'جوزجان', 'فاریاب', 'هلمند', 'زابل', 'ارزگان', 'دایکندی',
    'غور', 'نورستان', 'کنر', 'لغمان'
  ];
  return cities.map(c => `<option value="${c}">${c}</option>`).join('');
}