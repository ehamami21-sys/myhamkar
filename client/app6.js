// ============================================
// Pages - Dashboard
// ============================================
function renderDashboardPage(app) {
  if (!state.isLoggedIn) {
    navigateTo('login');
    return;
  }

  app.innerHTML = `
    ${renderHeader(_('profile'), false)}
    
    <div class="dashboard-header">
      <div class="dashboard-user-info">
        <div class="dashboard-avatar">${getInitials(state.user.name)}</div>
        <div>
          <h3>${escapeHtml(state.user.name)}</h3>
          <p style="opacity:0.8;font-size:var(--font-sm);">
            ${state.user.role === 'worker' ? _('worker') : _('employer')}
          </p>
        </div>
      </div>
    </div>

    <div class="dashboard-menu">
      ${state.user.role === 'employer' ? `
        <button class="menu-item" onclick="navigateTo('post-job')">
          <i class="fas fa-plus-circle"></i>
          ${_('postJob')}
        </button>
      ` : ''}
      
      <button class="menu-item" onclick="navigateTo('edit-profile')">
        <i class="fas fa-user-edit"></i>
        ${_('editProfile')}
      </button>
      
      ${state.user.role === 'employer' ? `
        <button class="menu-item" onclick="loadMyJobs()">
          <i class="fas fa-list"></i>
          ${_('myJobs')}
        </button>
      ` : ''}
      
      <button class="menu-item" onclick="navigateTo('contact')">
        <i class="fas fa-envelope"></i>
        ${_('contactUs')}
      </button>
      
      <button class="menu-item danger" onclick="handleLogout()">
        <i class="fas fa-sign-out-alt"></i>
        ${_('logout')}
      </button>
    </div>

    ${state.user.role === 'employer' ? `
      <div class="container" id="myJobsSection" style="display:none;">
        <div class="section-title">
          <i class="fas fa-briefcase"></i> ${_('myJobs')}
        </div>
        <div class="my-jobs-list" id="myJobsList"></div>
      </div>
    ` : ''}
  `;
}

