const main = document.querySelector("#main-content");
const dialog = document.querySelector("#help-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector("#dialog-content");
const STORAGE_KEY = "ncre-linux-study-v1";
const sectionNames = { choice: "选择题", fill: "填空题", comprehensive: "综合题" };
const quizConfigs = {
  choice1: { title: "官方选择题 1～20", short: "选择 1～20", filter: q => q.section === "choice" && q.number <= 20, minutes: 25 },
  choice2: { title: "官方选择题 21～40", short: "选择 21～40", filter: q => q.section === "choice" && q.number > 20, minutes: 25 },
  fill: { title: "官方填空题 41～50", short: "填空 41～50", filter: q => q.section === "fill", minutes: 20 },
  comprehensive: { title: "官方综合题 51～52", short: "综合 51～52", filter: q => q.section === "comprehensive", minutes: 50 },
  all: { title: "官方样题完整练习", short: "完整练习", filter: () => true, minutes: 120 },
  mock: { title: "120 分钟全真模拟", short: "全真模拟", filter: () => true, minutes: 120 }
};

let days = [];
let questions = [];
let staticBundle = null;
let currentDay = null;
let currentQuiz = null;
let mistakeFilter = "all";
let timerId = null;
let renderToken = 0;
let toastTimer;
let store = loadStore();

function defaultStore() {
  return {
    version: 1,
    drafts: {},
    dailyResults: {},
    completedDays: [],
    questionDrafts: {},
    questionResults: {},
    mistakes: {},
    recentDay: 1,
    guideSeen: false,
    mock: null
  };
}

function loadStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return saved && saved.version === 1 ? { ...defaultStore(), ...saved } : defaultStore();
  } catch {
    return defaultStore();
  }
}

let syncTimer = null;

function saveStore() {
  window.AppStore = store;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    toast("浏览器存储空间不足，请使用“导出进度”备份。");
  }
  clearTimeout(syncTimer);
  if (!staticBundle) {
    syncTimer = setTimeout(() => {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(store)
      }).catch(() => {});
    }, 500);
  }
  updateMistakeCount();
}
window.AppStore = store;
window.saveAppStore = saveStore;

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
}

function renderInline(text) {
  let result = escapeHtml(text);
  result = result.replace(/`([^`]+)`/g, "<code>$1</code>");
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    if (/^https?:\/\//.test(url)) return `<a href="${url}" target="_blank" rel="noreferrer">${label}</a>`;
    return `<a href="#days">${label}</a>`;
  });
  return result;
}

function renderMarkdown(markdown) {
  const lines = String(markdown || "").replace(/\r/g, "").split("\n");
  const output = [];
  let index = 0;
  let listType = null;
  const closeList = () => {
    if (listType) output.push(`</${listType}>`);
    listType = null;
  };
  while (index < lines.length) {
    const line = lines[index];
    if (line.startsWith("```")) {
      closeList();
      const language = line.slice(3).trim();
      const code = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith("```")) code.push(lines[index++]);
      output.push(`<pre data-language="${escapeHtml(language)}"><code>${escapeHtml(code.join("\n"))}</code></pre>`);
    } else if (/^\|.*\|$/.test(line) && /^\|[\s:|-]+\|$/.test(lines[index + 1] || "")) {
      closeList();
      const headers = line.slice(1, -1).split("|");
      index += 2;
      const rows = [];
      while (index < lines.length && /^\|.*\|$/.test(lines[index])) {
        rows.push(lines[index].slice(1, -1).split("|"));
        index += 1;
      }
      output.push(`<table><thead><tr>${headers.map(cell => `<th>${renderInline(cell)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${renderInline(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    } else if (/^#{1,3}\s/.test(line)) {
      closeList();
      const level = line.match(/^#+/)[0].length;
      output.push(`<h${level}>${renderInline(line.replace(/^#{1,3}\s/, ""))}</h${level}>`);
    } else if (/^>\s?/.test(line)) {
      closeList();
      output.push(`<blockquote>${renderInline(line.replace(/^>\s?/, ""))}</blockquote>`);
    } else if (/^---+$/.test(line.trim())) {
      closeList();
      output.push("<hr>");
    } else if (/^[-*]\s+/.test(line)) {
      if (listType !== "ul") { closeList(); output.push("<ul>"); listType = "ul"; }
      output.push(`<li>${renderInline(line.replace(/^[-*]\s+/, ""))}</li>`);
    } else if (/^\d+\.\s+/.test(line)) {
      if (listType !== "ol") { closeList(); output.push("<ol>"); listType = "ol"; }
      output.push(`<li>${renderInline(line.replace(/^\d+\.\s+/, ""))}</li>`);
    } else if (!line.trim()) {
      closeList();
    } else {
      closeList();
      output.push(`<p>${renderInline(line)}</p>`);
    }
    index += 1;
  }
  closeList();
  return `<div class="markdown">${output.join("")}</div>`;
}

function parseExercises(markdown) {
  const lines = String(markdown).split("\n");
  const items = [];
  let current = null;
  for (const line of lines) {
    if (/^##\s+完成标准/.test(line)) break;
    const match = line.match(/^(\d+)\.\s+(.*)$/);
    if (match) {
      current = { number: Number(match[1]), text: match[2] };
      items.push(current);
    } else if (current && line.trim() && !line.startsWith("#") && !line.startsWith(">")) {
      current.text += `\n${line.trim()}`;
    }
  }
  const completion = markdown.split(/##\s+完成标准/)[1]?.trim() || "";
  return { items, completion };
}

function go(route) {
  if (location.hash === `#${route}`) renderRoute();
  else location.hash = route;
}

function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2600);
}
window.showToast = toast;

function openDialog(title, content, eyebrow = "学习辅助") {
  dialogTitle.textContent = title;
  document.querySelector("#dialog-eyebrow").textContent = eyebrow;
  dialogContent.innerHTML = content;
  if (!dialog.open) dialog.showModal();
}

function closeDialog() {
  if (dialog.open) dialog.close();
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("已复制，请到 Linux 终端粘贴并核对。");
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    toast("已复制。");
  }
}

function updateMistakeCount() {
  document.querySelector("#mistake-count").textContent = Object.keys(store.mistakes).length;
}

function setActiveNav(route) {
  const active = route.startsWith("day/") ? "days" : route.startsWith("quiz") ? (route.includes("mock") ? "mock" : "practice") : route;
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.route === active));
}

