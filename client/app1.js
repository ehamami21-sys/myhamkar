// ============================================
// همکار - منطق فرانت‌اند
// Hamkar Frontend Application
// ============================================

// ==================== Configuration ====================
const CONFIG = {
  API_URL: window.location.origin + '/api',
  DEFAULT_LANG: 'fa',
  USER_KEY: 'hamkar_user',
  TOKEN_KEY: 'hamkar_token',
};

// ==================== State Management ====================
const state = {
  currentPage: 'home',
  currentLang: localStorage.getItem('hamkar_lang') || CONFIG.DEFAULT_LANG,
  user: null,
  token: localStorage.getItem(CONFIG.TOKEN_KEY),
  isLoggedIn: false,
  settings: null,
  searchQuery: '',
  searchCity: '',
};

// ==================== Translations ====================
const translations = {
  fa: {
    home: 'خانه',
    jobs: 'کارها',
    workers: 'کارگران',
    profile: 'پروفایل',
    login: 'ورود',
    register: 'ثبت‌نام',
    logout: 'خروج',
    search: 'جستجو',
    searchPlaceholder: 'عنوان شغل، مهارت یا شهر...',
    allCities: 'همه شهرها',
    postJob: 'ثبت آگهی',
    myJobs: 'آگهی‌های من',
    editProfile: 'ویرایش پروفایل',
    contactUs: 'تماس با ما',
    about: 'درباره ما',
    admin: 'مدیریت',
    name: 'نام',
    phone: 'شماره تماس',
    whatsapp: 'واتساپ',
    city: 'شهر',
    password: 'رمز عبور',
    role: 'نقش',
    worker: 'کارگر',
    employer: 'کارفرما',
    skills: 'مهارت‌ها',
    experience: 'سابقه کار',
    aboutMe: 'درباره من',
    company: 'نام شرکت/مغازه',
    jobTitle: 'عنوان شغل',
    jobDescription: 'توضیحات',
    salary: 'حقوق/دستمزد',
    expireDate: 'تاریخ انقضا',
    contactPhone: 'شماره تماس برای آگهی',
    submit: 'ثبت',
    cancel: 'انصراف',
    delete: 'حذف',
    edit: 'ویرایش',
    save: 'ذخیره',
    confirm: 'تأیید',
    back: 'بازگشت',
    noResults: 'نتیجه‌ای یافت نشد',
    loading: 'در حال بارگذاری...',
    error: 'خطایی رخ داد',
    success: 'با موفقیت انجام شد',
    required: 'این فیلد الزامی است',
    loginSuccess: 'با موفقیت وارد شدید',
    registerSuccess: 'ثبت‌نام با موفقیت انجام شد',
    jobPosted: 'آگهی با موفقیت ثبت شد',
    jobDeleted: 'آگهی با موفقیت حذف شد',
    profileUpdated: 'پروفایل با موفقیت ویرایش شد',
    settingsSaved: 'تنظیمات با موفقیت ذخیره شد',
    confirmDelete: 'آیا از حذف مطمئن هستید؟',
    views: 'بازدید',
    today: 'امروز',
    yesterday: 'دیروز',
    daysAgo: 'روز پیش',
    negotiable: 'توافقی',
    callNow: 'تماس',
    whatsappChat: 'واتساپ',
    noAccount: 'حساب کاربری ندارید؟',
    haveAccount: 'قبلاً ثبت‌نام کرده‌اید؟',
    registerLink: 'ثبت‌نام کنید',
    loginLink: 'وارد شوید',
    totalUsers: 'کل کاربران',
    totalJobs: 'کل آگهی‌ها',
    activeJobs: 'آگهی‌های فعال',
    totalContacts: 'پیام‌ها',
    siteName: 'همکار',
    siteDesc: 'پلتفرم کاریابی افغانستان',
    findWork: 'کار پیدا کن',
    findWorker: 'کارگر پیدا کن',
    heroTitle: 'پیدا کردن کار و کارگر، آسان و سریع',
    heroSubtitle: 'هزاران آگهی شغلی و کارگر آماده به کار در سراسر افغانستان',
    latestJobs: 'آخرین آگهی‌های شغلی',
    topWorkers: 'کارگران آماده به کار',
    viewAll: 'مشاهده همه',
    footer: 'تمامی حقوق محفوظ است - همکار',
  },
  ps: {
    home: 'کور',
    jobs: 'کارونه',
    workers: 'کارګران',
    profile: 'پروفایل',
    login: 'ننوتل',
    register: 'نوم لیکنه',
    logout: 'وتل',
    search: 'لټون',
    searchPlaceholder: 'د کار عنوان، مهارت یا ښار...',
    allCities: 'ټول ښارونه',
    postJob: 'اګهی خپور کړئ',
    myJobs: 'زما اګهي',
    editProfile: 'پروفایل سمول',
    contactUs: 'موږ سره اړیکه',
    about: 'زموږ په اړه',
    admin: 'اداره',
    name: 'نوم',
    phone: 'د اړیکې شمېره',
    whatsapp: 'واټساپ',
    city: 'ښار',
    password: 'پټ نوم',
    role: 'رول',
    worker: 'کارګر',
    employer: 'کار فرما',
    skills: 'مهارتونه',
    experience: 'کاري تجربه',
    aboutMe: 'زما په اړه',
    company: 'د شرکت/دوکان نوم',
    jobTitle: 'د کار عنوان',
    jobDescription: 'تفصیل',
    salary: 'معاش/مزد',
    expireDate: 'د ختمیدو نیټه',
    contactPhone: 'د اګهي لپاره د اړیکې شمېره',
    submit: 'ثبت',
    cancel: 'لغوه',
    delete: 'ړنګول',
    edit: 'سمول',
    save: 'خوندي کول',
    confirm: 'تایید',
    back: 'بیرته',
    noResults: 'هیڅ نتیجه ونه موندل شوه',
    loading: 'په بارولو کې...',
    error: 'تېروتنه وشوه',
    success: 'په بریالیتوب سره ترسره شو',
    required: 'دا ساحه اړینه ده',
    loginSuccess: 'په بریالیتوب سره ننوتل',
    registerSuccess: 'نوم لیکنه په بریالیتوب سره ترسره شوه',
    jobPosted: 'اګهي په بریالیتوب سره خپره شوه',
    jobDeleted: 'اګهي په بریالیتوب سره ړنګه شوه',
    profileUpdated: 'پروفایل په بریالیتوب سره سم شو',
    settingsSaved: 'تنظیمات په بریالیتوب سره خوندي شول',
    confirmDelete: 'ایا تاسو د ړنګولو ډاډه یاست؟',
    views: 'لیدنه',
    today: 'نن',
    yesterday: 'پرون',
    daysAgo: 'ورځې مخکې',
    negotiable: 'د خبرو وړ',
    callNow: 'اړیکه',
    whatsappChat: 'واټساپ',
    noAccount: 'حساب نه لرئ؟',
    haveAccount: 'مخکې مو نوم لیکنه کړې؟',
    registerLink: 'نوم لیکنه وکړئ',
    loginLink: 'ننوځئ',
    totalUsers: 'ټول کاروونکي',
    totalJobs: 'ټولې اګهي',
    activeJobs: 'فعالې اګهي',
    totalContacts: 'پیغامونه',
    siteName: 'همکار',
    siteDesc: 'د افغانستان د کار موندنې پلټفارم',
    findWork: 'کار پیدا کړه',
    findWorker: 'کارګر پیدا کړه',
    heroTitle: 'د کار او کارګر موندنه، اسانه او چټکه',
    heroSubtitle: 'په ټول افغانستان کې زرګونه کاري اګهي او کارګران',
    latestJobs: 'وروستي کاري اګهي',
    topWorkers: 'چارته تیار کارګران',
    viewAll: 'ټول وګورئ',
    footer: 'ټول حقونه خوندي دي - همکار',
  }
};

