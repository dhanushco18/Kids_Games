/**
 * MATCH & SORT FUN GAME — ADMIN PANEL
 * Full admin dashboard with all sub-pages rendered dynamically
 */
"use strict";

const Admin = (() => {

  function renderPage(page) {
    const content = document.getElementById('admin-content');
    const title   = document.getElementById('admin-page-title');
    if (!content) return;

    // Highlight nav
    document.querySelectorAll('.admin-nav-item[data-page]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });

    window.AppState.admin.currentPage = page;

    switch (page) {
      case 'dashboard':    title.textContent = 'Dashboard';              content.innerHTML = renderDashboard();    break;
      case 'game-settings':title.textContent = 'Game Settings';          content.innerHTML = renderGameSettings(); break;
      case 'objects':      title.textContent = 'Objects & Combinations';  content.innerHTML = renderObjects();      break;
      case 'speed-control':title.textContent = 'Speed Control';           content.innerHTML = renderSpeedControl(); break;
      case 'levels':       title.textContent = 'Levels';                  content.innerHTML = renderLevels();       break;
      case 'users':        title.textContent = 'Users & Sessions';        content.innerHTML = renderUsers();        break;
      case 'reports':      title.textContent = 'Reports & Scores';        content.innerHTML = renderReports();      break;
      case 'categories':   title.textContent = 'Categories';              content.innerHTML = renderCategories();   break;
      case 'app-settings': title.textContent = 'App Settings';            content.innerHTML = renderAppSettings();  break;
      case 'device-display':title.textContent = 'Device & Display';       content.innerHTML = renderDevice();       break;
      case 'help':         title.textContent = 'Help & Support';          content.innerHTML = renderHelp();         break;
      default:             title.textContent = 'Dashboard';               content.innerHTML = renderDashboard();
    }

    bindPageEvents(page);
    updateMiniStats();
  }

  // ─── DASHBOARD ──────────────────────────────────────────
  function renderDashboard() {
    const s = window.AppState;
    const totalStudents = s.students.length;
    const totalSessions = s.sessions.length;
    const totalCorrect  = getTotalCorrect();
    const top           = getTopScore();
    const avgTime       = getAvgSessionTime();
    const activeSess    = getActiveSessions();

    const enabledObjs = s.gameObjects.filter(o => o.enabled);
    const objToggles  = s.gameObjects.map(o => `
      <div class="object-toggle-card ${o.enabled ? 'active-obj' : ''}" data-obj-id="${o.id}">
        <div class="obj-emoji">${o.emoji}</div>
        <div class="obj-name">${o.name}</div>
        <button class="toggle-switch ${o.enabled ? 'on' : ''}" data-toggle-obj="${o.id}" aria-label="Toggle ${o.name}"></button>
      </div>`).join('');

    const currentLvl = s.levels[0] || {};
    const comboMode  = currentLvl.combinationMode || 'single';

    const levelOptions = s.levels.map(l => `<option value="${l.id}" ${currentLvl.id===l.id?'selected':''}>${l.name}</option>`).join('');

    const comboPreviewObjs = enabledObjs.slice(0, comboMode==='single'?1:comboMode==='two'?2:3);
    const previewItems = comboPreviewObjs.map(o => `<div class="combo-preview-obj">${o.emoji}</div>`).join('');

    const speedLevel = currentLvl.speedLevel || 4;

    return `
    <!-- KPI Row -->
    <div class="kpi-row">
      <div class="kpi-card kpi-blue">
        <div class="kpi-header"><div class="kpi-icon">🎮</div><div class="kpi-title">Active Sessions</div></div>
        <div class="kpi-value">${activeSess}</div>
        <div class="kpi-sub">Students playing now</div>
      </div>
      <div class="kpi-card kpi-teal">
        <div class="kpi-header"><div class="kpi-icon">👥</div><div class="kpi-title">Total Students</div></div>
        <div class="kpi-value">${totalStudents}</div>
        <div class="kpi-sub">Registered students</div>
      </div>
      <div class="kpi-card kpi-green">
        <div class="kpi-header"><div class="kpi-icon">🎯</div><div class="kpi-title">Total Score</div></div>
        <div class="kpi-value">${totalCorrect.toLocaleString()}</div>
        <div class="kpi-sub">All time correct answers</div>
      </div>
      <div class="kpi-card kpi-yellow">
        <div class="kpi-header"><div class="kpi-icon">🏆</div><div class="kpi-title">Top Score</div></div>
        <div class="kpi-value">${top.score}</div>
        <div class="kpi-sub">By ${top.student} (Level ${top.level})</div>
      </div>
      <div class="kpi-card kpi-pink">
        <div class="kpi-header"><div class="kpi-icon">⏱️</div><div class="kpi-title">Avg. Session Time</div></div>
        <div class="kpi-value">${avgTime}</div>
        <div class="kpi-sub">Minutes</div>
      </div>
    </div>

    <!-- Panel Row 1 -->
    <div class="admin-panel-grid">
      <div class="admin-panel">
        <div class="admin-panel-title">Game Mode &amp; Objects</div>
        <div class="admin-panel-sub">Choose which objects to show in the game</div>
        <div class="object-toggle-row">${objToggles}</div>
        <br/>
        <div class="admin-panel-sub">Combination Mode</div>
        <div class="combo-mode-row">
          <button class="combo-btn ${comboMode==='single'?'active':''}" data-combo="single">🎈 Single Object</button>
          <button class="combo-btn ${comboMode==='two'?'active':''}" data-combo="two">🎈⭐ Two Objects</button>
          <button class="combo-btn ${comboMode==='three'?'active':''}" data-combo="three">🎈⭐🍎 3 Objects</button>
        </div>
      </div>
      <div class="admin-panel">
        <div class="admin-panel-title">Speed Control</div>
        <div class="admin-panel-sub">Set the speed of objects moving from bottom to top</div>
        <div class="speed-level-display">
          <span style="font-weight:700;color:#555;font-size:.85rem;">Speed Level</span>
          <input class="speed-number-input" id="dash-speed-input" type="number" min="1" max="10" value="${speedLevel}"/>
          <span class="speed-hint">(1 = Slowest, 10 = Fastest)</span>
        </div>
        <div class="speed-slider-wrap">
          <input type="range" class="speed-slider" id="dash-speed-slider" min="1" max="10" value="${speedLevel}"/>
        </div>
        <div class="speed-preview-box" id="dash-speed-preview">
          <div class="speed-preview-lane lane1" style="--dur1: ${(11-speedLevel)*0.4}s">
            <div class="speed-preview-obj">${s.gameObjects[0]?.emoji||'🎈'}</div>
            <div class="speed-preview-label">Speed: ${speedLevel}</div>
          </div>
          <div class="speed-preview-lane lane2" style="--dur2: ${(11-speedLevel)*0.5}s">
            <div class="speed-preview-obj">${s.gameObjects[1]?.emoji||'⭐'}</div>
            <div class="speed-preview-label">Speed: ${Math.min(10,speedLevel+1)}</div>
          </div>
          <div class="speed-preview-lane lane3" style="--dur3: ${(11-speedLevel)*0.35}s">
            <div class="speed-preview-obj">${s.gameObjects[2]?.emoji||'🍎'}</div>
            <div class="speed-preview-label">Speed: ${Math.max(1,speedLevel-1)}</div>
          </div>
        </div>
        <div class="speed-toggle-row">
          <div class="speed-toggle-item"><span>Direction</span><button class="direction-btn">↑ Bottom to Top</button></div>
          <div class="speed-toggle-item">Random Speed <button class="toggle-switch ${currentLvl.randomSpeed?'on':''}" data-toggle="randomSpeed" aria-label="Toggle Random Speed"></button></div>
          <div class="speed-toggle-item">Allow Variable Speed <button class="toggle-switch ${currentLvl.variableSpeed?'on':''}" data-toggle="variableSpeed" aria-label="Toggle Variable Speed"></button></div>
        </div>
      </div>
    </div>

    <!-- Panel Row 2 -->
    <div class="admin-panel-grid">
      <div class="admin-panel">
        <div class="admin-panel-title">Level Settings</div>
        <div class="admin-panel-sub">Configure levels and scoring system</div>
        <div class="level-settings-grid">
          <div class="field-group">
            <label class="field-label">Current Level</label>
            <select class="field-select" id="dash-level-select">${levelOptions}</select>
          </div>
          <div class="field-group">
            <label class="field-label">Time Limit (Optional)</label>
            <div style="display:flex;align-items:center;gap:6px;">
              <input class="field-input" id="dash-time-limit" type="number" min="0" max="300" value="${currentLvl.timeLimitSec||60}" style="width:80px;"/>
              <span style="font-size:.8rem;color:#888;">seconds</span>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">Lives</label>
            <div class="lives-picker" id="dash-lives-picker">
              ${[1,2,3,4,5].map(n=>`<span class="heart-pick ${n<=(currentLvl.lives||3)?'active':''}" data-heart="${n}">❤️</span>`).join('')}
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">Points for Correct</label>
            <div class="points-row">
              <span class="points-badge points-correct">+${currentLvl.pointsCorrect||10}</span>
              <input class="field-input" id="dash-pts-correct" type="number" min="1" max="100" value="${currentLvl.pointsCorrect||10}" style="width:70px;"/>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">Points for Wrong</label>
            <div class="points-row">
              <span class="points-badge points-wrong">−${currentLvl.pointsWrong||5}</span>
              <input class="field-input" id="dash-pts-wrong" type="number" min="0" max="50" value="${currentLvl.pointsWrong||5}" style="width:70px;"/>
            </div>
          </div>
          <div class="field-group" style="grid-column:1/-1;">
            <label class="field-label">Level Description (For Reference)</label>
            <textarea class="field-textarea" id="dash-level-desc" rows="2">${currentLvl.description||''}</textarea>
          </div>
        </div>
      </div>
      <div class="admin-panel">
        <div class="admin-panel-title">Current Combination Preview</div>
        <div class="admin-panel-sub">This is how objects will appear in the game</div>
        <div class="combo-preview-canvas" id="combo-preview-canvas">
          ${previewItems}
          <div class="combo-preview-basket">🧺</div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="admin-panel">
      <div class="admin-panel-title">Quick Actions</div>
      <div class="quick-actions-row">
        <button class="quick-action-btn" data-page-link="levels"><span class="qa-icon">📊</span> Add New Level</button>
        <button class="quick-action-btn" data-page-link="users"><span class="qa-icon">👥</span> Manage Students</button>
        <button class="quick-action-btn" data-page-link="reports"><span class="qa-icon">📈</span> View Reports</button>
        <button class="quick-action-btn" id="qa-reset"><span class="qa-icon">🔄</span> Reset Game Data</button>
        <button class="quick-action-btn" id="qa-backup"><span class="qa-icon">💾</span> Backup Settings</button>
      </div>
    </div>`;
  }

  // ─── OBJECTS & COMBINATIONS ─────────────────────────────
  function renderObjects() {
    const rows = window.AppState.gameObjects.map(obj => {
      const swatches = obj.colorVariants.map(v => `
        <div class="color-swatch ${v.isTarget?'active-target':''}" 
             style="background:${v.hex}" 
             title="${v.name} ${v.isTarget?'(Target)':''}"
             data-obj="${obj.id}" data-variant="${v.id}"></div>`).join('');
      return `
      <div class="object-row">
        <div class="object-row-emoji">${obj.emoji}</div>
        <div class="object-row-info">
          <div class="object-row-name">${obj.name}</div>
          <div class="object-row-category">Category: ${obj.category}</div>
          <div style="margin-top:8px;display:flex;align-items:center;gap:8px;">
            <span style="font-size:.72rem;font-weight:700;color:#888;">Color Variants:</span>
            <div class="color-variants">${swatches}<button class="add-color-btn" title="Add color variant">+</button></div>
          </div>
        </div>
        <div class="object-row-actions">
          <button class="toggle-switch ${obj.enabled?'on':''}" data-toggle-obj="${obj.id}" aria-label="Toggle ${obj.name}"></button>
        </div>
      </div>`;
    }).join('');

    return `
    <div class="admin-panel">
      <div class="admin-panel-title">Game Objects</div>
      <div class="admin-panel-sub">Manage objects, color variants, and target colors. Click a swatch to set it as the target.</div>
      <div class="objects-list">${rows}</div>
    </div>
    <div class="admin-panel">
      <div class="admin-panel-title">Combination Mode</div>
      <div class="admin-panel-sub">Set how many different objects appear simultaneously in game</div>
      <div class="combo-mode-row">
        <button class="combo-btn active" data-combo="single">Single Object</button>
        <button class="combo-btn" data-combo="two">Two Objects</button>
        <button class="combo-btn" data-combo="three">Three Objects</button>
      </div>
    </div>`;
  }

  // ─── SPEED CONTROL ──────────────────────────────────────
  function renderSpeedControl() {
    const maxSafe = window.AppState.adminSettings?.speedSafetyMax || 8;
    return `
    <div class="admin-panel">
      <div class="admin-panel-title">Speed Control</div>
      <div class="admin-panel-sub">Control how fast objects move. Safety ceiling prevents unsafe speeds for young learners.</div>
      <div class="speed-level-display">
        <span style="font-weight:700;color:#555;">Global Speed Level</span>
        <input class="speed-number-input" type="number" min="1" max="10" value="5" id="speed-global-input"/>
      </div>
      <div class="speed-slider-wrap">
        <input type="range" class="speed-slider" min="1" max="10" value="5" id="speed-global-slider"/>
      </div>
      <div class="field-group" style="margin-top:14px;max-width:300px;">
        <label class="field-label">⚠️ Safety Speed Maximum (admin lock)</label>
        <input class="field-input" type="number" min="1" max="10" value="${maxSafe}" id="speed-safety-max"/>
        <span style="font-size:.72rem;color:#FF8C00;">Objects will never exceed this speed regardless of level settings.</span>
      </div>
      <div class="speed-toggle-row" style="margin-top:16px;">
        <div class="speed-toggle-item">Random Speed per Spawn <button class="toggle-switch" aria-label="Toggle Random Speed"></button></div>
        <div class="speed-toggle-item">Variable Speed within Round <button class="toggle-switch on" aria-label="Toggle Variable Speed"></button></div>
      </div>
    </div>`;
  }

  // ─── LEVELS ─────────────────────────────────────────────
  function renderLevels() {
    const rows = window.AppState.levels.map(l => `
      <div class="admin-panel" style="margin-bottom:0">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-family:'Fredoka One',cursive;font-size:1.1rem;color:#1A1040;">Level ${l.order}: ${l.name}</div>
            <div style="font-size:.75rem;color:#888;margin-top:2px;">${l.description}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="points-badge points-correct">+${l.pointsCorrect}pts</span>
            <span class="points-badge points-wrong">-${l.pointsWrong}pts</span>
            <span style="font-size:.8rem;font-weight:700;background:#f0edff;color:#6C3DFF;padding:4px 10px;border-radius:10px;">Speed: ${l.speedLevel}</span>
            <span style="font-size:.8rem;font-weight:700;background:#e8f5e9;color:#2E7D32;padding:4px 10px;border-radius:10px;">Lives: ${l.lives} ❤️</span>
            <span style="font-size:.8rem;">Stars: ${'⭐'.repeat(l.stars||0)||'—'}</span>
            <button class="admin-action-btn preview-btn" onclick="Game.start(${l.id});showScreen('screen-gameplay');hideOverlay('overlay-admin-pin');">▶ Preview</button>
          </div>
        </div>
      </div>`).join('');

    return `
    <div style="display:flex;flex-direction:column;gap:14px;">
      ${rows}
      <div class="admin-panel" style="border:2px dashed #e0e0e0;background:transparent;text-align:center;cursor:pointer;" id="add-level-btn">
        <div style="font-size:2rem;">+</div>
        <div style="font-family:'Fredoka One',cursive;color:#6C3DFF;">Add New Level</div>
      </div>
    </div>`;
  }

  // ─── USERS & SESSIONS ───────────────────────────────────
  function renderUsers() {
    const studentRows = window.AppState.students.map(st => `
      <tr>
        <td><div class="avatar-cell"><div class="student-avatar">${st.avatar||st.name[0]}</div>${st.name}</div></td>
        <td>${st.age} yrs</td>
        <td>${st.totalScore}</td>
        <td><span class="badge badge-completed">Active</span></td>
      </tr>`).join('');

    const sessionRows = window.AppState.sessions.slice(0,8).map(s => `
      <tr>
        <td>${s.studentName}</td>
        <td>Level ${s.level}</td>
        <td>${s.score}</td>
        <td>✅ ${s.correctTaps} / ❌ ${s.wrongTaps}</td>
        <td>${s.duration}</td>
        <td><span class="badge badge-${s.status}">${s.status}</span></td>
      </tr>`).join('');

    return `
    <div class="admin-panel">
      <div class="admin-panel-title">Student Roster</div>
      <div class="users-table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Age</th><th>Total Score</th><th>Status</th></tr></thead>
          <tbody>${studentRows}</tbody>
        </table>
      </div>
    </div>
    <div class="admin-panel" style="margin-top:0">
      <div class="admin-panel-title">Recent Sessions</div>
      <div class="users-table-wrap">
        <table class="data-table">
          <thead><tr><th>Student</th><th>Level</th><th>Score</th><th>Taps</th><th>Duration</th><th>Status</th></tr></thead>
          <tbody>${sessionRows}</tbody>
        </table>
      </div>
    </div>`;
  }

  // ─── REPORTS ────────────────────────────────────────────
  function renderReports() {
    const students = window.AppState.students;
    const bars = students.map(st => {
      const pct = Math.min(100, Math.round((st.totalScore / 200) * 100));
      const colors = ['#6C3DFF','#FF4DA6','#4CAF50','#FF8C00','#2196F3','#FF5252'];
      const color = colors[students.indexOf(st) % colors.length];
      return `<div class="bar-col">
        <div class="bar" style="height:${pct}%;background:${color};"></div>
        <div class="bar-label">${st.name.slice(0,4)}</div>
      </div>`;
    }).join('');

    return `
    <div class="admin-panel">
      <div class="admin-panel-title">Score Overview</div>
      <div class="reports-grid">
        <div>
          <div class="admin-panel-sub">Student Scores</div>
          <div class="bar-chart">${bars}</div>
          <div class="export-btns">
            <button class="export-btn">📥 Export CSV</button>
            <button class="export-btn">📄 Export PDF</button>
          </div>
        </div>
        <div>
          <div class="admin-panel-sub">Correct vs Wrong Taps</div>
          <div class="pie-chart"></div>
          <div class="legend-list">
            <div class="legend-item"><div class="legend-dot" style="background:#6C3DFF"></div>Correct (75%)</div>
            <div class="legend-item"><div class="legend-dot" style="background:#FF4DA6"></div>Wrong (17%)</div>
            <div class="legend-item"><div class="legend-dot" style="background:#FFD700"></div>Missed (8%)</div>
          </div>
        </div>
      </div>
    </div>`;
  }

  // ─── CATEGORIES ─────────────────────────────────────────
  function renderCategories() {
    const rows = window.AppState.categories.map(c => `
      <div class="object-row">
        <div class="object-row-emoji">${c.icon}</div>
        <div class="object-row-info">
          <div class="object-row-name">${c.name}</div>
          <div class="object-row-category">${c.objectCount} objects</div>
        </div>
        <div class="object-row-actions">
          <button class="admin-action-btn preview-btn" style="font-size:.75rem;padding:6px 12px;">Edit</button>
        </div>
      </div>`).join('');
    return `
    <div class="admin-panel">
      <div class="admin-panel-title">Object Categories</div>
      <div class="admin-panel-sub">Group objects into categories for future content expansion.</div>
      <div class="objects-list">${rows}</div>
      <button class="admin-action-btn save-btn" style="margin-top:16px;">+ Add Category</button>
    </div>`;
  }

  // ─── APP SETTINGS ───────────────────────────────────────
  function renderAppSettings() {
    const s = window.AppState.adminSettings;
    return `
    <div class="admin-panel">
      <div class="settings-section">
        <div class="settings-section-title">🔊 Audio</div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">Sound Effects</div>
            <div class="settings-row-desc">Game sounds — correct, wrong, sparkle</div>
          </div>
          <button class="toggle-switch ${s.soundEnabled?'on':''}" data-setting="soundEnabled" aria-label="Toggle Sound"></button>
        </div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">Background Music</div>
            <div class="settings-row-desc">Ambient music while playing</div>
          </div>
          <button class="toggle-switch ${s.musicEnabled?'on':''}" data-setting="musicEnabled" aria-label="Toggle Music"></button>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section-title">🌍 Language</div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">Language</div>
            <div class="settings-row-desc">Interface and instruction language</div>
          </div>
          <select class="language-select" data-setting="language">
            <option value="en" ${s.language==='en'?'selected':''}>English</option>
            <option value="ta" ${s.language==='ta'?'selected':''}>Tamil</option>
            <option value="hi" ${s.language==='hi'?'selected':''}>Hindi</option>
          </select>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section-title">🔐 Admin PIN</div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">Change Admin PIN</div>
            <div class="settings-row-desc">Current PIN: ••••</div>
          </div>
          <button class="admin-action-btn preview-btn">Change PIN</button>
        </div>
      </div>
      <div class="settings-section">
        <div class="settings-section-title">💡 Hints</div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">Hints per Game</div>
            <div class="settings-row-desc">Number of hint uses allowed per session</div>
          </div>
          <input class="field-input" type="number" min="0" max="10" value="${s.hintCount||3}" data-setting="hintCount" style="width:60px;"/>
        </div>
      </div>
    </div>`;
  }

  // ─── DEVICE & DISPLAY ───────────────────────────────────
  function renderDevice() {
    return `
    <div class="admin-panel">
      <div class="admin-panel-title">Device & Display</div>
      <div class="admin-panel-sub">Test how the game looks across different screen sizes</div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:12px;">
        ${[['📱','Phone','375×667'],['📟','Tablet','768×1024'],['💻','PC','1920×1080']].map(([icon,name,res])=>`
        <div class="object-toggle-card" style="min-width:120px;cursor:pointer;">
          <div style="font-size:2.5rem;">${icon}</div>
          <div class="obj-name">${name}</div>
          <div style="font-size:.65rem;color:#aaa;">${res}</div>
        </div>`).join('')}
      </div>
      <div class="settings-row" style="margin-top:16px;">
        <div class="settings-row-info">
          <div class="settings-row-label">Orientation Lock (Landscape)</div>
          <div class="settings-row-desc">Always play in landscape mode</div>
        </div>
        <button class="toggle-switch on" aria-label="Toggle Orientation Lock"></button>
      </div>
    </div>`;
  }

  // ─── HELP ───────────────────────────────────────────────
  function renderHelp() {
    return `
    <div class="admin-panel">
      <div class="help-section">
        <h3>Getting Started</h3>
        <p>Welcome to the Match &amp; Sort Fun Game admin panel! Use the sidebar to navigate between sections. Changes made here are saved automatically when you click <strong>Save Settings</strong>.</p>
      </div>
      <div class="help-section">
        <h3>Frequently Asked Questions</h3>
        <div class="faq-item"><div class="faq-q">How do I add a new student?</div><div class="faq-a">Go to Users &amp; Sessions and click "Add Student" at the top of the student roster.</div></div>
        <div class="faq-item"><div class="faq-q">Can I disable the timer for a specific level?</div><div class="faq-a">Yes! In Level Settings, leave the Time Limit field blank or set it to 0 to disable the timer for that level.</div></div>
        <div class="faq-item"><div class="faq-q">How do I prevent objects from moving too fast?</div><div class="faq-a">Use the Speed Safety Maximum in Speed Control or App Settings to set a hard ceiling on speed.</div></div>
        <div class="faq-item"><div class="faq-q">What is the default admin PIN?</div><div class="faq-a">The default PIN is 1234. You can change it in App Settings → Admin PIN.</div></div>
      </div>
      <div class="contact-card">
        <div class="contact-icon">📧</div>
        <div class="contact-info">
          <h4>Contact Support</h4>
          <p>For technical help, reach out to your system administrator or visit the ChangeMakers support page. This application is designed for children with intellectual disabilities — feedback from caregivers and therapists is always welcome.</p>
        </div>
      </div>
    </div>`;
  }

  function renderGameSettings() {
    return `<div class="admin-panel"><div class="admin-panel-title">Game Settings</div><div class="admin-panel-sub">Configure global game behavior.</div>
    <p style="color:#888;font-size:.9rem;margin-top:8px;">Use the Dashboard for quick access to the most common settings. Additional fine-tuning for each level is available in the Levels page.</p></div>
    ${renderSpeedControl()}`;
  }

  // ─── BIND EVENTS ────────────────────────────────────────
  function bindPageEvents(page) {
    // Object enable toggles
    document.querySelectorAll('[data-toggle-obj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const objId = btn.dataset.toggleObj;
        const obj = window.AppState.gameObjects.find(o => o.id === objId);
        if (obj) { obj.enabled = !obj.enabled; btn.classList.toggle('on', obj.enabled); }
        const card = btn.closest('.object-toggle-card');
        if (card) card.classList.toggle('active-obj', obj?.enabled);
      });
    });

    // Combo mode
    document.querySelectorAll('[data-combo]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-combo]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Update first level's combo mode as dashboard target
        if (window.AppState.levels[0]) window.AppState.levels[0].combinationMode = btn.dataset.combo;
        updateComboPreview(btn.dataset.combo);
      });
    });

    // Speed slider + input sync
    const slider = document.getElementById('dash-speed-slider');
    const input  = document.getElementById('dash-speed-input');
    if (slider && input) {
      slider.addEventListener('input', () => { input.value = slider.value; updateSpeedPreview(+slider.value); });
      input.addEventListener('input',  () => { slider.value = input.value; updateSpeedPreview(+input.value); });
    }

    // Level toggles
    document.querySelectorAll('[data-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggle;
        const lvl = window.AppState.levels[0];
        if (lvl) { lvl[key] = !lvl[key]; btn.classList.toggle('on', lvl[key]); }
      });
    });

    // Heart lives picker
    document.querySelectorAll('.heart-pick').forEach(h => {
      h.addEventListener('click', () => {
        const n = +h.dataset.heart;
        document.querySelectorAll('.heart-pick').forEach((he, i) => he.classList.toggle('active', i < n));
        if (window.AppState.levels[0]) window.AppState.levels[0].lives = n;
      });
    });

    // Settings toggles
    document.querySelectorAll('[data-setting]').forEach(el => {
      const key = el.dataset.setting;
      if (el.tagName === 'BUTTON') {
        el.addEventListener('click', () => {
          window.AppState.adminSettings[key] = !window.AppState.adminSettings[key];
          el.classList.toggle('on', window.AppState.adminSettings[key]);
          if (key === 'soundEnabled') AudioEngine.setSoundEnabled(window.AppState.adminSettings[key]);
          if (key === 'musicEnabled') AudioEngine.setMusicEnabled(window.AppState.adminSettings[key]);
        });
      } else if (el.tagName === 'SELECT' || el.tagName === 'INPUT') {
        el.addEventListener('change', () => { window.AppState.adminSettings[key] = el.value; });
      }
    });

    // Quick actions
    document.querySelectorAll('[data-page-link]').forEach(btn => {
      btn.addEventListener('click', () => renderPage(btn.dataset.pageLink));
    });
    const resetBtn = document.getElementById('qa-reset');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      if (confirm('Reset all game data to defaults?')) { resetToDefaults(); saveAppData(); renderPage('dashboard'); }
    });
    const backupBtn = document.getElementById('qa-backup');
    if (backupBtn) backupBtn.addEventListener('click', () => {
      const data = JSON.stringify(window.AppState, null, 2);
      const blob = new Blob([data], {type: 'application/json'});
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'matchsort_backup.json'; a.click();
    });
  }

  function updateMiniStats() {
    const el1 = document.getElementById('mini-total-students');
    const el2 = document.getElementById('mini-total-sessions');
    const el3 = document.getElementById('mini-total-correct');
    if (el1) el1.textContent = window.AppState.students.length;
    if (el2) el2.textContent = window.AppState.sessions.length;
    if (el3) el3.textContent = getTotalCorrect();
  }

  function updateComboPreview(mode) {
    const canvas = document.getElementById('combo-preview-canvas');
    if (!canvas) return;
    const count = mode==='single'?1:mode==='two'?2:3;
    const objs = window.AppState.gameObjects.filter(o=>o.enabled).slice(0, count);
    const items = objs.map(o=>`<div class="combo-preview-obj">${o.emoji}</div>`).join('');
    canvas.innerHTML = items + '<div class="combo-preview-basket">🧺</div>';
  }

  function updateSpeedPreview(speed) {
    const preview = document.getElementById('dash-speed-preview');
    if (!preview) return;
    const lanes = preview.querySelectorAll('.speed-preview-lane');
    if (lanes[0]) lanes[0].style.setProperty('--dur1', (11-speed)*0.4+'s');
    if (lanes[1]) lanes[1].style.setProperty('--dur2', (11-speed)*0.5+'s');
    if (lanes[2]) lanes[2].style.setProperty('--dur3', (11-speed)*0.35+'s');
    preview.querySelectorAll('.speed-preview-label').forEach((el, i) => {
      const offsets = [0, 1, -1];
      el.textContent = `Speed: ${Math.max(1,Math.min(10,speed+offsets[i]))}`;
    });
  }

  return {
    init() {
      // Sidebar nav
      document.querySelectorAll('.admin-nav-item[data-page]').forEach(btn => {
        btn.addEventListener('click', () => renderPage(btn.dataset.page));
      });
      // Logout
      const logoutBtn = document.getElementById('btn-admin-logout');
      if (logoutBtn) logoutBtn.addEventListener('click', () => {
        window.AppState.admin.loggedIn = false;
        AudioEngine.startMusic();
        showScreen('screen-main-menu');
      });
      // Preview game
      const previewBtn = document.getElementById('btn-preview-game');
      if (previewBtn) previewBtn.addEventListener('click', () => {
        const firstLevel = window.AppState.levels[0];
        if (firstLevel) Game.start(firstLevel.id);
      });
      // Save settings
      const saveBtn = document.getElementById('btn-save-settings');
      if (saveBtn) saveBtn.addEventListener('click', () => {
        saveAppData();
        showSaveNotification();
      });
      // Render default page
      renderPage('dashboard');
    },
    renderPage,
  };
})();

function showSaveNotification() {
  const existing = document.querySelector('.save-notification');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'save-notification';
  el.innerHTML = '✅ Settings saved successfully!';
  document.body.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 2700);
}
