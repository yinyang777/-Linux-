/* Real-World Linux Incident Troubleshooting Challenges (6 Scenarios) */
(function () {
  "use strict";

  const INCIDENTS = [
    {
      id: "inc-disk",
      level: "P1 紧急",
      title: "磁盘空间 100% 告急，业务无法写入日志",
      symptom: "线上报警：`/var/log` 所在分区使用率 100%，应用报错 `No space left on device`。请定位超大异常日志文件并将其清理。",
      clues: ["用 df -h 确认磁盘满载情况", "用 ls -lh /var/log 或 du -sh /var/log/* 找到占用最大的文件", "用 rm /var/log/huge-debug.log 删除异常大文件"],
      initEnv: () => ({
        files: {
          "/var/log/syslog": { size: "12M", perm: "644" },
          "/var/log/auth.log": { size: "4M", perm: "644" },
          "/var/log/huge-debug.log": { size: "19.8G", perm: "644" }
        },
        checkedDf: false
      }),
      exec(cmd, env) {
        if (cmd.startsWith("df")) {
          env.checkedDf = true;
          const full = Boolean(env.files["/var/log/huge-debug.log"]);
          return full
            ? "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        20G   20G     0 100% /"
            : "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        20G  1.2G  18.8G   6% /";
        }
        if (cmd.startsWith("ls") || cmd.startsWith("du")) {
          return Object.entries(env.files).map(([p, f]) => `${f.size.padStart(6)}  ${p}`).join("\n");
        }
        if (cmd.startsWith("rm") && cmd.includes("huge-debug.log")) {
          delete env.files["/var/log/huge-debug.log"];
          return "[已删除 /var/log/huge-debug.log，释放 19.8G 空间]";
        }
        return `已执行: ${cmd}（提示：试试 df -h / du -sh /var/log/* / rm /var/log/huge-debug.log）`;
      },
      verify: env => !env.files["/var/log/huge-debug.log"]
    },
    {
      id: "inc-port",
      level: "P1 紧急",
      title: "Apache (httpd) 启动失败：80 端口被异常进程占用",
      symptom: "网站无法访问！执行启动时报错 `Address already in use: port 80`。请找出占用 80 端口的异常进程，终止它并重启 httpd。",
      clues: ["用 ps aux 或 ss -tulpn 找到占用 80 端口的进程（PID 2333 rogue-http）", "用 kill 2333 或 killall rogue-http 终止冲突进程", "用 service httpd start 启动 Apache 服务"],
      initEnv: () => ({ rogueAlive: true, httpdRunning: false }),
      exec(cmd, env) {
        if (cmd.startsWith("ps") || cmd.startsWith("ss") || cmd.startsWith("netstat")) {
          const rows = ["PID   USER   PORT  COMMAND"];
          if (env.rogueAlive) rows.push("2333  www    :80   /tmp/rogue-http --listen 80");
          if (env.httpdRunning) rows.push("3100  root   :80   /usr/sbin/httpd -DFOREGROUND");
          rows.push("312   root   :22   /usr/sbin/sshd -D");
          return rows.join("\n");
        }
        if ((cmd.startsWith("kill") && cmd.includes("2333")) || (cmd.startsWith("killall") && cmd.includes("rogue"))) {
          env.rogueAlive = false;
          return "[已终止异常进程 2333 (rogue-http)，80 端口已释放]";
        }
        if (cmd.includes("service") && cmd.includes("httpd") && cmd.includes("start")) {
          if (env.rogueAlive) return "ERROR: httpd 启动失败，80 端口仍被 PID 2333 占用！";
          env.httpdRunning = true;
          return " * httpd started successfully (listening on :80)";
        }
        return `已执行: ${cmd}（提示：试试 ss -tulpn / kill 2333 / service httpd start）`;
      },
      verify: env => !env.rogueAlive && env.httpdRunning
    },
    {
      id: "inc-ssh",
      level: "P2 高危",
      title: "SSH 私钥权限过宽被系统拒绝登录",
      symptom: "执行 `ssh -i ~/.ssh/id_rsa` 登录生产机时报错：`WARNING: UNPROTECTED PRIVATE KEY FILE! Permissions 0777 for 'id_rsa' are too open`。请修复私钥权限。",
      clues: ["用 ls -l ~/.ssh/id_rsa 确认当前权限（777）", "SSH 要求私钥仅所有者可读写，执行 chmod 600 ~/.ssh/id_rsa", "用 ls -l ~/.ssh/id_rsa 验证已变为 -rw-------"],
      initEnv: () => ({ perm: "777" }),
      exec(cmd, env) {
        if (cmd.startsWith("ls")) {
          const map = { "777": "-rwxrwxrwx", "600": "-rw-------", "400": "-r--------" };
          return `${map[env.perm] || "-rw-r--r--"} 1 student users 1679 Nov 29 10:00 ~/.ssh/id_rsa`;
        }
        if (cmd.startsWith("chmod")) {
          const m = cmd.match(/\b(600|400|644|755)\b/);
          if (m) {
            env.perm = m[1];
            return env.perm === "600" || env.perm === "400"
              ? `[权限已修改为 ${env.perm}，SSH 私钥安全校验通过！]`
              : `[权限已修改为 ${env.perm}，但 SSH 仍认为对同组/其他用户开放，建议 600]`;
          }
        }
        return `已执行: ${cmd}（提示：试试 ls -l ~/.ssh/id_rsa 和 chmod 600 ~/.ssh/id_rsa）`;
      },
      verify: env => env.perm === "600" || env.perm === "400"
    },
    {
      id: "inc-symlink",
      level: "P2 常见",
      title: "Nginx 配置软链接失效（悬空链接）",
      symptom: "站点配置 `/etc/nginx/current.conf` 指向了已删除的旧路径 `/opt/v1.conf`，导致重载配置报错。请将软链接重新指向 `/opt/v2.conf`。",
      clues: ["用 ls -l /etc/nginx/current.conf 查看当前指向目标", "使用 ln -sf /opt/v2.conf /etc/nginx/current.conf 强制重建软链接"],
      initEnv: () => ({ target: "/opt/v1.conf (BROKEN)" }),
      exec(cmd, env) {
        if (cmd.startsWith("ls")) return `lrwxrwxrwx 1 root root 12 Nov 29 10:00 /etc/nginx/current.conf -> ${env.target}`;
        if (cmd.startsWith("ln") && cmd.includes("-s") && cmd.includes("/opt/v2.conf")) {
          env.target = "/opt/v2.conf";
          return "[软链接已更新：/etc/nginx/current.conf -> /opt/v2.conf]";
        }
        return `已执行: ${cmd}（提示：试试 ls -l /etc/nginx/current.conf 与 ln -sf /opt/v2.conf /etc/nginx/current.conf）`;
      },
      verify: env => env.target === "/opt/v2.conf"
    },
    {
      id: "inc-script",
      level: "P2 常见",
      title: "定时备份脚本无法执行：Permission denied",
      symptom: "每日备份任务执行 `/usr/local/bin/backup.sh` 报错 `Permission denied`，请检查权限并为其添加可执行权限。",
      clues: ["用 ls -l /usr/local/bin/backup.sh 查看当前权限（644，缺少 x）", "执行 chmod +x /usr/local/bin/backup.sh 或 chmod 755 /usr/local/bin/backup.sh"],
      initEnv: () => ({ executable: false, perm: "-rw-r--r--" }),
      exec(cmd, env) {
        if (cmd.startsWith("ls")) return `${env.perm} 1 root root 512 Nov 29 03:00 /usr/local/bin/backup.sh`;
        if (cmd.startsWith("chmod") && (cmd.includes("+x") || cmd.includes("755") || cmd.includes("700"))) {
          env.executable = true;
          env.perm = "-rwxr-xr-x";
          return "[已为 /usr/local/bin/backup.sh 添加可执行权限，测试运行成功！]";
        }
        return `已执行: ${cmd}（提示：试试 chmod +x /usr/local/bin/backup.sh 或 chmod 755 /usr/local/bin/backup.sh）`;
      },
      verify: env => env.executable
    },
    {
      id: "inc-log",
      level: "P3 排错",
      title: "海量日志应急分析：统计高频攻击 IP 报错次数",
      symptom: "安全告警触发！请用管道命令从 `/var/log/access.log` 中过滤出包含 `FAILED` 的记录并统计总行数。",
      clues: ["使用 grep FAILED /var/log/access.log 查看失败记录", "结合管道与 wc -l：grep FAILED /var/log/access.log | wc -l"],
      initEnv: () => ({ counted: false }),
      exec(cmd, env) {
        if (cmd.includes("grep") && cmd.includes("FAILED") && cmd.includes("|") && cmd.includes("wc")) {
          env.counted = true;
          return "42\n[排查完成：共检出 42 条 FAILED 异常登录尝试]";
        }
        if (cmd.includes("grep") && cmd.includes("FAILED")) {
          return "Nov 29 09:01 FAILED login from 10.0.0.99\nNov 29 09:02 FAILED login from 10.0.0.99\n... (共 42 行，请用 | wc -l 精确统计)";
        }
        return `已执行: ${cmd}（提示：试试 grep FAILED /var/log/access.log | wc -l）`;
      },
      verify: env => env.counted
    }
  ];

  let activeId = INCIDENTS[0].id;
  let envMap = {};
  let logMap = {};

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function getDoneList() {
    const s = window.AppStore || {};
    s.incidentsDone ||= [];
    return s.incidentsDone;
  }

  function ensureEnv(inc) {
    if (!envMap[inc.id]) {
      envMap[inc.id] = inc.initEnv();
      logMap[inc.id] = [{ kind: "system", text: `[事故现场已加载] ${inc.title}\n请使用常见 Linux 命令排查并修复问题。` }];
    }
    return envMap[inc.id];
  }

  function renderPage(mainEl) {
    const doneList = getDoneList();
    const inc = INCIDENTS.find(i => i.id === activeId) || INCIDENTS[0];
    const env = ensureEnv(inc);
    const fixed = inc.verify(env) || doneList.includes(inc.id);

    mainEl.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">INCIDENT RESPONSE · 真实故障排查挑战赛</span>
          <h1>线上事故排错实验室（6 大经典场景）</h1>
          <p>模拟真实 Linux 服务器故障现场，通过命令行诊断、定位并修复问题，每修复 1 关奖励 +60 XP。</p>
        </div>
        <div class="heading-actions">
          <span class="status-pill ${doneList.length === INCIDENTS.length ? "done" : ""}">已修复 ${doneList.length} / ${INCIDENTS.length}</span>
        </div>
      </div>

      <div class="lab-selector">
        ${INCIDENTS.map(item => {
          const isDone = doneList.includes(item.id);
          return `<button class="lab-tab ${item.id === inc.id ? "active" : ""}" data-inc-select="${item.id}">
            <small>${escapeHtml(item.level)} ${isDone ? "· ✅ 已修复" : ""}</small>
            <strong>${escapeHtml(item.title)}</strong>
          </button>`;
        }).join("")}
      </div>

      <div class="lab-workspace">
        <div class="lab-left">
          <section class="card">
            <div class="section-title">
              <span class="eyebrow">${escapeHtml(inc.level)} 事故工单</span>
              <span class="status-pill ${fixed ? "done" : ""}">${fixed ? "✅ 已修复" : "🔴 故障中"}</span>
            </div>
            <h2 style="margin:6px 0 8px;font-size:18px">${escapeHtml(inc.title)}</h2>
            <p class="small">${escapeHtml(inc.symptom)}</p>
            <details style="margin-top:12px">
              <summary class="small" style="cursor:pointer;font-weight:700;color:var(--green-dark)">💡 排查思路提示（卡住时展开）</summary>
              <ol class="small muted" style="padding-left:18px;margin-top:8px">
                ${inc.clues.map(c => `<li>${escapeHtml(c)}</li>`).join("")}
              </ol>
            </details>
            <div class="button-row" style="margin-top:14px">
              <button class="button button-outline button-small" id="inc-reset-btn">重置本关故障</button>
            </div>
          </section>
        </div>

        <div class="lab-right">
          <div class="term-shell">
            <div class="term-bar">
              <div class="term-dots"><span></span><span></span><span></span></div>
              <span class="term-title">root@prod-server:~# (${escapeHtml(inc.id)})</span>
              <span class="small" style="color:${fixed ? "#4ade80" : "#fbbf24"}">${fixed ? "系统恢复正常" : "等待修复..."}</span>
            </div>
            <div class="term-output" id="inc-output">
              ${logMap[inc.id].map(l => `<div class="term-line term-${l.kind}">${escapeHtml(l.text)}</div>`).join("")}
            </div>
            <form class="term-input-row" id="inc-form">
              <span class="term-prompt">root@prod-server:~#</span>
              <input type="text" class="term-input" id="inc-input" autocomplete="off" spellcheck="false" placeholder="输入排查或修复命令后按回车...">
            </form>
          </div>
        </div>
      </div>
    `;

    const outEl = mainEl.querySelector("#inc-output");
    if (outEl) outEl.scrollTop = outEl.scrollHeight;

    mainEl.querySelectorAll("[data-inc-select]").forEach(btn => {
      btn.addEventListener("click", () => { activeId = btn.dataset.incSelect; renderPage(mainEl); });
    });
    mainEl.querySelector("#inc-reset-btn")?.addEventListener("click", () => {
      delete envMap[inc.id];
      delete logMap[inc.id];
      renderPage(mainEl);
    });
    mainEl.querySelector("#inc-form")?.addEventListener("submit", e => {
      e.preventDefault();
      const inp = mainEl.querySelector("#inc-input");
      const cmd = (inp?.value || "").trim();
      if (!cmd) return;
      logMap[inc.id].push({ kind: "cmd", text: `root@prod-server:~# ${cmd}` });
      const res = inc.exec(cmd, env);
      logMap[inc.id].push({ kind: "out", text: res });
      if (inc.verify(env) && !doneList.includes(inc.id)) {
        doneList.push(inc.id);
        window.GrowthSystem?.recordActivity(4);
        if (typeof window.saveAppStore === "function") window.saveAppStore();
        logMap[inc.id].push({ kind: "system", text: "🎉 故障已成功修复！系统监控恢复绿色，获得 +60 XP！" });
        if (typeof window.showToast === "function") window.showToast(`🚒 排错成功：${inc.title}（+60 XP）`);
      }
      renderPage(mainEl);
      setTimeout(() => mainEl.querySelector("#inc-input")?.focus(), 0);
    });
  }

  window.IncidentsLab = { renderPage };
})();
