document.addEventListener('DOMContentLoaded', () => {
  const CURRENT_USER_KEY = 'app_current_user';
  const IDEAS_KEY = 'contentdeck_ideas';
  const DRAFT_KEY = 'contentdeck_dev_draft';

  // --- 1. AUTHENTICATION & SESSION CHECK ---
  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
  } catch (e) {
    currentUser = null;
  }

  // Redirect to login if user is not authenticated
  if (!currentUser || !currentUser.username) {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = 'login.html';
    return;
  }

  // Display user's name on dashboard
  const displayUsername = document.getElementById('displayUsername');
  if (displayUsername) {
    displayUsername.textContent = currentUser.username;
  }

  // Logout Handler
  const devLogoutBtn = document.getElementById('devLogoutBtn');
  if (devLogoutBtn) {
    devLogoutBtn.addEventListener('click', () => {
      localStorage.removeItem(CURRENT_USER_KEY);
      window.location.href = 'login.html';
    });
  }

  let activeIdeaIndex = null;

  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  const sections = document.querySelectorAll('.deck-section');

  function setActiveView(targetId) {
    const targetSection = document.querySelector(targetId);
    if (!targetSection) return;

    // Reset all active classes
    navItems.forEach(item => item.classList.remove('active'));
    sections.forEach(section => section.classList.remove('active-section'));

    const activeLink = document.querySelector(`.sidebar-nav a[href="${targetId}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }
    targetSection.classList.add('active-section');
  }

  // Listen for clicks on sidebar links AND back buttons inside sections
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
      const href = anchor.getAttribute('href');
      if (href && href.length > 1) {
        e.preventDefault();
        setActiveView(href);
      }
    }
  });

  // Default active view on load
  setActiveView('#title-hub');

  // --- 3. DATA MANAGEMENT (IDEAS & SCHEDULE) ---
  function getIdeas() {
    try { return JSON.parse(localStorage.getItem(IDEAS_KEY)) || []; }
    catch { return []; }
  }

  function saveIdeas(ideas) {
    localStorage.setItem(IDEAS_KEY, JSON.stringify(ideas));
  }

  function renderIdeas() {
    const ideasGrid = document.getElementById('ideasGrid');
    const scheduleGrid = document.getElementById('scheduleGrid');
    if (!ideasGrid) return;

    const ideas = getIdeas();
    ideasGrid.innerHTML = '';
    if (scheduleGrid) scheduleGrid.innerHTML = '';

    if (ideas.length === 0) {
      ideasGrid.innerHTML = '<p style="color:#64748b; font-size:14px;">No title ideas created yet. Add one above!</p>';
      if (scheduleGrid) scheduleGrid.innerHTML = '<p style="color:#64748b; font-size:14px;">No scheduled content yet.</p>';
      return;
    }

    ideas.forEach((idea, index) => {
      // Render Title Vault Card
      const ideaCard = document.createElement('div');
      ideaCard.className = 'schedule-card';
      ideaCard.innerHTML = `
        <div>
          <div class="card-top-row">
            <span class="card-date">${idea.platform}</span>
            <button class="btn-delete" onclick="deleteIdea(${index})" title="Delete Draft">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
          <h3 style="font-size:15px; margin: 10px 0; color:#fff;">${idea.title}</h3>
          <span class="platform-badge">${idea.status}</span>
        </div>
        <button class="btn-gradient-sm" onclick="openInStudio(${index})" style="margin-top:15px; width:100%;">
          Open in Editor
        </button>
      `;
      ideasGrid.appendChild(ideaCard);

      // Render Content Schedule Card
      if (scheduleGrid) {
        const schedCard = document.createElement('div');
        schedCard.className = 'schedule-card';
        schedCard.innerHTML = `
          <div>
            <div class="card-top-row">
              <span class="card-date">${idea.platform} &bull; ${idea.scheduledDate}</span>
              <button class="btn-delete" onclick="deleteIdea(${index})" title="Delete Item">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
            <h4 style="color:#fff; margin: 8px 0 12px 0;">${idea.title}</h4>
            ${idea.body ? '<small style="color:#a855f7; display:block; margin-bottom:8px;">✓ Script Attached</small>' : ''}
          </div>
          <select onchange="updateStatus(${index}, this.value)" class="select-input" style="width:100%;">
            <option value="Draft" ${idea.status === 'Draft' ? 'selected' : ''}>Draft</option>
            <option value="Scheduled" ${idea.status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
            <option value="Posted" ${idea.status === 'Posted' ? 'selected' : ''}>Posted 🎉</option>
          </select>
        `;
        scheduleGrid.appendChild(schedCard);
      }
    });
  }

  // Add New Idea
  const addIdeaBtn = document.getElementById('addIdeaBtn');
  if (addIdeaBtn) {
    addIdeaBtn.addEventListener('click', () => {
      const titleInput = document.getElementById('newIdeaTitle');
      const platformSelect = document.getElementById('ideaPlatform');
      if (!titleInput || !titleInput.value.trim()) return;

      const ideas = getIdeas();
      ideas.push({
        title: titleInput.value.trim(),
        platform: platformSelect.value,
        body: '',
        status: 'Draft',
        scheduledDate: new Date().toLocaleDateString()
      });

      saveIdeas(ideas);
      titleInput.value = '';
      renderIdeas();
    });
  }

  // Open Draft in Script Studio
  window.openInStudio = function(index) {
    const ideas = getIdeas();
    const selected = ideas[index];
    if (!selected) return;

    activeIdeaIndex = index;

    const scriptTitle = document.getElementById('scriptTitle');
    const scriptBody = document.getElementById('scriptBody');

    if (scriptTitle) scriptTitle.value = selected.title || '';
    if (scriptBody) scriptBody.value = selected.body || '';

    calculateMetrics();
    setActiveView('#script-studio');
  };

  // Delete Draft or Scheduled Item
  window.deleteIdea = function(index) {
    const ideas = getIdeas();
    ideas.splice(index, 1);
    saveIdeas(ideas);

    if (activeIdeaIndex === index) {
      activeIdeaIndex = null;
    }

    renderIdeas();
  };

  // Manual Status Change via Dropdown
  window.updateStatus = function(index, newStatus) {
    const ideas = getIdeas();
    if (ideas[index]) {
      ideas[index].status = newStatus;
      saveIdeas(ideas);
      renderIdeas();
    }
  };

  // --- 4. SCRIPT METRICS, SAVE & AUTO-SCHEDULE ---
  const scriptTitle = document.getElementById('scriptTitle');
  const scriptBody = document.getElementById('scriptBody');
  const speakTimeDisplay = document.getElementById('speakTimeDisplay');
  const wordCountDisplay = document.getElementById('wordCountDisplay');
  const charCountDisplay = document.getElementById('charCountDisplay');
  const saveStatus = document.getElementById('saveStatus');

  function calculateMetrics() {
    if (!scriptBody) return;
    const text = scriptBody.value.trim();
    const words = text ? text.split(/\s+/).filter(w => w.length > 0).length : 0;
    const chars = text.length;

    const totalSeconds = Math.round((words / 130) * 60);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (wordCountDisplay) wordCountDisplay.textContent = `${words} words`;
    if (charCountDisplay) charCountDisplay.textContent = `${chars} characters`;
    if (speakTimeDisplay) speakTimeDisplay.textContent = `${minutes}m ${seconds}s`;
  }

  if (scriptBody) {
    scriptBody.addEventListener('input', () => {
      calculateMetrics();
      if (saveStatus) saveStatus.textContent = 'Unsaved changes...';
    });
  }

  // Save Script & Automatically Mark as Scheduled
  const saveDraftBtn = document.getElementById('saveDraftBtn');
  if (saveDraftBtn) {
    saveDraftBtn.addEventListener('click', () => {
      const title = scriptTitle ? scriptTitle.value.trim() : '';
      const body = scriptBody ? scriptBody.value : '';

      if (!title) {
        if (saveStatus) saveStatus.textContent = 'Please enter a title first.';
        return;
      }

      const ideas = getIdeas();

      if (activeIdeaIndex !== null && ideas[activeIdeaIndex]) {
        ideas[activeIdeaIndex].title = title;
        ideas[activeIdeaIndex].body = body;
        ideas[activeIdeaIndex].status = 'Scheduled';
      } else {
        const existingIndex = ideas.findIndex(i => i.title.toLowerCase() === title.toLowerCase());
        if (existingIndex !== -1) {
          ideas[existingIndex].body = body;
          ideas[existingIndex].status = 'Scheduled';
          activeIdeaIndex = existingIndex;
        } else {
          ideas.push({
            title: title,
            platform: 'TikTok',
            body: body,
            status: 'Scheduled',
            scheduledDate: new Date().toLocaleDateString()
          });
          activeIdeaIndex = ideas.length - 1;
        }
      }

      saveIdeas(ideas);
      renderIdeas();

      if (saveStatus) saveStatus.textContent = `Saved & Scheduled at ${new Date().toLocaleTimeString()}!`;
    });
  }

  // Export Script as .txt File
  const exportBtn = document.getElementById('exportBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const title = scriptTitle ? scriptTitle.value.trim() : 'script';
      const body = scriptBody ? scriptBody.value : '';
      if (!body) return;

      const blob = new Blob([`TITLE: ${title}\n\n${body}`], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${title || 'script'}.txt`;
      a.click();
    });
  }

  // Initial load rendering
  renderIdeas();
});