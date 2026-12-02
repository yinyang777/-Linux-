/* Shell Automation Script Workshop: Templates, Static Syntax Linter & Simulated Execution */
(function () {
  "use strict";

  const TEMPLATES = [
    {
      id: "guess",
      name: "猜数字脚本（官方综合题 52）",
      desc: "包含 shebang、随机数取模、while : 循环、read -p、if/elif/else/fi 与 break。",
      code: `#!/bin/bash
m=\`echo $RANDOM\`
n1=$[$m%100]
while :
do
  read -p "Please input a number: " n
  if [ $n == $n1 ]
  then
    break
  elif [ $n -gt $n1 ]
  then
    echo "bigger"
    continue
  else
    echo "smaller"
    continue
  fi
done
echo "You are right."`
    },
    {
      id: "disk-alert",
      name: "磁盘使用率告警巡检脚本",
      desc: "运维高频脚本：检测根分区使用率，超过阈值 80% 输出告警。",
      code: `#!/bin/bash
THRESHOLD=80
USAGE=86
echo "当前磁盘使用率: \${USAGE}%"
if [ $USAGE -gt $THRESHOLD ]; then
  echo "[WARN] 磁盘空间超过 \${THRESHOLD}%，请及时清理！"
else
  echo "[OK] 磁盘空间正常。"
fi`
    },
    {
      id: "batch-rename",
      name: "批量备份与重命名脚本",
      desc: "使用 for 循环批量遍历文件并追加 .bak 后缀。",
      code: `#!/bin/bash
for file in a.txt b.txt c.txt
do
  echo "正在备份 \${file} -> \${file}.bak"
done
echo "全部备份完成！"`
    },
    {
      id: "svc-check",
      name: "服务存活检测与自愈脚本",
      desc: "函数封装 + 退出状态码 $? 判断，典型面试与日常运维模板。",
      code: `#!/bin/bash
check_service() {
  local svc=$1
  echo "正在检查服务: \${svc} ..."
  echo "[OK] \${svc} 运行正常"
}
check_service "httpd"
check_service "sshd"`
    }
  ];

  let activeId = TEMPLATES[0].id;
  let editorCode = TEMPLATES[0].code;
  let lastReport = null;

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function analyzeAndSimulate(code) {
    const lines = code.replace(/\r/g, "").split("\n");
    const warnings = [];
    const errors = [];

    if (!lines[0]?.trim().startsWith("#!/")) {
      warnings.push("第 1 行缺少 Shebang 声明（建议加上 #!/bin/bash）。");
    }

    let ifCount = 0, fiCount = 0, doCount = 0, doneCount = 0;
    const vars = { RANDOM: "42" };
    const trace = [];
    const stdout = [];

    lines.forEach((raw, idx) => {
      const ln = idx + 1;
      const line = raw.trim();
      if (!line || line.startsWith("#")) return;

      if (/^if\s/.test(line)) ifCount++;
      if (/^fi\b/.test(line)) fiCount++;
      if (/^do\b/.test(line) || /;\s*do\b/.test(line)) doCount++;
      if (/^done\b/.test(line)) doneCount++;

      // Check bad spaces around = in assignment
      if (/^[A-Za-z_]\w*\s+=\s*/.test(line)) {
        errors.push(`第 ${ln} 行：变量赋值等号两侧不能有空格 -> ${line}`);
      }
      // Check missing space inside [ ... ]
      if (/\[\S/.test(line) || /\S\]/.test(line)) {
        if (!line.includes("$[")) warnings.push(`第 ${ln} 行：条件测试 [ ] 内部两侧建议留空格 -> ${line}`);
      }

      // Simple variable assignment tracking
      const assign = line.match(/^([A-Za-z_]\w*)=(.+)$/);
      if (assign) {
        const val = assign[2].replace(/^["']|["']$/g, "");
        vars[assign[1]] = val;
        trace.push(`+ [L${ln}] ${assign[1]}=${val}`);
      }
      // Echo simulation
      const echoM = line.match(/^echo\s+(.+)$/);
      if (echoM) {
        let msg = echoM[1].replace(/^["']|["']$/g, "");
        msg = msg.replace(/\$\{(\w+)\}|\$(\w+)/g, (_, a, b) => vars[a || b] ?? `$${a || b}`);
        stdout.push(msg);
        trace.push(`+ [L${ln}] echo "${msg}"`);
      }
    });

    if (ifCount !== fiCount) errors.push(`语法错误：if (${ifCount}) 与 fi (${fiCount}) 数量不匹配！`);
    if (doCount !== doneCount) errors.push(`语法错误：do (${doCount}) 与 done (${doneCount}) 数量不匹配！`);

    return {
      ok: errors.length === 0,
      errors,
      warnings,
      trace,
      stdout: stdout.length ? stdout : ["(脚本执行完成，无 echo 输出)"]
    };
  }

  function renderPage(mainEl) {
    mainEl.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">SHELL SCRIPTING WORKSHOP</span>
          <h1>Shell 自动化脚本工坊</h1>
          <p>内置考证与运维高频脚本模板，支持静态语法检查（相当于 bash -n）与模拟跟踪执行（bash -x）。</p>
        </div>
      </div>

      <div class="lab-selector">
        ${TEMPLATES.map(t => `<button class="lab-tab ${t.id === activeId ? "active" : ""}" data-sh-tpl="${t.id}">
          <small>脚本模板</small>
          <strong>${escapeHtml(t.name)}</strong>
        </button>`).join("")}
      </div>

      <div class="lab-workspace">
        <div class="lab-left">
          <section class="card">
            <span class="eyebrow">模板说明</span>
            <h3 style="margin:6px 0">${escapeHtml(TEMPLATES.find(t => t.id === activeId)?.name || "")}</h3>
            <p class="small muted">${escapeHtml(TEMPLATES.find(t => t.id === activeId)?.desc || "")}</p>
            <div class="button-row" style="margin-top:12px">
              <button class="button" id="sh-run-btn">${window.Icons?.svg("play", 13) || ""} 语法检查 & 模拟运行</button>
              <button class="button button-outline" id="sh-reset-btn">恢复模板</button>
            </div>
            <hr>
            <p class="small muted mb-0">延伸阅读：<a href="https://wangdoc.com/bash/" target="_blank" rel="noreferrer">阮一峰《Bash 脚本教程》</a></p>
          </section>

          ${lastReport ? `
            <section class="card">
              <div class="section-title">
                <strong style="font-size:14.5px">检查与运行结果</strong>
                <span class="status-pill ${lastReport.ok ? "done" : ""}">${lastReport.ok ? "语法通过" : "发现错误"}</span>
              </div>
              ${lastReport.errors.length ? `<div class="result-box wrong">${lastReport.errors.map(e => `<div>${escapeHtml(e)}</div>`).join("")}</div>` : ""}
              ${lastReport.warnings.length ? `<div class="result-box partial" style="margin-top:8px">${lastReport.warnings.map(w => `<div>⚠ ${escapeHtml(w)}</div>`).join("")}</div>` : ""}
              <p class="small" style="margin:12px 0 4px"><strong>模拟标准输出 (stdout)：</strong></p>
              <pre class="trace-box">${escapeHtml(lastReport.stdout.join("\n"))}</pre>
              <p class="small" style="margin:12px 0 4px"><strong>模拟 bash -x 跟踪：</strong></p>
              <pre class="trace-box" style="color:#93c5fd">${escapeHtml(lastReport.trace.join("\n") || "(无跟踪记录)")}</pre>
            </section>
          ` : ""}
        </div>

        <div class="lab-right">
          <div class="term-shell">
            <div class="term-bar">
              <div class="term-dots"><span></span><span></span><span></span></div>
              <span class="term-title">script.sh · Bash 编辑器</span>
              <button class="term-btn" id="sh-copy-btn">复制脚本</button>
            </div>
            <textarea id="sh-editor" class="shell-editor-area" spellcheck="false">${escapeHtml(editorCode)}</textarea>
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll("[data-sh-tpl]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeId = btn.dataset.shTpl;
        editorCode = TEMPLATES.find(t => t.id === activeId)?.code || "";
        lastReport = null;
        renderPage(mainEl);
      });
    });
    mainEl.querySelector("#sh-editor")?.addEventListener("input", e => { editorCode = e.target.value; });
    mainEl.querySelector("#sh-run-btn")?.addEventListener("click", () => {
      lastReport = analyzeAndSimulate(editorCode);
      window.GrowthSystem?.recordActivity(2, "shell");
      renderPage(mainEl);
    });
    mainEl.querySelector("#sh-reset-btn")?.addEventListener("click", () => {
      editorCode = TEMPLATES.find(t => t.id === activeId)?.code || "";
      lastReport = null;
      renderPage(mainEl);
    });
    mainEl.querySelector("#sh-copy-btn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(editorCode).catch(() => {});
      if (typeof window.showToast === "function") window.showToast("脚本已复制到剪贴板！");
    });
  }

  window.ShellWorkshop = { renderPage };
})();
