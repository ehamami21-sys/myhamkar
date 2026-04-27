// ============================================
// Pages - Jobs List
// ============================================
async function renderJobsPage(app, params = {}) {
  const searchQuery = params.search || state.searchQuery || '';
  const cityFilter = params.city || '';

  app.innerHTML = `
    ${renderHeader(_('jobs'), true)}
    <div class="container">
      <div class="search-bar mb-3" style="margin-top:16px;">
        <input type="text" class="search-input" id="jobsSearch" placeholder="${_('searchPlaceholder')}" value="${searchQuery}">
        <button class="search-btn" onclick="searchJobs()">
          <i class="fas fa-search"></i>
        </button>
      </div>
      
      <div class="filters-bar" id="cityFilters">
        <span class="filter-chip ${!cityFilter ? 'active' : ''}" onclick="filterJobsByCity('')">${_('allCities')}</span>
      </div>

      <div class="jobs-grid" id="jobsList">
        ${skeletonCards(6)}
      </div>
      
      <div class="pagination" id="jobsPagination"></div>
    </div>
  `;

  loadCityFilters();
  loadJobs(searchQuery, cityFilter, 1);
}

function loadCityFilters() {
  const cities = ['کابل', 'هرات', 'مزار شریف', 'قندهار', 'جلال‌آباد', 'کندز', 'بامیان'];
  const container = document.getElementById('cityFilters');
  cities.forEach(city => {
    const chip = document.createElement('span');
    chip.className = 'filter-chip';
    chip.textContent = city;
    chip.onclick = () => filterJobsByCity(city);
    container.appendChild(chip);
  });
}

let currentJobPage = 1;

async function loadJobs(search = '', city = '', page = 1) {
  currentJobPage = page;
  try {
    let query = `/jobs?page=${page}&limit=12`;
    if (search) query += `&search=${encodeURIComponent(search)}`;
    if (city) query += `&city=${encodeURIComponent(city)}`;

    const data = await apiCall(query);
    document.getElementById('jobsList').innerHTML = data.jobs.length > 0 
      ? data.jobs.map(job => renderJobCard(job)).join('')
      : `<div class="empty-state"><i class="fas fa-search"></i><h3>${_('noResults')}</h3></div>`;

    renderPagination('jobsPagination', data.page, data.totalPages, (p) => loadJobs(search, city, p));
  } catch (err) {
    document.getElementById('jobsList').innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

function searchJobs() {
  const search = document.getElementById('jobsSearch').value.trim();
  const activeCity = document.querySelector('#cityFilters .filter-chip.active');
  const city = activeCity ? activeCity.textContent : '';
  if (activeCity && activeCity.textContent === _('allCities')) {
    loadJobs(search, '', 1);
  } else {
    loadJobs(search, city, 1);
  }
}

function filterJobsByCity(city) {
  document.querySelectorAll('#cityFilters .filter-chip').forEach(chip => {
    chip.classList.remove('active');
  });
  event.target.classList.add('active');
  
  const search = document.getElementById('jobsSearch')?.value?.trim() || '';
  loadJobs(search, city, 1);
}

// ==================== Pagination ====================
function renderPagination(containerId, currentPage, totalPages, onPageChange) {
  const container = document.getElementById(containerId);
  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = '';
  html += `<button class="page-btn" onclick="void(0)" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">«</button>`;
  
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    } else if (i === currentPage - 3 || i === currentPage + 3) {
      html += `<span class="page-btn" style="border:none;">...</span>`;
    }
  }
  
  html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">»</button>`;
  
  container.innerHTML = html;
  
  container.querySelectorAll('.page-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const page = parseInt(this.dataset.page);
      if (page && page !== currentPage) {
        onPageChange(page);
      }
    });
  });
}

// ============================================
// Pages - Job Detail
// ============================================
async function renderJobDetailPage(app, jobId) {
  app.innerHTML = `
    ${renderHeader(_('jobs'), true)}
    <div class="container" id="jobDetailContainer">
      <div class="skeleton skeleton-card" style="height:300px;"></div>
    </div>
  `;

  try {
    const job = await apiCall(`/jobs/${jobId}`);
    const container = document.getElementById('jobDetailContainer');
    
    container.innerHTML = `
      <div class="job-detail">
        <div class="job-detail-header">
          <h1 class="job-detail-title">${escapeHtml(job.title)}</h1>
          <div class="job-detail-company">
            ${escapeHtml(job.employer?.company || job.employer?.name || '')}
          </div>
        </div>

        <div class="job-detail-meta">
          <div class="job-detail-meta-item">
            <i class="fas fa-map-marker-alt"></i>
            <span>${escapeHtml(job.city)}</span>
          </div>
          <div class="job-detail-meta-item">
            <i class="fas fa-money-bill-wave"></i>
            <span>${escapeHtml(job.salary) || _('negotiable')}</span>
          </div>
          <div class="job-detail-meta-item">
            <i class="fas fa-clock"></i>
            <span>${formatDate(job.createdAt)}</span>
          </div>
          <div class="job-detail-meta-item">
            <i class="fas fa-calendar-times"></i>
            <span>${new Date(job.expireDate).toLocaleDateString('fa-IR')}</span>
          </div>
          <div class="job-detail-meta-item">
            <i class="fas fa-eye"></i>
            <span>${job.views} ${_('views')}</span>
          </div>
        </div>

        ${job.skills?.length ? `
          <div class="job-detail-skills">
            ${job.skills.map(skill => `<span class="tag tag-primary">${escapeHtml(skill)}</span>`).join('')}
          </div>
        ` : ''}

        <div class="job-detail-description">
          ${escapeHtml(job.description) || '---'}
        </div>

        <div class="contact-box">
          <p style="margin-bottom:8px;">📞 ${_('callNow')}:</p>
          <a href="tel:${job.contactPhone}" class="phone-number">${escapeHtml(job.contactPhone)}</a>
          <br>
          <a href="https://wa.me/${job.contactPhone.replace(/^0/, '93')}" class="whatsapp-link" target="_blank">
            <i class="fab fa-whatsapp"></i>
            ${_('whatsappChat')}
          </a>
        </div>
      </div>
    `;
  } catch (err) {
    document.getElementById('jobDetailContainer').innerHTML = `
      <div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>${err.message}</p></div>
    `;
  }
}