async function renderRoute() {
  clearInterval(timerId);
  window.LinuxLab?.clearListener?.();
  const route = location.hash.replace(/^#/, "") || "dashboard";
  setActiveNav(route);
  window.scrollTo(0, 0);
  if (route === "dashboard") {
    if (window.GrowthSystem) window.GrowthSystem.renderDashboard(main, days);
    else renderDashboard();
  }
  else if (route === "badges") window.GrowthSystem?.renderBadgesPage(main);
  else if (route === "beginner") window.BeginnerTrack?.renderPage(main);
  else if (route === "incidents") window.IncidentsLab?.renderPage(main);
  else if (route === "shell") window.ShellWorkshop?.renderPage(main);
  else if (route === "syscall-viz") window.SyscallViz?.renderPage(main);
  else if (route === "toolbox") window.LinuxToolbox?.renderPage(main);
  else if (route === "days") renderDays();
  else if (route === "lab") window.LinuxLab?.renderLabPage(main);
  else if (route === "flashcards") window.InteractiveTools?.renderFlashcardsPage(main);
  else if (route === "tools") window.InteractiveTools?.renderToolsPage(main);
  else if (route === "practice") renderPractice();
  else if (route === "mock") renderMockIntro();
  else if (route === "mistakes") renderMistakes();
  else if (route === "references") renderReferences();
  else if (/^day\/\d+/.test(route)) await renderDayRoute(Number(route.split("/")[1]));
  else if (route.startsWith("quiz/")) renderQuizRoute(route.split("/").slice(1));
  else go("dashboard");
}

function renderDashboard() {
  currentDay = null;
  const completed = store.completedDays.length;
  const recent = Math.min(56, Math.max(1, store.recentDay || 1));
  const results = Object.values(store.questionResults).flatMap(mode => Object.values(mode));
  const correct = results.filter(result => result.status === "correct").length;
  const accuracy = results.length ? Math.round(correct / results.length * 100) : 0;
  const weeks = Array.from({ length: 8 }, (_, index) => {
    const start = index * 7 + 1;
    const end = start + 6;
    const done = days.slice(start - 1, end).filter(day => store.completedDays.includes(day.number)).length;
    return `<button class="week-card" data-week="${index + 1}"><strong>第 ${index + 1} 周</strong><span>Day ${String(start).padStart(2, "0")}～${end} · 已完成 ${done}/7</span><div class="progress-track"><div class="progress-fill" style="width:${done / 7 * 100}%"></div></div></button>`;
  }).join("");
  main.innerHTML = `
    <section class="hero">
      <div><span class="eyebrow">NCRE 三级 Linux 应用与开发技术</span><h1>把 56 天资料，变成每天能完成的一步。</h1><p>读讲义、内置 Linux 终端实操、交互闪卡与系统调用演练、官方题库自动批改。进度自动同步到本地。</p><div class="button-row"><button class="button" data-open-day="${recent}">继续 Day ${String(recent).padStart(2, "0")}</button><button class="button button-secondary" data-route="lab">进入终端实操室</button><button class="button button-outline" data-route="practice">官方题练习</button></div></div>
      <div class="hero-side"><span>56 天总进度</span><strong>${completed} / 56 天</strong><div class="progress-track"><div class="progress-fill" style="width:${completed / 56 * 100}%"></div></div><span>${completed ? `已完成 ${Math.round(completed / 56 * 100)}%，保持节奏。` : "从 Day 01 开始，先完成环境诊断。"}</span></div>
    </section>
    <section class="stat-grid">
      <div class="stat-card"><span>已完成</span><strong>${completed}</strong><small>天学习任务</small></div>
      <div class="stat-card"><span>客观题批改</span><strong>${results.length}</strong><small>题次记录</small></div>
      <div class="stat-card"><span>完全正确率</span><strong>${accuracy}%</strong><small>按已批改题次计算</small></div>
      <div class="stat-card"><span>待复习错题</span><strong>${Object.keys(store.mistakes).length}</strong><small>点击左侧错题本复习</small></div>
    </section>
    <section class="section-block"><div class="section-title"><h2>八周学习路径</h2><button class="button button-outline button-small" data-route="days">查看全部 56 天</button></div><div class="week-grid">${weeks}</div></section>
    <section class="section-block card"><div class="section-title"><div><h2>今天怎么使用</h2><p>不需要一次学完，按顺序完成即可。</p></div></div><ol class="guide-steps"><li><strong>先读“今日学习”</strong><br><span class="muted">了解目标和核心讲义，不急着看答案。</span></li><li><strong>在“独立作答”中写下命令、代码或思路</strong><br><span class="muted">卡住点“提示我”；不知道终端怎么做就点“怎么操作”。</span></li><li><strong>点击“批改答案”，再针对缺失点修订</strong><br><span class="muted">客观题自动判分；实操题检查关键点；开放题按参考答案自评。</span></li></ol></section>`;
}

function renderDays() {
  currentDay = null;
  main.innerHTML = `
    <div class="page-heading"><div><span class="eyebrow">56 DAY PLAN</span><h1>56 天学习计划</h1><p>点击任意一天进入。草稿和完成状态会自动保存。</p></div><div class="heading-actions"><button class="button button-outline" data-export>导出进度</button><button class="button button-outline" data-import>导入进度</button></div></div>
    <div class="day-grid">${days.map(day => {
      const completed = store.completedDays.includes(day.number);
      return `<button class="day-card ${completed ? "completed" : ""}" data-open-day="${day.number}"><span class="day-number">DAY ${String(day.number).padStart(2, "0")}</span>${completed ? '<span class="day-status">已完成</span>' : ""}<strong>${escapeHtml(day.title)}</strong><span>学习 · 练习 · 批改</span></button>`;
    }).join("")}</div>`;
}

async function renderDayRoute(number) {
  const token = ++renderToken;
  main.innerHTML = '<div class="loading-panel"><span class="loader"></span><p>正在读取本日资料…</p></div>';
  try {
    let data;
    if (staticBundle) {
      data = staticBundle.dayDetails[String(number)];
      if (!data) throw new Error("学习日不存在");
    } else {
      const response = await fetch(`/api/day/${number}`);
      data = await response.json();
      if (!response.ok) throw new Error(data.error);
    }
    if (token !== renderToken) return;
    currentDay = { ...data, tab: currentDay?.number === number ? currentDay.tab : "lesson" };
    store.recentDay = number;
    saveStore();
    renderDay();
  } catch (error) {
    main.innerHTML = `<div class="empty-state card"><h2>本日资料读取失败</h2><p>${escapeHtml(error.message)}</p><button class="button" data-route="days">返回 56 天计划</button></div>`;
  }
}

function renderDay() {
  const day = currentDay;
  if (!day) return;
  const parsed = parseExercises(day.exercises);
  const completed = store.completedDays.includes(day.number);
  const previous = Math.max(1, day.number - 1);
  const next = Math.min(56, day.number + 1);
  const lessonAddon = window.DailyCompanion?.renderLessonAddon?.(day.number) || "";
  const asideCards = window.DailyCompanion?.renderAsideCards?.(day.number) || "";
  const tabBody = day.tab === "lesson"
    ? `<section class="card">${renderMarkdown(day.lesson)}${lessonAddon}</section><div class="button-row" style="margin-top:16px"><button class="button" data-day-tab="quiz">学完了，做「本日配套题库」→</button><button class="button button-secondary" data-day-tab="practice">直接去「实操作答」</button></div>`
    : day.tab === "quiz"
      ? (window.DailyCompanion?.renderQuizTab?.(day.number, questions) || '<section class="card">正在加载题库…</section>')
      : day.tab === "answers"
        ? `<section class="card"><div class="result-box partial"><strong>先尝试，再核对</strong>参考答案用于检查思路，命令和代码不要求逐字一致。</div>${renderMarkdown(day.answers)}</section>`
        : renderDailyPractice(day, parsed);

  main.innerHTML = `
    <div class="page-heading"><div><span class="eyebrow">DAY ${String(day.number).padStart(2, "0")} / 56</span><h1>${escapeHtml(day.title)}</h1><p>${completed ? "本日已标记完成，仍可随时重做。" : "推荐流程：先读完整讲义 → 做配套题库 → 实操作答 → 核对参考答案。"}</p></div><div class="heading-actions"><button class="button button-outline" data-open-day="${previous}" ${day.number === 1 ? "disabled" : ""}>上一天</button><button class="button button-outline" data-open-day="${next}" ${day.number === 56 ? "disabled" : ""}>下一天</button></div></div>
    <div class="day-layout"><div class="day-content">
      <div class="tab-list" role="tablist">
        <button class="tab-button ${day.tab === "lesson" ? "active" : ""}" data-day-tab="lesson">今日完整讲义</button>
        <button class="tab-button ${day.tab === "quiz" ? "active" : ""}" data-day-tab="quiz">本日配套题库</button>
        <button class="tab-button ${day.tab === "practice" ? "active" : ""}" data-day-tab="practice">实操作答</button>
        <button class="tab-button ${day.tab === "answers" ? "active" : ""}" data-day-tab="answers">参考答案</button>
      </div>
      <div id="day-tab-content">${tabBody}</div>
    </div><aside class="day-aside"><div class="card"><h3>本日工具</h3><p class="small muted">打开内置终端随时验证本日命令，无需离开当前页面。</p><button class="button" onclick="window.LinuxLab?.openDrawer()" style="width:100%;margin-bottom:8px">${window.Icons?.svg("terminal", 14) || ""} 打开快捷终端</button><button class="button button-secondary" data-guide style="width:100%">使用说明</button><hr><p class="small"><strong>完成状态</strong><br>${completed ? "已完成" : "未完成"}</p><button class="button ${completed ? "button-outline" : ""}" data-complete-day="${day.number}" style="width:100%">${completed ? "取消完成标记" : "标记本日完成"}</button></div>${asideCards}</aside></div>`;

  window.DailyCompanion?.bindEvents?.(main, day.number, questions, renderDay);
}

function renderDailyPractice(day, parsed) {
  return `${parsed.items.map(item => {
    const key = dailyKey(day.number, item.number);
    const result = store.dailyResults[key];
    return `<section class="card exercise-card"><span class="exercise-number">练习 ${item.number}</span><div class="exercise-prompt">${renderInline(item.text)}</div><label class="small muted" for="${key}">写下你的命令、代码或回答（自动保存）</label><textarea class="answer-input" id="${key}" data-daily-draft="${key}" placeholder="在这里独立作答，不要只写“已完成”……">${escapeHtml(store.drafts[key] || "")}</textarea><div class="button-row exercise-actions"><button class="button" data-grade-daily="${item.number}">批改答案</button><button class="button button-secondary" data-hint-daily="${item.number}">提示我</button><button class="button button-outline" data-operation-daily="${item.number}">怎么操作</button></div>${result ? renderDailyResult(result) : ""}</section>`;
  }).join("")}<section class="card completion-box"><h3>本日完成标准</h3>${renderMarkdown(parsed.completion)}<p class="small muted">完成实操后，请保留命令、代码或输出记录，再标记本日完成。</p></section><details class="card reference-details"><summary>全部做完后，展开参考答案</summary>${renderMarkdown(day.answers)}</details>`;
}

function dailyKey(day, item) {
  return `day-${day}-item-${item}`;
}

function renderDailyResult(result) {
  const className = result.status === "correct" ? "correct" : result.status === "partial" ? "partial" : result.status === "wrong" ? "wrong" : "";
  return `<div class="result-box ${className}"><strong>${escapeHtml(result.title)}</strong>${result.checks ? `<ul class="check-list">${result.checks.map(check => `<li class="${check.met ? "met" : "missing"}">${check.met ? "已覆盖" : "待补充"}：${escapeHtml(check.label)}</li>`).join("")}</ul><p class="small mb-0">这是关键点辅助检查，不等同于 Linux 实际运行结果。请结合参考答案和终端输出核对。</p>` : `<p>本题适合结合实际操作和参考答案人工核对。请诚实选择自评结果。</p><div class="button-row"><button class="button button-small button-secondary" data-self-daily="${result.item}" data-self-result="correct">我已掌握</button><button class="button button-small button-outline" data-self-daily="${result.item}" data-self-result="wrong">仍需复习</button></div>`}</div>`;
}

function gradeDaily(itemNumber) {
  const key = dailyKey(currentDay.number, itemNumber);
  const answer = (store.drafts[key] || "").trim();
  if (!answer) { toast("请先写下答案，再点击批改。"); return; }
  const rules = window.DAILY_RULES?.[currentDay.number]?.[itemNumber];
  let result;
  if (!rules) {
    result = { status: "manual", title: "建议人工核对", item: itemNumber, updatedAt: Date.now() };
  } else {
    const normalized = answer.toLowerCase().replace(/\s+/g, " ");
    const checks = rules.map(([label, alternatives]) => ({ label, met: alternatives.some(value => normalized.includes(value.toLowerCase())) }));
    const met = checks.filter(check => check.met).length;
    const status = met === checks.length ? "correct" : met ? "partial" : "wrong";
    result = { status, title: status === "correct" ? `关键点已覆盖（${met}/${checks.length}）` : status === "partial" ? `部分正确（已覆盖 ${met}/${checks.length} 个关键点）` : "暂未检出关键步骤，请对照提示补充", checks, item: itemNumber, updatedAt: Date.now() };
    updateDailyMistake(currentDay.number, itemNumber, status);
  }
  store.dailyResults[key] = result;
  saveStore();
  renderDay();
  document.querySelector(`#${key}`)?.focus();
}

function selfGradeDaily(itemNumber, status) {
  const key = dailyKey(currentDay.number, itemNumber);
  store.dailyResults[key] = { status, title: status === "correct" ? "自评：我已掌握" : "自评：仍需复习", item: itemNumber, updatedAt: Date.now() };
  updateDailyMistake(currentDay.number, itemNumber, status);
  saveStore();
  renderDay();
}

function updateDailyMistake(day, item, status) {
  const id = `daily-${day}-${item}`;
  if (status === "correct") delete store.mistakes[id];
  else store.mistakes[id] = { id, kind: "daily", day, number: item, title: `Day ${String(day).padStart(2, "0")} · 练习 ${item}`, addedAt: Date.now(), reason: "待分类" };
}

function showDailyHint(itemNumber) {
  const item = parseExercises(currentDay.exercises).items.find(entry => entry.number === itemNumber);
  let level = 0;
  const hints = dailyHintLevels(currentDay, item);
  const draw = () => {
    openDialog(`Day ${String(currentDay.number).padStart(2, "0")} 练习 ${itemNumber} · 分层提示`, `<p class="muted mt-0">每次只多看一层，先尝试再继续。</p><div class="hint-dots">${hints.map((_, i) => `<span class="${i <= level ? "active" : ""}"></span>`).join("")}</div><div class="hint-level"><strong>第 ${level + 1} 层</strong><p>${renderInline(hints[level])}</p></div><div class="button-row">${level > 0 ? '<button class="button button-outline" id="hint-previous">上一层</button>' : ""}${level < hints.length - 1 ? '<button class="button" id="hint-next">我还想再提示一点</button>' : '<button class="button button-secondary" id="hint-done">看完，返回修改答案</button>'}</div>`, "提示我");
    document.querySelector("#hint-next")?.addEventListener("click", () => { level += 1; draw(); });
    document.querySelector("#hint-previous")?.addEventListener("click", () => { level -= 1; draw(); });
    document.querySelector("#hint-done")?.addEventListener("click", closeDialog);
  };
  draw();
}

function dailyHintLevels(day, item) {
  const text = item.text;
  const concept = text.includes("Shell") || text.includes("脚本") ? "先分清输入、变量、条件、循环和输出，不要急着写完整脚本。" : text.includes("C") || /open|fork|pipe|wait|read|write/.test(text) ? "先写清系统调用的参数、成功返回值和失败返回值，再补错误处理。" : text.includes("官方样题") ? "先闭卷作答并标记不确定项，再到“官方题库”完成对应题号，最后比较两次结果。" : "先圈出题目要求的动作、对象和验证方式，每一步只解决一个要求。";
  const steps = text.includes("创建") || text.includes("目录") ? "按“进入练习目录 → 写创建命令 → 用 ls 或 find 验证”的顺序操作。" : text.includes("脚本") ? "先写最小可运行版本，再逐个增加分支、计数或输入检查，每一步都用 bash -n 检查。" : /fork|pipe|wait|open|read|write/.test(text) ? "先画进程或文件描述符关系图，再写主流程，最后补 perror、close 和 wait。" : "把答案分成“命令或概念”“关键参数”“如何验证”三行，缺哪行就补哪行。";
  const reference = day.answers.replace(/```[\s\S]*?```/g, "（代码骨架请展开本日参考答案查看）").split("\n").find(line => new RegExp(`^${item.number}\\.`).test(line));
  return [concept, steps, reference ? `对应参考要点：${reference.replace(/^\d+\.\s*/, "")}` : "参考答案中可能没有唯一写法。展开页面底部参考答案，只核对本题相关要点，再返回修改。"];
}

function showDailyOperation(itemNumber) {
  const item = parseExercises(currentDay.exercises).items.find(entry => entry.number === itemNumber);
  const folder = `~/ncre-linux/day${String(currentDay.number).padStart(2, "0")}`;
  const setup = `mkdir -p ${folder}\ncd ${folder}`;
  openDialog(`练习 ${itemNumber} · Linux 操作步骤`, `<p><strong>题目：</strong>${renderInline(item.text)}</p><ol class="guide-steps"><li><strong>打开 Linux 终端</strong><br>Windows 可打开 WSL2＋Ubuntu；已有虚拟机或双系统则直接使用。</li><li><strong>建立本日练习目录</strong><br>复制下面两行到终端执行：<pre class="code-block">${escapeHtml(setup)}</pre><button class="button button-small button-outline" data-copy="${escapeHtml(setup)}">复制目录命令</button></li><li><strong>按题目独立完成操作</strong><br>命令写在文件中时，注意保存；Shell 脚本可用 <code>bash -n 文件名</code> 检查语法，C 程序用 <code>gcc -Wall -g 文件名.c -o 程序名</code> 编译。</li><li><strong>留下验证记录</strong><br>把实际命令、关键输出或报错粘贴回本题输入框。远程操作不要连接陌生服务器，可用本地步骤替代。</li></ol><div class="result-box partial"><strong>常见错误</strong>路径没切换、权限不足、把 <code>&gt;</code> 和 <code>&gt;&gt;</code> 写反、Makefile 命令行没用 Tab、忘记检查系统调用返回值。</div>`, "怎么操作");
}

function renderPractice() {
  currentQuiz = null;
  const cards = [
    ["choice1", "01～20", "25 分钟 · 20 分", "Linux 基础、命令、权限、进程与网络。"],
    ["choice2", "21～40", "25 分钟 · 20 分", "网络、服务、vi、Emacs、SSH、开发工具与系统调用。"],
    ["fill", "41～50", "20 分钟 · 20 分", "逐空自动批改，检查命令和关键概念。"],
    ["comprehensive", "51～52", "50 分钟 · 40 分", "综合命令流程与 Shell 猜数字脚本。"],
    ["all", "01～52", "完整练习 · 100 分", "不计时完整练习，可逐题批改，也可最后交卷。"]
  ];
  main.innerHTML = `<div class="page-heading"><div><span class="eyebrow">OFFICIAL QUESTION BANK</span><h1>官方样题自动批改</h1><p>题面与答案依据本目录 2026 年官方 PDF。练习模式可逐题查看解析。</p></div><a class="button button-outline" href="/api/document/sample" target="_blank">查看官方 PDF</a></div><div class="practice-grid">${cards.map(([mode, big, meta, description]) => `<button class="practice-card" data-start-quiz="${mode}"><span class="big">${big}</span><strong>${quizConfigs[mode].title}</strong><p>${description}</p><span>${meta}</span></button>`).join("")}</div><section class="card section-block"><h2>批改规则</h2><p>选择题每题 1 分；填空题共 20 分；综合题每空 2 分。命令会忽略首尾空格，部分写法允许常见等价形式。留空会标为未作答，模拟模式交卷前不显示答案。</p></section>`;
}

function startQuiz(mode) {
  const config = quizConfigs[mode];
  if (!config) return;
  const ids = questions.filter(config.filter).map(question => question.id);
  currentQuiz = { mode, ids, index: 0, summary: null, submitted: false };
  go(`quiz/${mode}`);
}

function renderQuizRoute(parts) {
  const mode = parts[0];
  if (mode === "review") {
    const id = parts[1];
    if (!questions.some(question => question.id === id)) return go("mistakes");
    currentQuiz = { mode: `review-${id}`, ids: [id], index: 0, summary: null, submitted: false, review: true };
  } else {
    if (!quizConfigs[mode]) return go("practice");
    if (mode === "mock" && !store.mock?.startedAt) return go("mock");
    if (!currentQuiz || currentQuiz.mode !== mode) {
      currentQuiz = { mode, ids: questions.filter(quizConfigs[mode].filter).map(question => question.id), index: 0, summary: mode === "mock" ? store.mock?.summary || null : null, submitted: mode === "mock" ? Boolean(store.mock?.submitted) : false };
    }
  }
  renderQuiz();
}

function quizAnswers(mode = currentQuiz.mode) {
  store.questionDrafts[mode] ||= {};
  return store.questionDrafts[mode];
}

function quizResults(mode = currentQuiz.mode) {
  store.questionResults[mode] ||= {};
  return store.questionResults[mode];
}

function currentQuestion() {
  return questions.find(question => question.id === currentQuiz.ids[currentQuiz.index]);
}

function renderQuiz() {
  const quiz = currentQuiz;
  const question = currentQuestion();
  if (!quiz || !question) return go("practice");
  const isMock = quiz.mode === "mock";
  const answers = quizAnswers();
  const result = quizResults()[question.id];
  const configTitle = quiz.review ? "错题重做" : quizConfigs[quiz.mode].title;
  const answered = quiz.ids.filter(id => hasAnswer(questions.find(q => q.id === id), answers[id])).length;
  main.innerHTML = `
    <div class="page-heading"><div><span class="eyebrow">${isMock ? "FULL MOCK EXAM" : "AUTO GRADING"}</span><h1>${configTitle}</h1><p>第 ${quiz.index + 1} / ${quiz.ids.length} 题 · 已作答 ${answered} 题${isMock ? " · 交卷前隐藏批改结果" : ""}</p></div><button class="button button-outline" data-route="${isMock ? "mock" : "practice"}">暂存并退出</button></div>
    ${quiz.summary ? renderQuizSummary(quiz.summary) : ""}
    <div class="quiz-shell"><section class="card quiz-card">${renderQuestion(question, answers[question.id], result, isMock && !quiz.submitted)}<div class="quiz-footer"><button class="button button-outline" data-quiz-prev ${quiz.index === 0 ? "disabled" : ""}>上一题</button><div class="button-row"><button class="button button-secondary" data-hint-question>提示我</button>${question.section === "comprehensive" ? '<button class="button button-outline" data-question-operation>怎么操作</button>' : ""}${!isMock ? '<button class="button" data-grade-question>批改答案</button>' : ""}</div>${quiz.index < quiz.ids.length - 1 ? '<button class="button button-outline" data-quiz-next>下一题</button>' : `<button class="button" data-submit-quiz>${isMock ? "交卷" : "提交并统计"}</button>`}</div>${quiz.index === quiz.ids.length - 1 && !isMock ? "" : `<div class="button-row" style="margin-top:14px"><button class="button ${isMock ? "" : "button-outline"} button-small" data-submit-quiz>${isMock ? "提前交卷" : "提交全部并统计"}</button></div>`}</section>
    <aside class="quiz-aside"><div class="card"><span class="eyebrow">答题导航</span>${isMock ? `<p class="small muted">剩余时间</p><div class="timer" id="exam-timer">--:--:--</div>` : ""}<div class="question-nav">${quiz.ids.map((id, index) => {
      const q = questions.find(item => item.id === id);
      const itemResult = quizResults()[id];
      const statusClass = !isMock || quiz.submitted ? itemResult?.status === "correct" ? "correct" : itemResult ? "wrong" : "" : "";
      return `<button class="${index === quiz.index ? "current" : ""} ${hasAnswer(q, answers[id]) ? "answered" : ""} ${statusClass}" data-quiz-goto="${index}" aria-label="第 ${q.number} 题">${q.number}</button>`;
    }).join("")}</div><p class="small muted">绿色表示已作答${!isMock ? "；批改后显示正误" : ""}。答案会自动保存。</p></div></aside></div>`;
  if (isMock && !quiz.submitted) startExamTimer();
}

function renderQuestion(question, answer, result, hideResult) {
  const answerValue = answer || (question.type === "blanks" ? {} : "");
  let inputHtml;
  if (question.type === "choice") {
    inputHtml = `<div class="option-list">${Object.entries(question.options).map(([letter, text]) => `<label class="option-label ${answerValue === letter ? "selected" : ""}"><input type="radio" name="${question.id}" value="${letter}" data-question-choice="${question.id}" ${answerValue === letter ? "checked" : ""}><span><strong>${letter}.</strong> ${renderInline(text)}</span></label>`).join("")}</div>`;
  } else {
    inputHtml = question.blanks.map((blank, index) => {
      const feedback = result && !hideResult ? result.details[index] : null;
      return `<div class="blank-row"><label for="${blank.id}">${escapeHtml(blank.label)}</label><input id="${blank.id}" data-question-blank="${question.id}" data-blank-id="${blank.id}" value="${escapeHtml(answerValue[blank.id] || "")}" autocomplete="off" placeholder="填写第 ${index + 1} 空">${feedback ? `<div class="blank-feedback ${feedback.correct ? "good" : "bad"}">${feedback.correct ? "正确" : `待修正 · 参考答案：${escapeHtml(blank.answers[0])}`}</div>` : ""}</div>`;
    }).join("");
  }
  return `<div class="question-meta"><span class="tag">${sectionNames[question.section]}</span><span class="tag">${question.points} 分</span><span>关联 Day ${String(question.day).padStart(2, "0")} · ${escapeHtml(question.topic)}</span></div><h2 class="question-title">${question.number}. ${renderInline(question.prompt)}</h2>${question.body ? `<pre class="question-body">${escapeHtml(question.body)}</pre>` : ""}${inputHtml}${result && !hideResult ? renderQuestionResult(question, result) : ""}`;
}

function hasAnswer(question, answer) {
  if (!question || answer == null) return false;
  if (question.type === "choice") return Boolean(answer);
  return question.blanks.some(blank => String(answer[blank.id] || "").trim());
}

function normalizeAnswer(value, mode) {
  let normalized = String(value ?? "").trim().toLowerCase().replace(/[；;]$/, "");
  normalized = normalized.replace(/\s+/g, mode === "compact" ? "" : " ");
  return normalized;
}

function gradeQuestion(question, answer) {
  if (question.type === "choice") {
    const correct = answer === question.answer;
    return { status: correct ? "correct" : "wrong", score: correct ? question.points : 0, maxScore: question.points, correctCount: correct ? 1 : 0, total: 1, details: [{ correct }], updatedAt: Date.now() };
  }
  const details = question.blanks.map(blank => {
    const value = answer?.[blank.id];
    const correct = Boolean(String(value || "").trim()) && blank.answers.some(accepted => normalizeAnswer(value, blank.normalize) === normalizeAnswer(accepted, blank.normalize));
    return { id: blank.id, correct };
  });
  const correctCount = details.filter(detail => detail.correct).length;
  const score = Math.round(question.points * correctCount / question.blanks.length * 100) / 100;
  return { status: correctCount === details.length ? "correct" : correctCount ? "partial" : "wrong", score, maxScore: question.points, correctCount, total: details.length, details, updatedAt: Date.now() };
}

function renderQuestionResult(question, result) {
  const title = result.status === "correct" ? "回答正确" : result.status === "partial" ? `部分正确：${result.correctCount}/${result.total} 个空` : "需要修正";
  const correctAnswer = question.type === "choice" ? `${question.answer}. ${question.options[question.answer]}` : "请对照每个空下方显示的参考答案修订。";
  return `<div class="result-box ${result.status === "correct" ? "correct" : result.status === "partial" ? "partial" : "wrong"}"><strong>${title} · 得分 ${result.score}/${result.maxScore}</strong><p>${escapeHtml(correctAnswer)}</p><p>${renderInline(question.explanation)}</p><button class="button button-small button-outline" data-open-day="${question.day}">去 Day ${String(question.day).padStart(2, "0")} 复习：${escapeHtml(question.topic)}</button></div>`;
}

function gradeCurrentQuestion() {
  const question = currentQuestion();
  const answer = quizAnswers()[question.id];
  if (!hasAnswer(question, answer)) { toast("本题还没有作答。"); return; }
  const result = gradeQuestion(question, answer);
  quizResults()[question.id] = result;
  updateOfficialMistake(question, result);
  saveStore();
  renderQuiz();
}

function updateOfficialMistake(question, result) {
  const id = `official-${question.id}`;
  if (result.status === "correct") delete store.mistakes[id];
  else store.mistakes[id] = { id, kind: "official", day: question.day, number: question.number, questionId: question.id, title: `官方第 ${question.number} 题 · ${question.topic}`, addedAt: Date.now(), reason: "待分类" };
}

function submitQuiz(auto = false) {
  const quiz = currentQuiz;
  const answers = quizAnswers();
  const unanswered = quiz.ids.filter(id => !hasAnswer(questions.find(q => q.id === id), answers[id])).length;
  if (!auto && unanswered && !confirm(`还有 ${unanswered} 题未作答，未作答将不得分。确定交卷吗？`)) return;
  if (!auto && quiz.mode === "mock" && !confirm("交卷后将显示答案和分类得分，确定现在交卷吗？")) return;
  const summary = { choice: { score: 0, max: 0 }, fill: { score: 0, max: 0 }, comprehensive: { score: 0, max: 0 }, total: 0, max: 0, unanswered, submittedAt: Date.now() };
  for (const id of quiz.ids) {
    const question = questions.find(item => item.id === id);
    const result = gradeQuestion(question, answers[id]);
    quizResults()[id] = result;
    updateOfficialMistake(question, result);
    summary[question.section].score += result.score;
    summary[question.section].max += question.points;
    summary.total += result.score;
    summary.max += question.points;
  }
  quiz.summary = summary;
  quiz.submitted = true;
  if (quiz.mode === "mock") store.mock = { ...(store.mock || {}), submitted: true, summary };
  saveStore();
  renderQuiz();
  toast(auto ? "考试时间已到，已自动交卷。" : "批改完成，已更新错题本。");
}

function renderQuizSummary(summary) {
  return `<section class="score-banner"><span class="eyebrow">批改结果</span><div><strong>${summary.total}</strong> / ${summary.max} 分</div><div class="score-breakdown"><span>选择题 ${summary.choice.score}/${summary.choice.max}</span><span>填空题 ${summary.fill.score}/${summary.fill.max}</span><span>综合题 ${summary.comprehensive.score}/${summary.comprehensive.max}</span><span>未作答 ${summary.unanswered} 题</span></div></section>`;
}

function startExamTimer() {
  if (!store.mock?.startedAt) return;
  const update = () => {
    const remaining = Math.max(0, store.mock.startedAt + 120 * 60 * 1000 - Date.now());
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor(remaining % 3600000 / 60000);
    const seconds = Math.floor(remaining % 60000 / 1000);
    const timer = document.querySelector("#exam-timer");
    if (timer) {
      timer.textContent = [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":");
      timer.classList.toggle("urgent", remaining <= 10 * 60 * 1000);
    }
    if (remaining <= 0) {
      clearInterval(timerId);
      submitQuiz(true);
    }
  };
  update();
  if (currentQuiz?.mode === "mock" && !currentQuiz.submitted) timerId = setInterval(update, 1000);
}

function renderMockIntro() {
  currentQuiz = null;
  const mock = store.mock;
  const active = mock?.startedAt && !mock.submitted;
  main.innerHTML = `<div class="page-heading"><div><span class="eyebrow">DAY 49 · MOCK EXAM</span><h1>120 分钟全真模拟</h1><p>完整完成 52 题，满分 100 分。交卷前不显示答案，中途退出会保留答案和开始时间。</p></div></div><div class="hero"><div><span class="eyebrow">考试规则</span><h1>选择 40 分 · 填空 20 分 · 综合 40 分</h1><p>建议准备纸笔，并严格按照 120 分钟计时。时间到会自动交卷；未作答题目不计分。</p><button class="button" data-new-mock>${active ? "继续未交卷的模拟" : mock?.submitted ? "重新发起一次模拟" : "开始 120 分钟模拟"}</button>${mock?.summary ? '<button class="button" data-view-mock-result style="margin-left:8px">查看上次成绩</button>' : ""}</div><div class="hero-side"><span>${active ? "有一场模拟正在进行" : mock?.summary ? "上次模拟得分" : "准备好后再开始"}</span><strong>${active ? "计时中" : mock?.summary ? `${mock.summary.total} 分` : "120 分钟"}</strong><span>${active ? "点击左侧按钮继续，不会重新计时。" : "交卷后自动加入错题本。"}</span></div></div><section class="card section-block"><h2>开始前请确认</h2><ul><li>已完成 Day 43～48 的专项训练。</li><li>模拟期间不打开参考答案，不使用提示中的最终答案。</li><li>综合题先在答题框写命令，再去 Linux 环境验证。</li></ul></section>`;
}

function beginMock() {
  if (store.mock?.startedAt && !store.mock.submitted) {
    currentQuiz = { mode: "mock", ids: questions.map(question => question.id), index: 0, summary: null, submitted: false };
    return go("quiz/mock");
  }
  if (store.mock?.summary && !confirm("重新模拟会开始新的计时，但历史答题记录仍保留。继续吗？")) return;
  store.mock = { startedAt: Date.now(), submitted: false, summary: null };
  store.questionDrafts.mock = {};
  store.questionResults.mock = {};
  saveStore();
  currentQuiz = { mode: "mock", ids: questions.map(question => question.id), index: 0, summary: null, submitted: false };
  go("quiz/mock");
}

function showQuestionHint() {
  const question = currentQuestion();
  const isLockedMock = currentQuiz.mode === "mock" && !currentQuiz.submitted;
  const hints = [`先定位知识点：${question.topic}。不看选项或答案，先说出相关概念。`, question.hint || question.blanks?.[0]?.hint || "按题目步骤逐项拆分，每一步只写一个命令或关键字。", `如果仍不会，先回到 Day ${String(question.day).padStart(2, "0")} 复习，再返回重做。不要直接背答案。`];
  if (!isLockedMock) hints.push(question.type === "choice" ? `最后一步：正确选项是 ${question.answer}。请理解解析后再重做。` : `最后一步：参考答案为 ${question.blanks.map(blank => blank.answers[0]).join("；")}。`);
  let level = 0;
  const draw = () => {
    openDialog(`官方第 ${question.number} 题 · 分层提示`, `<div class="hint-dots">${hints.map((_, i) => `<span class="${i <= level ? "active" : ""}"></span>`).join("")}</div><div class="hint-level"><strong>第 ${level + 1} 层 / ${hints.length}</strong><p>${renderInline(hints[level])}</p></div>${isLockedMock ? '<p class="small muted">模拟交卷前不开放最终答案。</p>' : ""}<div class="button-row">${level > 0 ? '<button class="button button-outline" id="hint-previous">上一层</button>' : ""}${level < hints.length - 1 ? '<button class="button" id="hint-next">再提示一点</button>' : '<button class="button button-secondary" id="hint-done">返回作答</button>'}</div>`, "提示我");
    document.querySelector("#hint-next")?.addEventListener("click", () => { level += 1; draw(); });
    document.querySelector("#hint-previous")?.addEventListener("click", () => { level -= 1; draw(); });
    document.querySelector("#hint-done")?.addEventListener("click", closeDialog);
  };
  draw();
}

function showQuestionOperation() {
  const question = currentQuestion();
  openDialog(`官方第 ${question.number} 题 · 实际操作`, `<p>${escapeHtml(question.operation)}</p><div class="result-box"><strong>建议做法</strong>先把本题作答保存，再打开 Linux/WSL 终端。复制相关命令后逐项核对路径、当前用户和输出；程序不会在 Windows 网页中执行你的命令。</div><button class="button button-outline" data-copy="${escapeHtml(question.operation)}">复制操作说明</button>`, "怎么操作");
}

function renderMistakes() {
  currentQuiz = null;
  const entries = Object.values(store.mistakes).filter(entry => mistakeFilter === "all" || String(entry.day) === mistakeFilter).sort((a, b) => a.day - b.day || a.number - b.number);
  main.innerHTML = `<div class="page-heading"><div><span class="eyebrow">REVIEW NOTEBOOK</span><h1>错题本</h1><p>批改后自动收录。重做正确后可标记已掌握，并记录错误原因。</p></div><div class="heading-actions"><button class="button button-outline" data-export>导出进度</button></div></div><div class="filter-bar"><label for="mistake-filter">按学习日筛选</label><select id="mistake-filter"><option value="all">全部学习日</option>${days.map(day => `<option value="${day.number}" ${String(day.number) === mistakeFilter ? "selected" : ""}>Day ${String(day.number).padStart(2, "0")} · ${escapeHtml(day.title)}</option>`).join("")}</select></div>${entries.length ? entries.map(entry => `<section class="card mistake-item"><div><span class="tag">${entry.kind === "official" ? "官方题" : "日常练习"}</span><h3>${escapeHtml(entry.title)}</h3><p>关联 Day ${String(entry.day).padStart(2, "0")}</p><label class="small" for="reason-${entry.id}">错误原因</label><select id="reason-${entry.id}" data-mistake-reason="${entry.id}">${["待分类", "概念不清", "命令不熟", "代码结构", "审题失误", "时间不足"].map(reason => `<option ${entry.reason === reason ? "selected" : ""}>${reason}</option>`).join("")}</select></div><div class="button-row"><button class="button button-secondary" data-review-mistake="${entry.id}">重新作答</button><button class="button button-outline" data-resolve-mistake="${entry.id}">标记已掌握</button></div></section>`).join("") : '<section class="card empty-state"><h2>这里暂时没有错题</h2><p>完成一次日常批改或官方题练习后，需要复习的题会自动出现在这里。</p><button class="button" data-route="practice">去练习</button></section>'}`;
}

function reviewMistake(id) {
  const entry = store.mistakes[id];
  if (!entry) return;
  if (entry.kind === "official") go(`quiz/review/${entry.questionId}`);
  else go(`day/${entry.day}`);
}

function renderReferences() {
  currentDay = null;
  const pdfSection = staticBundle
    ? `<div class="card" style="margin-bottom:18px"><strong>官方大纲与样题 PDF 说明</strong><p class="small muted" style="margin:6px 0 0">在线开源版仅包含整理后的交互题库与速查讲义。如需查阅官方原版 PDF，请前往中国教育考试网下载，或在本地运行仓库版本查看。</p></div>`
    : `<div class="practice-grid"><a class="practice-card" href="/api/document/sample" target="_blank"><span class="big">52 题</span><strong>官方样题及参考答案 PDF</strong><p>查看原始题面、排版和答案。</p><span>在新标签页打开</span></a><a class="practice-card" href="/api/document/outline" target="_blank"><span class="big">大纲</span><strong>2026 年考试大纲 PDF</strong><p>核对考试范围与能力要求。</p><span>在新标签页打开</span></a></div>`;
  main.innerHTML = `<div class="page-heading"><div><span class="eyebrow">REFERENCE DESK</span><h1>速查与原始资料</h1><p>常用命令速查与 2026 新增系统调用速查表。</p></div></div>${pdfSection}<div class="day-layout section-block"><section class="card" id="commands-reference"><div class="loading-panel">正在读取命令速查…</div></section><aside class="day-aside"><div class="card"><h3>系统调用速查</h3><p class="small muted">与 Day 36～42 对照复习。</p><button class="button button-outline" data-load-syscalls>展开系统调用速查</button></div></aside></div>`;
  loadReference("commands");
}

async function loadReference(name) {
  const target = name === "commands" ? document.querySelector("#commands-reference") : dialogContent;
  try {
    let content;
    if (staticBundle) {
      content = staticBundle.references[name];
      if (!content) throw new Error("未找到速查内容");
    } else {
      const response = await fetch(`/api/reference/${name}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      content = data.content;
    }
    const html = renderMarkdown(content);
    if (name === "commands" && target) target.innerHTML = html;
    else openDialog("系统调用速查", html, "公共资料");
  } catch (error) {
    toast(error.message);
  }
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `NCRE-Linux-学习进度-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  toast("进度文件已导出，请妥善保存。");
}

function showGuide() {
  openDialog("备考程序操作指南", `<ol class="guide-steps"><li><strong>选择一天或一套官方题</strong><br>“56 天计划”用于每日学习；“官方题库”用于专项自动批改；“120 分钟模拟”用于完整检验。</li><li><strong>先输入，再批改</strong><br>答案会自动保存在本机。选择题直接点选项，填空题逐空输入，日常命令和代码写在文本框中。</li><li><strong>不会时点击“提示我”</strong><br>提示逐层展开，先回忆知识点，再看步骤，最后才显示答案。模拟交卷前不显示最终答案。</li><li><strong>实操点击“怎么操作”</strong><br>按弹窗步骤在 Linux/WSL 终端验证。网页只教学与检查，不会替你执行命令。</li><li><strong>看批改结果并复习错题</strong><br>绿色表示正确，黄色表示部分正确，红色表示需要修正。错题会自动进入错题本。</li><li><strong>定期导出进度</strong><br>在“56 天计划”页点击“导出进度”。换浏览器或清理数据前，请备份 JSON 文件。</li></ol><div class="result-box"><strong>推荐节奏</strong>今日学习 → 独立作答 → 批改答案 → Linux 验证 → 标记完成 → 错题重做。</div><button class="button" data-guide-done>知道了，开始学习</button>`, "新手指南");
}

function toggleDayComplete(number) {
  const index = store.completedDays.indexOf(number);
  if (index >= 0) store.completedDays.splice(index, 1);
  else store.completedDays.push(number);
  saveStore();
  renderDay();
  toast(index >= 0 ? "已取消完成标记。" : "本日已标记完成。 ");
}

document.addEventListener("click", event => {
  const target = event.target.closest("button, a");
  if (!target) return;
  if (target.dataset.route) go(target.dataset.route);
  if (target.dataset.openDay) go(`day/${target.dataset.openDay}`);
  if (target.dataset.week) { go("days"); setTimeout(() => document.querySelectorAll(".day-card")[(Number(target.dataset.week) - 1) * 7]?.scrollIntoView({ behavior: "smooth", block: "center" }), 100); }
  if (target.dataset.dayTab && currentDay) { currentDay.tab = target.dataset.dayTab; renderDay(); }
  if (target.dataset.gradeDaily) gradeDaily(Number(target.dataset.gradeDaily));
  if (target.dataset.hintDaily) showDailyHint(Number(target.dataset.hintDaily));
  if (target.dataset.operationDaily) showDailyOperation(Number(target.dataset.operationDaily));
  if (target.dataset.selfDaily) selfGradeDaily(Number(target.dataset.selfDaily), target.dataset.selfResult);
  if (target.dataset.completeDay) toggleDayComplete(Number(target.dataset.completeDay));
  if (target.dataset.startQuiz) startQuiz(target.dataset.startQuiz);
  if (target.hasAttribute("data-quiz-prev")) { currentQuiz.index -= 1; renderQuiz(); }
  if (target.hasAttribute("data-quiz-next")) { currentQuiz.index += 1; renderQuiz(); }
  if (target.dataset.quizGoto != null) { currentQuiz.index = Number(target.dataset.quizGoto); renderQuiz(); }
  if (target.hasAttribute("data-grade-question")) gradeCurrentQuestion();
  if (target.hasAttribute("data-submit-quiz")) submitQuiz();
  if (target.hasAttribute("data-hint-question")) showQuestionHint();
  if (target.hasAttribute("data-question-operation")) showQuestionOperation();
  if (target.hasAttribute("data-new-mock")) beginMock();
  if (target.hasAttribute("data-view-mock-result")) { currentQuiz = { mode: "mock", ids: questions.map(q => q.id), index: 0, summary: store.mock.summary, submitted: true }; go("quiz/mock"); }
  if (target.dataset.reviewMistake) reviewMistake(target.dataset.reviewMistake);
  if (target.dataset.resolveMistake) { delete store.mistakes[target.dataset.resolveMistake]; saveStore(); renderMistakes(); toast("已标记掌握，并移出错题本。"); }
  if (target.hasAttribute("data-export")) exportProgress();
  if (target.hasAttribute("data-import")) document.querySelector("#import-file").click();
  if (target.hasAttribute("data-guide")) showGuide();
  if (target.hasAttribute("data-guide-done")) { store.guideSeen = true; saveStore(); closeDialog(); }
  if (target.dataset.copy) copyText(target.dataset.copy);
  if (target.hasAttribute("data-load-syscalls")) loadReference("syscalls");
});

document.addEventListener("input", event => {
  const target = event.target;
  if (target.dataset.dailyDraft) {
    store.drafts[target.dataset.dailyDraft] = target.value;
    delete store.dailyResults[target.dataset.dailyDraft];
    saveStore();
  }
  if (target.dataset.questionBlank) {
    const answers = quizAnswers();
    answers[target.dataset.questionBlank] ||= {};
    answers[target.dataset.questionBlank][target.dataset.blankId] = target.value;
    delete quizResults()[target.dataset.questionBlank];
    if (currentQuiz) currentQuiz.summary = null;
    saveStore();
  }
});

document.addEventListener("change", event => {
  const target = event.target;
  if (target.dataset.questionChoice) {
    quizAnswers()[target.dataset.questionChoice] = target.value;
    delete quizResults()[target.dataset.questionChoice];
    if (currentQuiz) currentQuiz.summary = null;
    saveStore();
    renderQuiz();
  }
  if (target.dataset.mistakeReason) {
    store.mistakes[target.dataset.mistakeReason].reason = target.value;
    saveStore();
  }
  if (target.id === "mistake-filter") { mistakeFilter = target.value; renderMistakes(); }
});

document.querySelector("#guide-button").addEventListener("click", showGuide);
document.querySelector("#open-terminal-btn")?.addEventListener("click", () => window.LinuxLab?.openDrawer());
document.querySelector("#open-palette-btn")?.addEventListener("click", () => window.GrowthSystem?.openCommandPalette(days));
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    window.GrowthSystem?.openCommandPalette(days);
  }
});
const themeToggleBtn = document.querySelector("#theme-toggle-btn");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = theme === "dark"
      ? (window.Icons?.svg("sun", 16) || "浅色")
      : (window.Icons?.svg("moon", 16) || "深色");
    themeToggleBtn.title = theme === "dark" ? "切换为浅色主题" : "切换为深色主题";
  }
  try { localStorage.setItem("ncre-theme", theme); } catch {}
}
applyTheme(localStorage.getItem("ncre-theme") || "light");
themeToggleBtn?.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

