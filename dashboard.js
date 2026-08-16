// dashboard.js - Integrated Auth, SPA Navigation, Script Studio & Schedule

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. AUTHENTICATION GUARD & USER PROFILE
  // ==========================================
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));

  // if (!isLoggedIn || !currentUser) {
  //   window.location.href = 'login.html';
  //   return;
  // }

  document.getElementById('welcomeGreeting').textContent = `Welcome back, ${currentUser.fullName} `;
  document.getElementById('sidebarUserName').textContent = currentUser.fullName;
  document.getElementById('sidebarUserNiche').textContent = currentUser.niche;
  document.getElementById('userAvatar').textContent = currentUser.fullName.charAt(0).toUpperCase();

  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
  });

  // ==========================================
  // 2. SPA VIEW SWITCHING
  // ==========================================
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  const views = document.querySelectorAll('.dashboard-view');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = item.getAttribute('data-view');

      // Toggle active link class
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');

      // Toggle visible view section
      views.forEach(view => {
        if (view.id === `view-${targetView}`) {
          view.classList.add('active-view');
          view.classList.remove('hidden-view');
        } else {
          view.classList.remove('active-view');
          view.classList.add('hidden-view');
        }
      });

      // Refresh view-specific rendering
      if (targetView === 'studio') renderStudioList();
      if (targetView === 'schedule') renderScheduleView();
    });
  });

  // ==========================================
  // 3. SCRIPT CREATION MODAL TOGGLES
  // ==========================================
  const modal = document.getElementById('scriptModal');
  const openModalBtn = document.getElementById('openModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const cancelModalBtn = document.getElementById('cancelModalBtn');

  const toggleModal = (show) => {
    if (show) {
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
      document.getElementById('createScriptForm').reset();
    }
  };

  openModalBtn.addEventListener('click', () => toggleModal(true));
  closeModalBtn.addEventListener('click', () => toggleModal(false));
  cancelModalBtn.addEventListener('click', () => toggleModal(false));

  // ==========================================
  // 4. DATA STATE MANAGEMENT
  // ==========================================
  let scripts = JSON.parse(localStorage.getItem('contentDeckScripts')) || [
    {
      id: 1,
      title: '3 Common Trading Mistakes for Beginners',
      platform: 'TikTok',
      status: 'Ready to Film',
      date: '2026-08-15',
      hook: 'Stop blowing your trading accounts! Here are 3 mistakes you are making today.',
      body: '1. Overleveraging position sizes.\n2. Trading without a hard stop loss.\n3. Revenge trading after a loss.',
      cta: 'Follow @EnummanuelFX for daily market breakdowns!'
    }
  ];

  let selectedScriptId = null;

  const saveAndRenderAll = () => {
    localStorage.setItem('contentDeckScripts', JSON.stringify(scripts));
    renderOverviewGrid();
    updateStats();
    renderStudioList();
    renderScheduleView();
  };

  const updateStats = () => {
    document.getElementById('statTotalScripts').textContent = scripts.length;
    document.getElementById('statReadyToFilm').textContent = scripts.filter(s => s.status === 'Ready to Film').length;
    document.getElementById('statPublished').textContent = scripts.filter(s => s.status === 'Published').length;
  };

  // ==========================================
  // 5. VIEW 1: OVERVIEW DASHBOARD RENDER
  // ==========================================
  const renderOverviewGrid = () => {
    const cardsGrid = document.getElementById('scriptCardsGrid');
    cardsGrid.innerHTML = '';

    if (scripts.length === 0) {
      cardsGrid.innerHTML = `
        <div class="empty-state">
          <i class="fa-regular fa-folder-open" style="font-size: 36px; margin-bottom: 10px;"></i>
          <p>No script ideas saved yet. Click "New Script Idea" to create your first one!</p>
        </div>
      `;
      return;
    }

    scripts.forEach(script => {
      const card = document.createElement('div');
      card.className = 'script-card';

      let badgeClass = 'tiktok';
      if (script.platform === 'YouTube Shorts') badgeClass = 'youtube';
      if (script.platform === 'Instagram Reels') badgeClass = 'reels';

      card.innerHTML = `
        <div>
          <div class="card-top">
            <span class="platform-badge ${badgeClass}">${script.platform}</span>
            <span class="status-pill">${script.status}</span>
          </div>
          <h4>${script.title}</h4>
          <p>${script.hook}</p>
        </div>
        <div class="card-bottom">
          <span>Script #${script.id}</span>
          <button class="btn-delete" data-id="${script.id}">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </div>
      `;

      cardsGrid.appendChild(card);
    });

    document.querySelectorAll('.btn-delete').forEach(button => {
      button.addEventListener('click', (e) => {
        const idToDelete = parseInt(e.currentTarget.getAttribute('data-id'));
        scripts = scripts.filter(s => s.id !== idToDelete);
        if (selectedScriptId === idToDelete) selectedScriptId = null;
        saveAndRenderAll();
      });
    });
  };

  // ==========================================
  // 6. VIEW 2: SCRIPT STUDIO EDITOR LOGIC
  // ==========================================
  const renderStudioList = () => {
    const studioList = document.getElementById('studioScriptList');
    studioList.innerHTML = '';

    scripts.forEach(script => {
      const item = document.createElement('div');
      item.className = `studio-item-card ${script.id === selectedScriptId ? 'active' : ''}`;
      item.innerHTML = `
        <h5>${script.title}</h5>
        <span>${script.platform} • ${script.status}</span>
      `;

      item.addEventListener('click', () => {
        selectedScriptId = script.id;
        renderStudioList();
        loadScriptIntoEditor(script.id);
      });

      studioList.appendChild(item);
    });
  };

  const loadScriptIntoEditor = (id) => {
    const script = scripts.find(s => s.id === id);
    if (!script) return;

    document.getElementById('editorEmptyState').style.display = 'none';
    const form = document.getElementById('studioEditorForm');
    form.classList.remove('hidden');

    document.getElementById('editorTitle').value = script.title || '';
    document.getElementById('editorPlatform').value = script.platform || 'TikTok';
    document.getElementById('editorStatus').value = script.status || 'Idea';
    document.getElementById('editorScheduleDate').value = script.date || '';
    document.getElementById('editorHook').value = script.hook || '';
    document.getElementById('editorBody').value = script.body || '';
    document.getElementById('editorCTA').value = script.cta || '';

    calculateWordCount();
  };

  const calculateWordCount = () => {
    const hook = document.getElementById('editorHook').value;
    const body = document.getElementById('editorBody').value;
    const cta = document.getElementById('editorCTA').value;
    
    const combinedText = `${hook} ${body} ${cta}`.trim();
    const words = combinedText ? combinedText.split(/\s+/).length : 0;
    const seconds = Math.round((words / 140) * 60); // Average 140 WPM speech pace

    document.getElementById('wordCount').textContent = words;
    document.getElementById('estimatedTime').textContent = seconds > 60 ? `${Math.round(seconds / 60)}m` : `${seconds}s`;
  };

  // Live Metrics Listeners
  ['editorHook', 'editorBody', 'editorCTA'].forEach(id => {
    document.getElementById(id).addEventListener('input', calculateWordCount);
  });

  // Save Studio Editor Form
  document.getElementById('studioEditorForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!selectedScriptId) return;

    const scriptIndex = scripts.findIndex(s => s.id === selectedScriptId);
    if (scriptIndex > -1) {
      scripts[scriptIndex] = {
        ...scripts[scriptIndex],
        title: document.getElementById('editorTitle').value.trim(),
        platform: document.getElementById('editorPlatform').value,
        status: document.getElementById('editorStatus').value,
        date: document.getElementById('editorScheduleDate').value,
        hook: document.getElementById('editorHook').value.trim(),
        body: document.getElementById('editorBody').value.trim(),
        cta: document.getElementById('editorCTA').value.trim()
      };

      saveAndRenderAll();
      alert('Script changes saved successfully!');
    }
  });

  // Copy Full Script
  document.getElementById('copyScriptBtn').addEventListener('click', () => {
    const hook = document.getElementById('editorHook').value;
    const body = document.getElementById('editorBody').value;
    const cta = document.getElementById('editorCTA').value;
    const fullText = `HOOK:\n${hook}\n\nBODY:\n${body}\n\nCTA:\n${cta}`;

    navigator.clipboard.writeText(fullText);
    alert('Full script copied to clipboard!');
  });

  // ==========================================
  // 7. VIEW 3: SCHEDULE / CALENDAR BOARD LOGIC
  // ==========================================
  const renderScheduleView = () => {
    const unscheduledList = document.getElementById('scheduleUnscheduledList');
    const scheduledList = document.getElementById('scheduleScheduledList');
    const publishedList = document.getElementById('schedulePublishedList');

    unscheduledList.innerHTML = '';
    scheduledList.innerHTML = '';
    publishedList.innerHTML = '';

    scripts.forEach(script => {
      const card = document.createElement('div');
      card.className = 'schedule-item-card';
      card.innerHTML = `
        <h5>${script.title}</h5>
        <span class="status-pill">${script.platform}</span>
        ${script.date ? `<br><span class="schedule-date-badge"><i class="fa-regular fa-calendar"></i> ${script.date}</span>` : ''}
      `;

      if (script.status === 'Published') {
        publishedList.appendChild(card);
      } else if (script.status === 'Ready to Film' || script.date) {
        scheduledList.appendChild(card);
      } else {
        unscheduledList.appendChild(card);
      }
    });
  };

  // ==========================================
  // 8. NEW SCRIPT MODAL FORM SUBMIT
  // ==========================================
  document.getElementById('createScriptForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const newScript = {
      id: Date.now(),
      title: document.getElementById('scriptTitle').value.trim(),
      platform: document.getElementById('scriptPlatform').value,
      status: document.getElementById('scriptStatus').value,
      date: '',
      hook: document.getElementById('scriptHook').value.trim(),
      body: '',
      cta: ''
    };

    scripts.unshift(newScript);
    saveAndRenderAll();
    toggleModal(false);
  });

  // Initial Startup Execution
  saveAndRenderAll();
});