// ==================== Utility Functions ====================
function _(key) {
  const lang = state.currentLang;
  return (translations[lang] && translations[lang][key]) || translations.fa[key] || key;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showLoader() {
  document.getElementById('loader').classList.remove('hidden');
}

function hideLoader() {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 500);
}

async function apiCall(endpoint, options = {}) {
  const url = CONFIG.API_URL + endpoint;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (state.token) {
    headers['Authorization'] = `Bearer ${state.token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || _('error'));
    }

    return data;
  } catch (err) {
    if (err.message === 'Failed to fetch') {
      throw new Error('خطا در اتصال به سرور. لطفاً از اتصال اینترنت مطمئن شوید.');
    }
    throw err;
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now - date;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return _('today');
  if (diffDays === 1) return _('yesterday');
  if (diffDays < 30) return `${diffDays} ${_('daysAgo')}`;
  
  return date.toLocaleDateString('fa-IR');
}

function getInitials(name) {
  if (!name) return '?';
  return name.charAt(0).toUpperCase();
}

// ==================== Auth Functions ====================
function saveAuth(token, user) {
  state.token = token;
  state.user = user;
  state.isLoggedIn = true;
  localStorage.setItem(CONFIG.TOKEN_KEY, token);
  localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
}

function clearAuth() {
  state.token = null;
  state.user = null;
  state.isLoggedIn = false;
  localStorage.removeItem(CONFIG.TOKEN_KEY);
  localStorage.removeItem(CONFIG.USER_KEY);
}

function loadAuth() {
  const token = localStorage.getItem(CONFIG.TOKEN_KEY);
  const userStr = localStorage.getItem(CONFIG.USER_KEY);
  
  if (token && userStr) {
    state.token = token;
    state.user = JSON.parse(userStr);
    state.isLoggedIn = true;
  }
}

// ==================== Router ====================
function navigateTo(page, params = {}) {
  state.currentPage = page;
  state.pageParams = params;
  
  window.location.hash = page;
  renderPage(page, params);
  
  // اسکرول به بالا
  window.scrollTo(0, 0);
}

function renderPage(page, params = {}) {
  const app = document.getElementById('app');
  const bottomNav = document.getElementById('bottom-nav');
  
  // نمایش/مخفی کردن نوار پایین
  const hideNavPages = ['login', 'register', 'admin-login'];
  const adminPages = ['admin-dashboard', 'admin-users', 'admin-jobs', 'admin-settings', 'admin-contacts'];
  
  if (hideNavPages.includes(page) || adminPages.includes(page)) {
    bottomNav.style.display = 'none';
    document.body.style.paddingBottom = '0';
  } else {
    bottomNav.style.display = 'flex';
    document.body.style.paddingBottom = 'calc(70px + var(--safe-bottom))';
  }
  
  // بروزرسانی ناوبری پایین
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.page === page) {
      item.classList.add('active');
    }
  });
  
  // رندر صفحه
  switch(page) {
    case 'home': renderHomePage(app); break;
    case 'jobs': renderJobsPage(app, params); break;
    case 'job-detail': renderJobDetailPage(app, params.id); break;
    case 'workers': renderWorkersPage(app, params); break;
    case 'worker-detail': renderWorkerDetailPage(app, params.id); break;
    case 'login': renderLoginPage(app); break;
    case 'register': renderRegisterPage(app); break;
    case 'dashboard': renderDashboardPage(app); break;
    case 'post-job': renderPostJobPage(app); break;
    case 'edit-profile': renderEditProfilePage(app); break;
    case 'contact': renderContactPage(app); break;
    case 'admin-login': renderAdminLoginPage(app); break;
    case 'admin-dashboard': renderAdminDashboardPage(app); break;
    case 'admin-users': renderAdminUsersPage(app); break;
    case 'admin-jobs': renderAdminJobsPage(app); break;
    case 'admin-settings': renderAdminSettingsPage(app); break;
    case 'admin-contacts': renderAdminContactsPage(app); break;
    default: renderHomePage(app);
  }
}

// ==================== Header Component ====================
function renderHeader(title, showBack = false, extraActions = '') {
  const backBtn = showBack ? `
    <button class="back-btn" onclick="history.back()">
      <i class="fas fa-arrow-right"></i>
      ${_('back')}
    </button>
  ` : '';

  return `
    <header class="header">
      <div class="header-content">
        ${backBtn}
        <div class="header-logo" onclick="navigateTo('home')">
          <i class="fas fa-handshake"></i>
          <span>${_('siteName')}</span>
        </div>
        <div class="header-actions">
          <div class="lang-switch">
            <button class="lang-btn ${state.currentLang === 'fa' ? 'active' : ''}" onclick="switchLanguage('fa')">فارسی</button>
            <button class="lang-btn ${state.currentLang === 'ps' ? 'active' : ''}" onclick="switchLanguage('ps')">پښتو</button>
          </div>
          ${extraActions}
        </div>
      </div>
    </header>
  `;
}

function switchLanguage(lang) {
  state.currentLang = lang;
  localStorage.setItem('hamkar_lang', lang);
  renderPage(state.currentPage, state.pageParams);
}