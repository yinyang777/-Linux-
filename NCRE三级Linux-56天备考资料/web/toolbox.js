/* Linux 4-in-1 Practical Toolbox: Crontab, Systemd, grep Regex Tester & chmod */
(function () {
  "use strict";

  let activeTool = "crontab";
  let cron = { min: "0", hour: "3", dom: "*", mon: "*", dow: "*" };
  let svc = { name: "myapp", desc: "My Linux Web Service", workdir: "/opt/myapp", exec: "/usr/bin/python3 /opt/myapp/app.py", user: "www-data", restart: "always" };
  let regexState = {
    pattern: "ERROR|WARN",
    ignoreCase: false,
    invert: false,
    text: "2026-11-29 08:00 INFO Server listening on :8080\n2026-11-29 08:01 WARN Memory usage 82%\n2026-11-29 08:02 ERROR Database connection refused\n2026-11-29 08:03 INFO Retry succeeded\n2026-11-29 08:05 ERROR Timeout waiting for upstream"
  };

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function describeCron(c) {
    const expr = `${c.min} ${c.hour} ${c.dom} ${c.mon} ${c.dow}`;
    const presets = {
      "* * * * *": "每分钟执行一次",
      "*/5 * * * *": "每隔 5 分钟执行一次",
      "0 * * * *": "每小时的第 0 分钟执行一次",
      "0 3 * * *": "每天凌晨 03:00 执行一次",
      "0 2 * * 0": "每周日凌晨 02:00 执行一次",
      "0 0 1 * *": "每月 1 号 00:00 执行一次"
    };
    if (presets[expr]) return presets[expr];
    return `在 分(${c.min}) 时(${c.hour}) 日(${c.dom}) 月(${c.mon}) 周(${c.dow}) 触发执行`;
  }

  function renderCrontab() {
    const expr = `${cron.min} ${cron.hour} ${cron.dom} ${cron.mon} ${cron.dow}`;
    return `
      <div class="tool-block">
        <div class="section-title">
          <div><span class="eyebrow">CRONTAB GENERATOR</span><h2 style="margin:4px 0 0">Crontab 定时任务生成器</h2></div>
          <code class="chmod-octal" style="font-size:18px">${escapeHtml(expr)}</code>
        </div>
        <div class="button-row" style="margin:12px 0">
          <button class="button button-outline button-small" data-cron-preset="*/5 * * * *">每 5 分钟</button>
          <button class="button button-outline button-small" data-cron-preset="0 3 * * *">每天凌晨 3 点</button>
          <button class="button button-outline button-small" data-cron-preset="0 2 * * 0">每周日凌晨 2 点</button>
          <button class="button button-outline button-small" data-cron-preset="0 0 1 * *">每月 1 号零点</button>
        </div>
        <div class="cron-inputs">
          <label>分 (0-59)<input data-cron-f="min" value="${escapeHtml(cron.min)}"></label>
          <label>时 (0-23)<input data-cron-f="hour" value="${escapeHtml(cron.hour)}"></label>
          <label>日 (1-31)<input data-cron-f="dom" value="${escapeHtml(cron.dom)}"></label>
          <label>月 (1-12)<input data-cron-f="mon" value="${escapeHtml(cron.mon)}"></label>
          <label>周 (0-7)<input data-cron-f="dow" value="${escapeHtml(cron.dow)}"></label>
        </div>
        <div class="result-box correct" style="margin-top:14px">
          <strong>中文语义：</strong>${escapeHtml(describeCron(cron))}<br>
          <span class="small muted">写入命令：<code>crontab -e</code> 后添加 <code>${escapeHtml(expr)} /path/to/backup.sh &gt;&gt; /var/log/backup.log 2&gt;&amp;1</code></span>
        </div>
        <button class="button button-small" style="margin-top:12px" data-copy-tool="${escapeHtml(expr)} /path/to/script.sh >> /var/log/cron.log 2>&1">复制 Crontab 行</button>
      </div>
    `;
  }

  function renderSystemd() {
    const unitText = `[Unit]
Description=${svc.desc}
After=network.target

[Service]
Type=simple
User=${svc.user}
WorkingDirectory=${svc.workdir}
ExecStart=${svc.exec}
Restart=${svc.restart}
RestartSec=5

[Install]
WantedBy=multi-user.target`;
    const deployCmd = `sudo systemctl daemon-reload && sudo systemctl enable --now ${svc.name}.service`;
    return `
      <div class="tool-block">
        <span class="eyebrow">SYSTEMD UNIT GENERATOR</span>
        <h2 style="margin:4px 0 12px">Systemd 后台服务配置生成器</h2>
        <div class="systemd-form">
          <label>服务名 (.service)<input data-svc-f="name" value="${escapeHtml(svc.name)}"></label>
          <label>运行用户 (User)<input data-svc-f="user" value="${escapeHtml(svc.user)}"></label>
          <label>工作目录 (WorkingDirectory)<input data-svc-f="workdir" value="${escapeHtml(svc.workdir)}"></label>
          <label>启动命令 (ExecStart)<input data-svc-f="exec" value="${escapeHtml(svc.exec)}"></label>
        </div>
        <p class="small muted" style="margin:12px 0 6px">保存到 <code>/etc/systemd/system/${escapeHtml(svc.name)}.service</code>：</p>
        <pre class="code-lab-pre" style="line-height:1.55"><code>${escapeHtml(unitText)}</code></pre>
        <div class="button-row" style="margin-top:10px">
          <button class="button button-small" data-copy-tool="${escapeHtml(unitText)}">复制 .service 配置</button>
          <button class="button button-secondary button-small" data-copy-tool="${escapeHtml(deployCmd)}">复制启用命令</button>
        </div>
      </div>
    `;
  }

  function renderRegex() {
    let matches = [];
    let err = "";
    try {
      const re = new RegExp(regexState.pattern, regexState.ignoreCase ? "i" : "");
      regexState.text.split("\n").forEach((line, idx) => {
        const hit = re.test(line);
        if (regexState.invert ? !hit : hit) matches.push({ ln: idx + 1, line });
      });
    } catch (e) {
      err = e.message;
    }
    const flags = `${regexState.ignoreCase ? "i" : ""}${regexState.invert ? "v" : ""}`;
    const grepCmd = `grep -En${flags} '${regexState.pattern}' app.log`;
    return `
      <div class="tool-block">
        <span class="eyebrow">GREP & REGEX TESTER</span>
        <h2 style="margin:4px 0 12px">Linux grep 正则表达式实时测试器</h2>
        <div class="regex-bar">
          <input id="rx-pat" value="${escapeHtml(regexState.pattern)}" placeholder="输入正则表达式，如 ERROR|WARN 或 ^2026">
          <label class="fc-toggle"><input type="checkbox" id="rx-i" ${regexState.ignoreCase ? "checked" : ""}> -i 忽略大小写</label>
          <label class="fc-toggle"><input type="checkbox" id="rx-v" ${regexState.invert ? "checked" : ""}> -v 反向排除</label>
        </div>
        <textarea id="rx-text" class="answer-input" style="min-height:110px;font-family:Consolas,monospace;margin-top:10px">${escapeHtml(regexState.text)}</textarea>
        ${err ? `<div class="result-box wrong" style="margin-top:10px">正则语法错误：${escapeHtml(err)}</div>` : `
          <div class="result-box correct" style="margin-top:10px">
            <strong>共匹配 ${matches.length} 行 · 等效命令：<code>${escapeHtml(grepCmd)}</code></strong>
            <pre class="trace-box">${escapeHtml(matches.map(m => `${m.ln}: ${m.line}`).join("\n") || "(无匹配行)")}</pre>
          </div>
        `}
        <button class="button button-small" style="margin-top:10px" data-copy-tool="${escapeHtml(grepCmd)}">复制 grep 命令</button>
      </div>
    `;
  }

  function renderPage(mainEl) {
    mainEl.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">LINUX UTILITY TOOLBOX</span>
          <h1>Linux 4 合 1 实用工具箱</h1>
          <p>日常运维与开发高频工具集合：Crontab 定时任务、Systemd 服务配置、grep 正则测试与 chmod 权限换算。</p>
        </div>
        <div class="heading-actions">
          <button class="button button-secondary" data-route="tools">chmod 计算器与系统调用补全 →</button>
        </div>
      </div>

      <div class="tab-list" style="margin-bottom:18px">
        <button class="tab-button ${activeTool === "crontab" ? "active" : ""}" data-tb-tab="crontab">⏰ Crontab 生成器</button>
        <button class="tab-button ${activeTool === "systemd" ? "active" : ""}" data-tb-tab="systemd">⚙️ Systemd 配置生成</button>
        <button class="tab-button ${activeTool === "regex" ? "active" : ""}" data-tb-tab="regex">🔍 grep 正则测试</button>
      </div>

      <section class="card">
        ${activeTool === "crontab" ? renderCrontab() : activeTool === "systemd" ? renderSystemd() : renderRegex()}
      </section>
    `;

    mainEl.querySelectorAll("[data-tb-tab]").forEach(btn => {
      btn.addEventListener("click", () => { activeTool = btn.dataset.tbTab; renderPage(mainEl); });
    });
    mainEl.querySelectorAll("[data-cron-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [min, hour, dom, mon, dow] = btn.dataset.cronPreset.split(" ");
        cron = { min, hour, dom, mon, dow };
        window.GrowthSystem?.recordActivity(1, "toolbox");
        renderPage(mainEl);
      });
    });
    mainEl.querySelectorAll("[data-cron-f]").forEach(inp => {
      inp.addEventListener("input", () => { cron[inp.dataset.cronF] = inp.value || "*"; });
      inp.addEventListener("change", () => renderPage(mainEl));
    });
    mainEl.querySelectorAll("[data-svc-f]").forEach(inp => {
      inp.addEventListener("input", () => { svc[inp.dataset.svcF] = inp.value; });
      inp.addEventListener("change", () => renderPage(mainEl));
    });
    mainEl.querySelector("#rx-pat")?.addEventListener("input", e => { regexState.pattern = e.target.value; renderPage(mainEl); });
    mainEl.querySelector("#rx-text")?.addEventListener("input", e => { regexState.text = e.target.value; });
    mainEl.querySelector("#rx-i")?.addEventListener("change", e => { regexState.ignoreCase = e.target.checked; renderPage(mainEl); });
    mainEl.querySelector("#rx-v")?.addEventListener("change", e => { regexState.invert = e.target.checked; renderPage(mainEl); });
    mainEl.querySelectorAll("[data-copy-tool]").forEach(btn => {
      btn.addEventListener("click", () => {
        navigator.clipboard?.writeText(btn.dataset.copyTool).catch(() => {});
        window.GrowthSystem?.recordActivity(1, "toolbox");
        if (typeof window.showToast === "function") window.showToast("已复制到剪贴板！");
      });
    });
  }

  window.LinuxToolbox = { renderPage };
})();