const mobileMenuBtn = document.querySelector("#mobile-menu-btn");
const workspaceEl = document.querySelector(".workspace");
const sidebarEl = document.querySelector("#main-sidebar");
const sidebarBackdrop = document.querySelector("#sidebar-backdrop");
function setMobileMenu(open) {
  sidebarEl?.classList.toggle("open", open);
  sidebarBackdrop?.classList.toggle("open", open);
  mobileMenuBtn?.setAttribute("aria-expanded", String(open));
}
mobileMenuBtn?.addEventListener("click", () => {
  if (window.innerWidth <= 840) {
    setMobileMenu(!sidebarEl?.classList.contains("open"));
  } else {
    const collapsed = workspaceEl?.classList.toggle("sidebar-collapsed");
    document.body.classList.toggle("sidebar-collapsed", Boolean(collapsed));
    mobileMenuBtn.setAttribute("aria-expanded", String(!collapsed));
  }
});
sidebarBackdrop?.addEventListener("click", () => setMobileMenu(false));
sidebarEl?.addEventListener("click", e => {
  if (e.target.closest(".nav-item") && window.innerWidth <= 840) setMobileMenu(false);
});
document.querySelector("#dialog-close").addEventListener("click", closeDialog);
dialog.addEventListener("click", event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog();
  }
});
window.addEventListener("hashchange", renderRoute);
document.querySelector("#import-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (imported.version !== 1 || !imported.drafts || !imported.questionDrafts) throw new Error("文件格式不正确");
    if (!confirm("导入会替换当前浏览器中的学习进度，建议先导出当前进度。确定继续吗？")) return;
    store = { ...defaultStore(), ...imported };
    saveStore();
    closeDialog();
    renderRoute();
    toast("学习进度已导入。 ");
  } catch (error) {
    toast(`导入失败：${error.message}`);
  } finally {
    event.target.value = "";
  }
});

