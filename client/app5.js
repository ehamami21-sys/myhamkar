// ============================================
// Pages - Workers
// ============================================
async function renderWorkersPage(app, params = {}) {
  const searchQuery = params.search || '';
  const cityFilter = params.city || '';

  app.innerHTML = `
    ${renderHeader(_('workers'), true)}
    <div class="container">
      <div class="search-bar mb-3" style="margin-top:16px;">
        <input type="text" class="search-input" id="workersSearch" placeholder="${_('searchPlaceholder')}" value="${searchQuery}">
        <button class="search-btn" onclick="searchWorkers()">
          <i class="fas fa-search"></i>
        </button>
      </div>

      <div class="workers-grid" id="workersList">
        ${skeletonCards(6)}
      </div>
      
      <div class="pagination" id="workersPagination"></div>
    </div>
  `;

  loadWorkers(searchQuery, cityFilter, 1);
}

async function loadWorkers(search = '', city = '', page = 1) {
  try {
    let query = `/workers?page=${page}&limit=12`;
    if (search) query += `&search=${encodeURIComponent(search)}`;
    if (city) query += `&city=${encodeURIComponent(city)}`;

    const data = await apiCall(query);
    document.getElementById('workersList').innerHTML = data.workers.length > 0
      ? data.workers.map(worker => renderWorkerCard(worker)).join('')
      : `<div class="empty-state"><i class="fas fa-users"></i><h3>${_('noResults')}</h3></div>`;

    renderPagination('workersPagination', data.page, data.totalPages, (p) => loadWorkers(search, city, p));
  } catch (err) {
    document.getElementById('workersList').innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
  }
}

function searchWorkers() {
  const search = document.getElementById('workersSearch').value.trim();
  loadWorkers(search, '', 1);
}

// ============================================
// Pages - Worker Detail
// ============================================
async function renderWorkerDetailPage(app, workerId) {
  app.innerHTML = `
    ${renderHeader(_('workers'), true)}
    <div class="container" id="workerDetailContainer">
      <div class="skeleton skeleton-card" style="height:250px;"></div>
    </div>
  `;

  try {
    const worker = await apiCall(`/workers/${workerId}`);
    const container = document.getElementById('workerDetailContainer');
    
    container.innerHTML = `
      <div class="job-detail">
        <div style="text-align:center;margin-bottom:24px;">
          <div class="worker-avatar" style="width:80px;height:80px;font-size:36px;margin:0 auto;">
            ${getInitials(worker.name)}
          </div>
          <h2 style="margin-top:12px;">${escapeHtml(worker.name)}</h2>
          <p style="color:var(--text-light);">
            <i class="fas fa-map-marker-alt"></i> ${escapeHtml(worker.city)}
          </p>
        </div>

        ${worker.skills?.length ? `
          <div class="job-detail-skills" style="justify-content:center;">
            ${worker.skills.map(skill => `<span class="tag tag-secondary">${escapeHtml(skill)}</span>`).join('')}
          </div>
        ` : ''}

        ${worker.experience ? `
          <div style="margin:16px 0;">
            <h4>📋 ${_('experience')}</h4>
            <p style="white-space:pre-line;">${escapeHtml(worker.experience)}</p>
          </div>
        ` : ''}

        ${worker.about ? `
          <div style="margin:16px 0;">
            <h4>📝 ${_('aboutMe')}</h4>
            <p style="white-space:pre-line;">${escapeHtml(worker.about)}</p>
          </div>
        ` : ''}

        <div class="contact-box" style="margin-top:24px;">
          <p style="margin-bottom:8px;">📞 ${_('callNow')}:</p>
          <a href="tel:${worker.phone}" class="phone-number">${escapeHtml(worker.phone)}</a>
          ${worker.whatsapp ? `
            <br>
            <a href="https://wa.me/${worker.whatsapp.replace(/^0/, '93')}" class="whatsapp-link" target="_blank">
              <i class="fab fa-whatsapp"></i>
              ${_('whatsappChat')}
            </a>
          ` : ''}
        </div>
      </div>
    `;
  } catch (err) {
    document.getElementById('workerDetailContainer').innerHTML = `
      <div class="empty-state"><p>${err.message}</p></div>
    `;
  }
}