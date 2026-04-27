// ============================================
// Pages - Home
// ============================================
async function renderHomePage(app) {
  app.innerHTML = `
    ${renderHeader(_('siteName'), false)}
    
    <div class="hero-section">
      <h1 class="hero-title">${_('heroTitle')}</h1>
      <p class="hero-subtitle">${_('heroSubtitle')}</p>
      <div class="hero-search">
        <div class="search-bar">
          <input type="text" class="search-input" id="homeSearch" placeholder="${_('searchPlaceholder')}" value="${state.searchQuery}">
          <button class="search-btn" onclick="doSearch()">
            <i class="fas fa-search"></i>
            ${_('search')}
          </button>
        </div>
      </div>
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-number" id="statJobs">۰</div>
          <div class="stat-label">آگهی فعال</div>
        </div>
        <div class="stat-item">
          <div class="stat-number" id="statWorkers">۰</div>
          <div class="stat-label">کارگر</div>
        </div>
        <div class="stat-item">
          <div class="stat-number" id="statCities">۰</div>
          <div class="stat-label">شهر</div>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="tab-switcher">
        <button class="tab-btn active" onclick="switchHomeTab('jobs')">${_('latestJobs')}</button>
        <button class="tab-btn" onclick="switchHomeTab('workers')">${_('topWorkers')}</button>
      </div>
      
      <div id="home-jobs-section">
        <div class="jobs-grid" id="homeJobsList">
          ${skeletonCards(4)}
        </div>
        <div class="text-center mt-3">
          <button class="btn btn-outline" onclick="navigateTo('jobs')">
            ${_('viewAll')} <i class="fas fa-arrow-left"></i>
          </button>
        </div>
      </div>
      
      <div id="home-workers-section" style="display:none;">
        <div class="workers-grid" id="homeWorkersList">
          ${skeletonCards(4)}
        </div>
        <div class="text-center mt-3">
          <button class="btn btn-outline" onclick="navigateTo('workers')">
            ${_('viewAll')} <i class="fas fa-arrow-left"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  loadHomeJobs();
  loadStats();
}

function switchHomeTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  
  document.getElementById('home-jobs-section').style.display = tab === 'jobs' ? 'block' : 'none';
  document.getElementById('home-workers-section').style.display = tab === 'workers' ? 'block' : 'none';
  
  if (tab === 'workers') loadHomeWorkers();
}

async function loadHomeJobs() {
  try {
    const data = await apiCall('/jobs?limit=4');
    const container = document.getElementById('homeJobsList');
    container.innerHTML = data.jobs.map(job => renderJobCard(job)).join('');
  } catch (err) {
    document.getElementById('homeJobsList').innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

async function loadHomeWorkers() {
  try {
    const data = await apiCall('/workers?limit=4');
    const container = document.getElementById('homeWorkersList');
    container.innerHTML = data.workers.map(worker => renderWorkerCard(worker)).join('');
  } catch (err) {
    document.getElementById('homeWorkersList').innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

async function loadStats() {
  try {
    const jobsData = await apiCall('/jobs?limit=1');
    const workersData = await apiCall('/workers?limit=1');
    document.getElementById('statJobs').textContent = jobsData.total || '۰';
    document.getElementById('statWorkers').textContent = workersData.total || '۰';
    document.getElementById('statCities').textContent = '۳۴';
  } catch (err) {
    // silent fail for stats
  }
}

function doSearch() {
  const query = document.getElementById('homeSearch').value.trim();
  state.searchQuery = query;
  navigateTo('jobs', { search: query });
}

// ==================== Job Card Component ====================
function renderJobCard(job) {
  const expireSoon = new Date(job.expireDate) - new Date() < 3 * 24 * 60 * 60 * 1000;
  
  return `
    <div class="job-card" onclick="navigateTo('job-detail', {id: '${job._id}'})">
      ${expireSoon ? '<span class="job-expire">⏰</span>' : ''}
      <div class="job-card-header">
        <h3 class="job-title">${escapeHtml(job.title)}</h3>
        <span class="job-salary">${escapeHtml(job.salary) || _('negotiable')}</span>
      </div>
      <div class="job-meta">
        <span><i class="fas fa-map-marker-alt"></i> ${escapeHtml(job.city)}</span>
        <span><i class="fas fa-building"></i> ${escapeHtml(job.employer?.company || job.employer?.name || '---')}</span>
        <span><i class="fas fa-clock"></i> ${formatDate(job.createdAt)}</span>
      </div>
      <div class="job-tags">
        ${job.skills?.slice(0, 3).map(skill => `<span class="tag tag-primary">${escapeHtml(skill)}</span>`).join('') || ''}
      </div>
    </div>
  `;
}

// ==================== Worker Card Component ====================
function renderWorkerCard(worker) {
  return `
    <div class="worker-card" onclick="navigateTo('worker-detail', {id: '${worker._id}'})">
      <div class="worker-avatar">${getInitials(worker.name)}</div>
      <div class="worker-info">
        <div class="worker-name">${escapeHtml(worker.name)}</div>
        <div style="font-size:var(--font-sm);color:var(--text-light);">
          <i class="fas fa-map-marker-alt"></i> ${escapeHtml(worker.city)}
        </div>
        <div class="worker-skills">
          ${worker.skills?.slice(0, 3).map(skill => `<span class="tag tag-secondary">${escapeHtml(skill)}</span>`).join('') || ''}
        </div>
      </div>
      <i class="fas fa-chevron-left" style="color:var(--gray-400);"></i>
    </div>
  `;
}

// ==================== Skeleton Components ====================
function skeletonCards(count) {
  let html = '';
  for (let i = 0; i < count; i++) {
    html += `
      <div class="card">
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text" style="width:40%;"></div>
        <div style="display:flex;gap:8px;margin-top:12px;">
          <div class="skeleton" style="width:60px;height:24px;border-radius:12px;"></div>
          <div class="skeleton" style="width:60px;height:24px;border-radius:12px;"></div>
        </div>
      </div>
    `;
  }
  return html;
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}