async function loadMyJobs() {
  const section = document.getElementById('myJobsSection');
  section.style.display = 'block';
  section.scrollIntoView({ behavior: 'smooth' });

  try {
    const data = await apiCall('/jobs?limit=50');
    // فیلتر آگهی‌های کاربر فعلی
    const myJobs = data.jobs.filter(job => job.employer?._id === state.user?.id);
    
    const container = document.getElementById('myJobsList');
    if (myJobs.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-clipboard-list"></i>
          <p>هیچ آگهی ثبت نکرده‌اید</p>
          <button class="btn btn-primary mt-2" onclick="navigateTo('post-job')">${_('postJob')}</button>
        </div>
      `;
    } else {
      container.innerHTML = myJobs.map(job => `
        <div class="card">
          <div class="card-header">
            <h4>${escapeHtml(job.title)}</h4>
            <span class="tag ${job.isActive ? 'tag-success' : 'tag-danger'}">
              ${job.isActive ? 'فعال' : 'غیرفعال'}
            </span>
          </div>
          <div class="card-body">
            <p style="font-size:var(--font-sm);color:var(--text-light);">
              <i class="fas fa-map-marker-alt"></i> ${escapeHtml(job.city)} |
              <i class="fas fa-clock"></i> ${formatDate(job.createdAt)} |
              <i class="fas fa-eye"></i> ${job.views} ${_('views')}
            </p>
          </div>
          <div class="card-footer">
            <button class="btn btn-sm btn-danger" onclick="deleteMyJob('${job._id}')">
              <i class="fas fa-trash"></i> ${_('delete')}
            </button>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteMyJob(jobId) {
  if (!confirm(_('confirmDelete'))) return;

  try {
    showLoader();
    await apiCall(`/jobs/${jobId}`, { method: 'DELETE' });
    showToast(_('jobDeleted'), 'success');
    loadMyJobs();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}

function handleLogout() {
  clearAuth();
  showToast('با موفقیت خارج شدید', 'info');
  navigateTo('home');
}

// ============================================
// Pages - Post Job
// ============================================
function renderPostJobPage(app) {
  if (!state.isLoggedIn) {
    navigateTo('login');
    return;
  }

  app.innerHTML = `
    ${renderHeader(_('postJob'), true)}
    <div class="container">
      <div class="post-job-form">
        <form id="postJobForm" onsubmit="handlePostJob(event)">
          <div class="form-group">
            <label class="form-label">${_('jobTitle')} *</label>
            <input type="text" class="form-input" name="title" placeholder="مثال: شاگرد نانوایی" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">${_('city')} *</label>
            <select class="form-select" name="city" required>
              <option value="">${_('city')}</option>
              ${renderCityOptions()}
            </select>
          </div>
          
          <div class="form-group">
            <label class="form-label">${_('jobDescription')}</label>
            <textarea class="form-textarea" name="description" placeholder="توضیحات کامل شغل، شرایط، ساعات کاری..."></textarea>
          </div>
          
          <div class="form-group">
            <label class="form-label">${_('skills')}</label>
            <input type="text" class="form-input" name="skills" placeholder="مهارت‌ها را با کاما جدا کنید. مثال: خیاطی, الگوسازی">
            <span class="form-hint">با کاما (،) جدا کنید</span>
          </div>
          
          <div class="form-group">
            <label class="form-label">${_('salary')}</label>
            <input type="text" class="form-input" name="salary" placeholder="مثال: ماهی ۵۰۰۰ افغانی - توافقی">
          </div>
          
          <div class="form-group">
            <label class="form-label">${_('contactPhone')} *</label>
            <input type="tel" class="form-input" name="contactPhone" placeholder="شماره تماس برای این آگهی" required dir="ltr">
          </div>
          
          <div class="form-group">
            <label class="form-label">${_('expireDate')}</label>
            <input type="date" class="form-input" name="expireDate">
            <span class="form-hint">پیش‌فرض: ۳۰ روز بعد</span>
          </div>
          
          <button type="submit" class="btn btn-primary btn-block btn-lg mt-3">
            <i class="fas fa-paper-plane"></i> ${_('submit')}
          </button>
        </form>
      </div>
    </div>
  `;
}

async function handlePostJob(event) {
  event.preventDefault();
  const form = event.target;

  const title = form.title.value.trim();
  const city = form.city.value;
  const description = form.description.value.trim();
  const skillsStr = form.skills.value.trim();
  const salary = form.salary.value.trim();
  const contactPhone = form.contactPhone.value.trim();
  const expireDate = form.expireDate.value;

  if (!title || !city || !contactPhone) {
    showToast(_('required'), 'error');
    return;
  }

  const skills = skillsStr ? skillsStr.split(/[,،]/).map(s => s.trim()).filter(s => s) : [];

  try {
    showLoader();
    const body = { title, city, description, skills, salary, contactPhone };
    if (expireDate) body.expireDate = expireDate;

    await apiCall('/jobs', { method: 'POST', body: JSON.stringify(body) });
    showToast(_('jobPosted'), 'success');
    navigateTo('dashboard');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}

// ============================================
// Pages - Edit Profile
// ============================================
async function renderEditProfilePage(app) {
  if (!state.isLoggedIn) {
    navigateTo('login');
    return;
  }

  app.innerHTML = `
    ${renderHeader(_('editProfile'), true)}
    <div class="container">
      <div class="post-job-form" id="editProfileFormContainer">
        <div class="skeleton skeleton-card" style="height:300px;"></div>
      </div>
    </div>
  `;

  try {
    const user = await apiCall('/auth/me');
    state.user = user;
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));

    const container = document.getElementById('editProfileFormContainer');
    container.innerHTML = `
      <form id="editProfileForm" onsubmit="handleEditProfile(event)">
        <div class="form-group">
          <label class="form-label">${_('name')} *</label>
          <input type="text" class="form-input" name="name" value="${escapeHtml(user.name)}" required>
        </div>
        
        <div class="form-group">
          <label class="form-label">${_('city')} *</label>
          <select class="form-select" name="city" required>
            ${renderCityOptions().replace(`value="${user.city}"`, `value="${user.city}" selected`)}
          </select>
        </div>
        
        <div class="form-group">
          <label class="form-label">${_('whatsapp')}</label>
          <input type="tel" class="form-input" name="whatsapp" value="${escapeHtml(user.whatsapp || '')}" dir="ltr">
        </div>
        
        ${user.role === 'worker' ? `
          <div class="form-group">
            <label class="form-label">${_('skills')}</label>
            <input type="text" class="form-input" name="skills" value="${(user.skills || []).join('، ')}" placeholder="با کاما جدا کنید">
          </div>
          <div class="form-group">
            <label class="form-label">${_('experience')}</label>
            <textarea class="form-textarea" name="experience" placeholder="${_('experience')}">${escapeHtml(user.experience || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">${_('aboutMe')}</label>
            <textarea class="form-textarea" name="about" placeholder="${_('aboutMe')}">${escapeHtml(user.about || '')}</textarea>
          </div>
        ` : `
          <div class="form-group">
            <label class="form-label">${_('company')}</label>
            <input type="text" class="form-input" name="company" value="${escapeHtml(user.company || '')}">
          </div>
        `}
        
        <button type="submit" class="btn btn-primary btn-block btn-lg mt-3">
          <i class="fas fa-save"></i> ${_('save')}
        </button>
      </form>
    `;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleEditProfile(event) {
  event.preventDefault();
  const form = event.target;

  const updates = {
    name: form.name.value.trim(),
    city: form.city.value,
    whatsapp: form.whatsapp?.value?.trim() || '',
  };

  if (state.user.role === 'worker') {
    const skillsStr = form.skills?.value?.trim() || '';
    updates.skills = skillsStr ? skillsStr.split(/[,،]/).map(s => s.trim()).filter(s => s) : [];
    updates.experience = form.experience?.value?.trim() || '';
    updates.about = form.about?.value?.trim() || '';
  } else {
    updates.company = form.company?.value?.trim() || '';
  }

  try {
    showLoader();
    const data = await apiCall('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    state.user = data.user;
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(data.user));
    showToast(_('profileUpdated'), 'success');
    navigateTo('dashboard');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}

// ============================================
// Pages - Contact
// ============================================
function renderContactPage(app) {
  app.innerHTML = `
    ${renderHeader(_('contactUs'), true)}
    <div class="container">
      <div class="post-job-form">
        <form id="contactForm" onsubmit="handleContact(event)">
          <div class="form-group">
            <label class="form-label">${_('name')} *</label>
            <input type="text" class="form-input" name="name" required>
          </div>
          <div class="form-group">
            <label class="form-label">${_('phone')} *</label>
            <input type="tel" class="form-input" name="phone" required dir="ltr">
          </div>
          <div class="form-group">
            <label class="form-label">پیام</label>
            <textarea class="form-textarea" name="message" placeholder="پیام خود را بنویسید..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg">
            <i class="fas fa-paper-plane"></i> ارسال پیام
          </button>
        </form>
      </div>
      
      <div class="contact-info mt-4">
        <div class="contact-info-item">
          <i class="fas fa-phone"></i>
          <span>شماره تماس پشتیبانی به زودی</span>
        </div>
        <div class="contact-info-item">
          <i class="fas fa-envelope"></i>
          <span>ایمیل پشتیبانی به زودی</span>
        </div>
      </div>
    </div>
  `;
}

async function handleContact(event) {
  event.preventDefault();
  const form = event.target;

  try {
    showLoader();
    await apiCall('/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: form.name.value.trim(),
        phone: form.phone.value.trim(),
        message: form.message.value.trim()
      })
    });
    showToast('پیام شما با موفقیت ارسال شد', 'success');
    form.reset();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    hideLoader();
  }
}