async function initialize() {
  try {
    let loadedFromApi = false;
    try {
      const [daysResponse, questionsResponse, progressResponse] = await Promise.all([
        fetch("/api/days"),
        fetch("/api/question-bank"),
        fetch("/api/progress").catch(() => null)
      ]);
      if (daysResponse.ok && questionsResponse.ok) {
        const daysData = await daysResponse.json();
        const bank = await questionsResponse.json();
        if (progressResponse && progressResponse.ok) {
          const serverProgress = await progressResponse.json().catch(() => null);
          if (serverProgress && serverProgress.version === 1) {
            store = { ...defaultStore(), ...serverProgress, ...store, completedDays: Array.from(new Set([...(serverProgress.completedDays || []), ...(store.completedDays || [])])) };
            window.AppStore = store;
          }
        }
        days = daysData.days;
        questions = bank.questions;
        loadedFromApi = true;
      }
    } catch {
      loadedFromApi = false;
    }

    if (!loadedFromApi) {
      const bundleResp = await fetch("./data/bundle.json");
      if (!bundleResp.ok) throw new Error("无法连接本地服务，也未找到静态数据包 data/bundle.json");
      staticBundle = await bundleResp.json();
      days = staticBundle.days;
      questions = staticBundle.questions;
      const badge = document.querySelector(".local-badge");
      if (badge) badge.textContent = "在线运行 · 进度保存在本机浏览器";
    }

    if (days.length !== 56) throw new Error(`应有 56 天资料，实际读取到 ${days.length} 天`);
    updateMistakeCount();
    await renderRoute();
    if (!store.guideSeen) setTimeout(showGuide, 350);
  } catch (error) {
    main.innerHTML = `<div class="empty-state card"><h2>程序初始化失败</h2><p>${escapeHtml(error.message)}</p><p>请确认通过“启动备考程序.bat”或 GitHub Pages 访问，并保留原始 Day01～Day56 文件夹。</p></div>`;
  }
}

initialize();
