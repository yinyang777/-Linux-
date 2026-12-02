/* Growth Dashboard: XP, Ranks, Activity Heatmap, 6-Axis Radar, 12 Badges & Ctrl+K Palette (Linear Restraint Edition) */
(function () {
  "use strict";

  const ic = (name, size = 15) => window.Icons ? window.Icons.svg(name, size) : "";

  const RANKS = [
    { level: 1, title: "终端新手", minXp: 0, icon: "terminal" },
    { level: 2, title: "命令学徒", minXp: 150, icon: "compass" },
    { level: 3, title: "脚本工匠", minXp: 400, icon: "code" },
    { level: 4, title: "运维专员", minXp: 800, icon: "shield" },
    { level: 5, title: "系统架构师", minXp: 1400, icon: "cpu" },
    { level: 6, title: "内核大师", minXp: 2200, icon: "award" }
  ];

  const BADGES = [
    { id: "first-step", icon: "terminal", name: "初探终端", desc: "完成任意 1 个学习单元或学习日", check: s => (s.completedDays?.length || 0) + (s.beginnerDone?.length || 0) >= 1 },
    { id: "beginner-half", icon: "compass", name: "入门过半", desc: "通关 4 个零基础先学后答单元", check: s => (s.beginnerDone?.length || 0) >= 4 },
    { id: "beginner-all", icon: "bookOpen", name: "零基础毕业", desc: "通关全部 8 个零基础闭环课程", check: s => (s.beginnerDone?.length || 0) >= 8 },
    { id: "incident-1", icon: "alertTriangle", name: "救火队员", desc: "修复 1 个线上故障排查事故", check: s => (s.incidentsDone?.length || 0) >= 1 },
    { id: "incident-all", icon: "flame", name: "金牌救火队长", desc: "修复全部 6 个线上故障排查事故", check: s => (s.incidentsDone?.length || 0) >= 6 },
    { id: "shell-craft", icon: "code", name: "脚本工匠", desc: "在 Shell 工坊完成至少 2 次脚本校验运行", check: s => (s.shellRuns || 0) >= 2 },
    { id: "syscall-viz", icon: "cpu", name: "内核透视者", desc: "体验 C 系统调用可视化实验室", check: s => (s.syscallViews || 0) >= 2 },
    { id: "toolbox-pro", icon: "wrench", name: "效率极客", desc: "使用 Linux 实用工具箱生成配置", check: s => (s.toolboxUses || 0) >= 2 },
    { id: "flash-10", icon: "layers", name: "记忆达人", desc: "在考点闪卡中掌握 10 张以上卡片", check: s => Object.values(s.flashcards || {}).filter(v => v === "known").length >= 10 },
    { id: "streak-3", icon: "calendar", name: "持之以恒", desc: "累计活跃打卡满 3 天", check: s => Object.keys(s.activityLog || {}).length >= 3 },
    { id: "week-1", icon: "checkCircle", name: "首周达成", desc: "完成 NCRE 56 天计划中的 7 天", check: s => (s.completedDays?.length || 0) >= 7 },
    { id: "quiz-20", icon: "award", name: "刷题能手", desc: "答对 20 道以上官方题库题目", check: s => Object.values(s.questionResults || {}).flatMap(m => Object.values(m)).filter(r => r.status === "correct").length >= 20 }
  ];

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function getStore() { return window.AppStore || {}; }

  function recordActivity(points = 1, xpReason = null) {
    const s = getStore();
    s.activityLog ||= {};
    const key = todayKey();
    s.activityLog[key] = (s.activityLog[key] || 0) + points;
    if (xpReason === "shell") s.shellRuns = (s.shellRuns || 0) + 1;
    if (xpReason === "syscall") s.syscallViews = (s.syscallViews || 0) + 1;
    if (xpReason === "toolbox") s.toolboxUses = (s.toolboxUses || 0) + 1;
    if (typeof window.saveAppStore === "function") window.saveAppStore();
  }

  function computeStats(s) {
    const daysDone = s.completedDays?.length || 0;
    const beginnerDone = s.beginnerDone?.length || 0;
    const incidentsDone = s.incidentsDone?.length || 0;
    const flashKnown = Object.values(s.flashcards || {}).filter(v => v === "known").length;
    const quizCorrect = Object.values(s.questionResults || {}).flatMap(m => Object.values(m)).filter(r => r.status === "correct").length;
    const shellRuns = s.shellRuns || 0;
    const syscallViews = s.syscallViews || 0;
    const toolboxUses = s.toolboxUses || 0;

    const xp = daysDone * 30 + beginnerDone * 45 + incidentsDone * 60 + flashKnown * 10 + quizCorrect * 8 + shellRuns * 15 + syscallViews * 15 + toolboxUses * 10;
    let rank = RANKS[0];
    let nextRank = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) {
        rank = RANKS[i];
        nextRank = RANKS[i + 1] || null;
      }
    }
    const rankPct = nextRank ? Math.min(100, Math.round(((xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100)) : 100;

    const log = s.activityLog || {};
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i++) {
      const k = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      if (log[k] > 0) streak++;
      else if (i > 0) break;
      cursor.setDate(cursor.getDate() - 1);
    }

    const radar = [
      { label: "零基础入门", val: Math.min(100, Math.round((beginnerDone / 8) * 100)) },
      { label: "运维排错", val: Math.min(100, Math.round((incidentsDone / 6) * 100)) },
      { label: "Shell脚本", val: Math.min(100, Math.round(Math.min(shellRuns, 5) / 5 * 100)) },
      { label: "系统调用", val: Math.min(100, Math.round(Math.min(syscallViews, 4) / 4 * 100)) },
      { label: "考点闪卡", val: Math.min(100, Math.round((flashKnown / 22) * 100)) },
      { label: "考证刷题", val: Math.min(100, Math.round(((daysDone + quizCorrect) / 80) * 100)) }
    ];

    const unlockedBadges = BADGES.filter(b => b.check(s));
    return { xp, rank, nextRank, rankPct, streak, totalActiveDays: Object.keys(log).length, radar, unlockedBadges, daysDone, beginnerDone, incidentsDone, flashKnown, quizCorrect };
  }

  function renderHeatmapSvg(activityLog = {}) {
    const weeks = 20;
    const totalDays = weeks * 7;
    const cell = 13;
    const gap = 3;
    const today = new Date();
    const cells = [];
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const count = activityLog[key] || 0;
      const lvl = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      const idx = totalDays - 1 - i;
      const col = Math.floor(idx / 7);
      const row = idx % 7;
      cells.push(`<rect x="${col * (cell + gap)}" y="${row * (cell + gap)}" width="${cell}" height="${cell}" rx="2" class="hm-lvl-${lvl}"><title>${key}: ${count} 次学习互动</title></rect>`);
    }
    return `<svg class="heatmap-svg" viewBox="0 0 ${weeks * (cell + gap)} ${7 * (cell + gap)}" role="img" aria-label="最近 20 周学习活跃热力图">${cells.join("")}</svg>`;
  }

  function renderRadarSvg(radar) {
    const cx = 130, cy = 115, r = 76;
    const n = radar.length;
    const pt = (i, ratio) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      return [cx + Math.cos(angle) * r * ratio, cy + Math.sin(angle) * r * ratio];
    };
    const rings = [0.25, 0.5, 0.75, 1].map(ratio => `<polygon points="${radar.map((_, i) => pt(i, ratio).join(",")).join(" ")}" class="radar-grid"/>`).join("");
    const axes = radar.map((item, i) => {
      const [x, y] = pt(i, 1);
      const [lx, ly] = pt(i, 1.24);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="radar-axis"/><text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" class="radar-label">${escapeHtml(item.label)}</text>`;
    }).join("");
    const dataPts = radar.map((item, i) => pt(i, Math.max(0.08, item.val / 100)).join(",")).join(" ");
    return `<svg class="radar-svg" viewBox="0 0 260 230" role="img" aria-label="六维能力掌握度雷达图">${rings}${axes}<polygon points="${dataPts}" class="radar-area"/></svg>`;
  }

  function renderDashboard(mainEl, days) {
    const s = getStore();
    const st = computeStats(s);
    const recent = Math.min(56, Math.max(1, s.recentDay || 1));

    mainEl.innerHTML = `
      <header class="dash-header">
        <div>
          <h1>Linux 实战学习工作台</h1>
          <p>先学后答闭环微课、真实故障排错、Shell 工坊、C 系统调用可视化与 NCRE 三级 56 天计划。</p>
        </div>
        <div class="button-row">
          <button class="button" data-open-day="${recent}">继续 Day ${String(recent).padStart(2, "0")} ${ic("arrowRight", 14)}</button>
          <button class="button button-outline" data-route="beginner">零基础闭环</button>
        </div>
      </header>

      <section class="rank-strip" aria-label="当前成长进度">
        <div class="rank-strip-left">
          <div class="rank-icon-box">${ic(st.rank.icon, 18)}</div>
          <div class="rank-strip-meta">
            <strong>Lv.${st.rank.level} ${escapeHtml(st.rank.title)}</strong>
            <span>${st.nextRank ? `距 Lv.${st.nextRank.level} ${st.nextRank.title} 还需 ${st.nextRank.minXp - st.xp} XP` : "已达成最高段位"}</span>
          </div>
        </div>
        <div class="rank-strip-bar">
          <div class="progress-track"><div class="progress-fill" style="width:${st.rankPct}%"></div></div>
        </div>
        <div class="rank-strip-stats">
          <span><b>${st.xp}</b> XP</span>
          <span>${ic("flame", 14)} <b>${st.streak}</b> 天连击</span>
        </div>
      </section>

      <section class="stat-grid">
        <div class="stat-card"><span>零基础闭环</span><strong>${st.beginnerDone}/8</strong><small>先学 · 后答 · 实操</small></div>
        <div class="stat-card"><span>故障排错</span><strong>${st.incidentsDone}/6</strong><small>线上事故模拟</small></div>
        <div class="stat-card"><span>NCRE 56天</span><strong>${st.daysDone}/56</strong><small>每日同步学习</small></div>
        <div class="stat-card"><span>已解锁徽章</span><strong>${st.unlockedBadges.length}/${BADGES.length}</strong><small><a href="#badges">查看全部徽章</a></small></div>
      </section>

      <section class="growth-charts-grid">
        <div class="card">
          <div class="section-title">
            <h2>学习活跃记录（近 20 周）</h2>
            <span class="small muted">累计活跃 ${st.totalActiveDays} 天</span>
          </div>
          <div class="heatmap-wrap">${renderHeatmapSvg(s.activityLog)}</div>
          <div class="hm-legend small muted">
            <span>少</span><i class="hm-lvl-0"></i><i class="hm-lvl-1"></i><i class="hm-lvl-2"></i><i class="hm-lvl-3"></i><i class="hm-lvl-4"></i><span>多</span>
          </div>
        </div>
        <div class="card">
          <div class="section-title"><h2>六维掌握度</h2></div>
          <div class="radar-wrap">${renderRadarSvg(st.radar)}</div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-title">
          <h2>实战与工具模块</h2>
          <button class="button button-ghost button-small" id="open-palette-inline">${ic("search", 13)} 全局搜索</button>
        </div>
        <div class="module-cards-grid">
          <button class="module-card" data-route="beginner">
            <div class="module-card-head">${ic("compass", 15)} <span>零基础先学后答</span></div>
            <small>8 关图文微课、随堂测验与终端实操闭环</small>
          </button>
          <button class="module-card" data-route="incidents">
            <div class="module-card-head">${ic("alertTriangle", 15)} <span>故障排查挑战</span></div>
            <small>磁盘满载、端口占用、私钥权限与悬空链接排错</small>
          </button>
          <button class="module-card" data-route="shell">
            <div class="module-card-head">${ic("code", 15)} <span>Shell 脚本工坊</span></div>
            <small>高频脚本模板、静态语法检查与模拟跟踪运行</small>
          </button>
          <button class="module-card" data-route="syscall-viz">
            <div class="module-card-head">${ic("cpu", 15)} <span>系统调用可视化</span></div>
            <small>fork、pipe、文件描述符表与 SIGTERM 交互图解</small>
          </button>
          <button class="module-card" data-route="toolbox">
            <div class="module-card-head">${ic("wrench", 15)} <span>Linux 实用工具箱</span></div>
            <small>Crontab、Systemd 配置生成与 grep 正则测试</small>
          </button>
          <button class="module-card" data-route="lab">
            <div class="module-card-head">${ic("terminal", 15)} <span>终端实操室</span></div>
            <small>内置模拟终端、Mini-VI、Mini-GDB 与综合题 51</small>
          </button>
        </div>
      </section>
    `;

    mainEl.querySelector("#open-palette-inline")?.addEventListener("click", () => openCommandPalette(days));
  }

  function renderBadgesPage(mainEl) {
    const s = getStore();
    const st = computeStats(s);
    mainEl.innerHTML = `
      <div class="page-heading">
        <div>
          <h1>成就与段位</h1>
          <p>每一次完成讲义、终端实操、故障排查与刷题都会累计 XP 并解锁对应徽章。</p>
        </div>
        <div class="heading-actions"><span class="status-pill done">Lv.${st.rank.level} ${escapeHtml(st.rank.title)} · ${st.xp} XP</span></div>
      </div>

      <section class="card" style="margin-bottom:20px">
        <h3>段位晋升路径</h3>
        <div class="rank-ladder">
          ${RANKS.map(r => `<div class="ladder-step ${st.xp >= r.minXp ? "reached" : ""}">${ic(r.icon, 18)}<strong>Lv.${r.level} ${r.title}</strong><small>${r.minXp} XP</small></div>`).join("")}
        </div>
      </section>

      <div class="badges-grid">
        ${BADGES.map(b => {
          const unlocked = b.check(s);
          return `<div class="badge-card ${unlocked ? "unlocked" : "locked"}">
            <div class="badge-icon">${ic(b.icon, 16)}</div>
            <div>
              <strong style="font-size:13.5px">${escapeHtml(b.name)}</strong>
              <p class="small muted" style="margin:3px 0 0">${escapeHtml(b.desc)}</p>
            </div>
            <span class="badge-state">${unlocked ? "已解锁" : "未解锁"}</span>
          </div>`;
        }).join("")}
      </div>
    `;
  }

  function openCommandPalette(days = []) {
    let overlay = document.querySelector("#cmd-palette-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "cmd-palette-overlay";
      overlay.className = "palette-overlay";
      overlay.innerHTML = `
        <div class="palette-box">
          <div class="palette-input-wrap">
            ${ic("search", 15)}
            <input type="text" id="palette-input" placeholder="搜索课程、Day 01～56、故障排查、crontab、chmod、fork…" autocomplete="off">
            <button type="button" class="icon-btn" id="palette-close-btn" title="关闭 (ESC)" aria-label="关闭搜索">${ic("x", 15)}</button>
          </div>
          <div class="palette-list" id="palette-list"></div>
        </div>
      `;
      document.body.appendChild(overlay);
      overlay.addEventListener("click", e => { if (e.target === overlay) overlay.classList.remove("open"); });
      overlay.querySelector("#palette-close-btn")?.addEventListener("click", () => overlay.classList.remove("open"));
    }

    const staticItems = [
      { title: "成长仪表盘", cat: "概览", route: "dashboard" },
      { title: "成就与段位", cat: "概览", route: "badges" },
      { title: "零基础先学后答闭环课程（8 关）", cat: "课程", route: "beginner" },
      { title: "NCRE 56 天备考计划", cat: "课程", route: "days" },
      { title: "官方题库（52 题）", cat: "考证", route: "practice" },
      { title: "120 分钟全真模拟", cat: "考证", route: "mock" },
      { title: "高频考点闪卡", cat: "课程", route: "flashcards" },
      { title: "错题本", cat: "考证", route: "mistakes" },
      { title: "终端实操室（Mini-VI / GDB / 综合题 51）", cat: "实验室", route: "lab" },
      { title: "故障排查挑战（6 大事故）", cat: "实验室", route: "incidents" },
      { title: "Shell 脚本工坊", cat: "实验室", route: "shell" },
      { title: "C 系统调用可视化（fork / pipe / SIGTERM）", cat: "实验室", route: "syscall-viz" },
      { title: "Linux 实用工具箱（crontab / systemd / 正则）", cat: "工具", route: "toolbox" },
      { title: "权限计算与系统调用代码补全", cat: "工具", route: "tools" },
      { title: "命令与资料速查", cat: "工具", route: "references" }
    ];
    const dayItems = (days || []).map(d => ({
      title: `Day ${String(d.number).padStart(2, "0")} · ${d.title}`,
      cat: "56 天计划",
      route: `day/${d.number}`
    }));
    const allItems = [...staticItems, ...dayItems];

    const input = overlay.querySelector("#palette-input");
    const listEl = overlay.querySelector("#palette-list");

    const draw = (q = "") => {
      const kw = q.trim().toLowerCase();
      const filtered = kw ? allItems.filter(it => (it.title + " " + it.cat).toLowerCase().includes(kw)).slice(0, 14) : allItems.slice(0, 12);
      listEl.innerHTML = filtered.length
        ? filtered.map(it => `<button class="palette-item" data-pal-route="${escapeHtml(it.route)}"><span class="pal-cat">${escapeHtml(it.cat)}</span><strong>${escapeHtml(it.title)}</strong></button>`).join("")
        : `<div class="palette-empty">未找到与 “${escapeHtml(q)}” 匹配的内容</div>`;
      listEl.querySelectorAll("[data-pal-route]").forEach(btn => {
        btn.addEventListener("click", () => {
          overlay.classList.remove("open");
          location.hash = btn.dataset.palRoute;
        });
      });
    };

    overlay.classList.add("open");
    input.value = "";
    draw("");
    setTimeout(() => input.focus(), 20);
    input.oninput = () => draw(input.value);
    input.onkeydown = e => {
      if (e.key === "Escape") overlay.classList.remove("open");
      if (e.key === "Enter") listEl.querySelector("[data-pal-route]")?.click();
    };
  }

  window.GrowthSystem = {
    recordActivity,
    computeStats,
    renderDashboard,
    renderBadgesPage,
    openCommandPalette
  };
})();
