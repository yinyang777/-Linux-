/* Interactive Flashcards, chmod Calculator/Quiz & 2026 Syscall Code Lab */
(function () {
  "use strict";

  const FLASHCARDS = [
    // 2026 新增系统调用
    { id: "sc1", cat: "2026系统调用", q: "open() 打开文件时 O_WRONLY / O_RDONLY / O_RDWR 分别表示什么？失败返回什么？", a: "O_WRONLY 只写、O_RDONLY 只读、O_RDWR 读写；创建文件常配合 O_CREAT。成功返回非负文件描述符 fd，失败返回 -1 并设置 errno。" },
    { id: "sc2", cat: "2026系统调用", q: "errno 错误码 ENOENT 表示什么含义？如何打印可读错误信息？", a: "ENOENT = No such file or directory（无此文件或目录）。失败后立即调用 perror(\"提示\") 或 strerror(errno)，切勿在可能覆盖 errno 的调用之后再读取。" },
    { id: "sc3", cat: "2026系统调用", q: "read() 和 write() 的返回值分别代表什么？", a: "read() 成功返回实际读取的字节数，返回 0 表示到达文件尾 (EOF)，失败返回 -1；write() 成功返回实际写入的字节数，失败返回 -1。" },
    { id: "sc4", cat: "2026系统调用", q: "fork() 调用一次会返回几次？父进程和子进程各自得到什么返回值？", a: "成功时返回两次：父进程收到子进程的 PID（>0），子进程收到 0；创建失败返回 -1（仅在父进程中）。" },
    { id: "sc5", cat: "2026系统调用", q: "exec 系列函数（如 execvp/execl）成功执行后会发生什么？", a: "用新程序映像替换当前进程的代码段和数据段，PID 不变，且成功时不会返回原调用点；只有在 exec 失败时才会返回 -1。" },
    { id: "sc6", cat: "2026系统调用", q: "为什么父进程需要调用 wait() 或 waitpid()？", a: "等待子进程结束并回收其退出状态，避免子进程成为僵尸进程 (Zombie)。" },
    { id: "sc7", cat: "2026系统调用", q: "SIGTERM 与 SIGKILL 的核心区别是什么？", a: "SIGTERM (15) 是可捕获的终止请求，进程可注册信号处理函数执行清理后退出；SIGKILL (9) 不可捕获、不可忽略，内核直接强制终止进程。" },
    { id: "sc8", cat: "2026系统调用", q: "pipe(int fd[2]) 中 fd[0] 和 fd[1] 分别用于什么？通信结束后必须做什么？", a: "fd[0] 为读端，fd[1] 为写端。父子进程应各自关闭不需要的一端；通信结束后必须调用 close() 关闭文件描述符释放资源。" },

    // 常用命令与权限
    { id: "cm1", cat: "命令与权限", q: "bash 中在命令后加 2>&1 表示什么？0、1、2 分别是什么？", a: "将标准错误输出 (2) 重定向合并到标准输出 (1)。0=标准输入 stdin，1=标准输出 stdout，2=标准错误 stderr。" },
    { id: "cm2", cat: "命令与权限", q: "ls -l 首字符 -、d、l 分别代表什么文件类型？", a: "- 表示普通文件，d 表示目录，l 表示符号链接（软链接）。" },
    { id: "cm3", cat: "命令与权限", q: "所有者读写、同组和其他用户只读，对应的 chmod 数字权限是多少？", a: "644（rw- = 4+2 = 6，r-- = 4）。" },
    { id: "cm4", cat: "命令与权限", q: "删除用户并同时删除其 home 主目录应使用哪个命令？", a: "userdel -r 用户名（默认普通用户主目录在 /home/用户名）。" },
    { id: "cm5", cat: "命令与权限", q: "查看各分区 inode 使用率、查看 swap 空间、挂载 /etc/fstab 全部条目分别用什么命令？", a: "inode 使用率：df -i；内存与 swap：free；挂载 fstab 全部：mount -a；卸载：umount。" },
    { id: "cm6", cat: "命令与权限", q: "进程管理：显示所有用户进程、按名终止进程、启动时设优先级分别是什么命令？", a: "ps a（或 ps aux）；按名终止：killall；启动时设优先级：nice（修改已有进程用 renice）。" },

    // vi 与 Emacs
    { id: "ed1", cat: "vi与Emacs", q: "vi 中输入什么命令会在底行显示 '4 lines yanked'？", a: "4yy（复制从当前行开始的 4 行；dd 删除整行；p 粘贴）。" },
    { id: "ed2", cat: "vi与Emacs", q: "vi 中把 10～15 行第一个 abc 替换为 efg，以及全文 This 全部替换为 That 怎么写？", a: ":10,15s/abc/efg ；全文全部替换：:1,$s/This/That/g 或 :%s/This/That/g。" },
    { id: "ed3", cat: "vi与Emacs", q: "vi 中如何让每次编辑操作都在底行显示反馈信息？", a: ":set report=0" },
    { id: "ed4", cat: "vi与Emacs", q: "Emacs 向前翻一屏的快捷键是什么？模式行中的 %% 表示什么？", a: "向前翻一屏：<Ctrl>+v（向后翻一屏 <Alt>+v）；%% 表示只读缓冲区且文本未被修改。" },

    // 网络、设备与开发工具
    { id: "dv1", cat: "网络与开发", q: "第一块 IDE 磁盘设备名？硬盘属于块设备还是字符设备？", a: "/dev/hda（传统 IDE 命名）；硬盘属于块设备 (block device)。" },
    { id: "dv2", cat: "网络与开发", q: "DNS 默认端口？DHCP 动态启停网络接口命令？启动 Apache 服务命令？日志目录？", a: "DNS 端口 53；启停接口：ifup / ifdown；启动 Apache：service httpd start；日志目录：/var/log。" },
    { id: "dv3", cat: "网络与开发", q: "GCC 指定库搜索路径、生成调试信息、指定输出文件名的选项分别是？", a: "-L 指定库文件路径（-l 指定库名），-g 生成 GDB 调试信息，-o 指定输出文件名。" },
    { id: "dv4", cat: "网络与开发", q: "GDB 中查看变量类型、查看变量值、在第 3 行设断点的命令分别是？", a: "查看类型：whatis 变量名；查看值：print 变量名；第 3 行设断点：break 3（或 b 3）。" }
  ];

  const CHMOD_CHALLENGES = [
    { prompt: "【官方第10题】所有者有读和写权限，同组用户和其他用户只能只读访问", expected: "644" },
    { prompt: "【官方综合51】所有用户（u/g/o）均可读可写，但不可执行", expected: "666" },
    { prompt: "【Shell脚本】所有者可读可写可执行，同组和其他用户可读可执行", expected: "755" },
    { prompt: "【私密密钥】仅所有者可读可写，同组和其他用户无任何权限（SSH私钥标准）", expected: "600" },
    { prompt: "【完全只读】所有用户均只能读取，不能修改也不能执行", expected: "444" }
  ];

  const SYSCALL_LABS = [
    {
      id: "sc-io",
      title: "1. 文件 I/O：open / read / write / close 与 errno",
      desc: "补全基于底层系统调用的文件复制关键代码，注意错误检查与返回值。",
      code: [
        "int fd_in = ", { id: "b1", ph: "函数名", ans: ["open"] }, "(\"src.txt\", ", { id: "b2", ph: "只读标志", ans: ["O_RDONLY"] }, ");",
        "\nif (fd_in == ", { id: "b3", ph: "失败返回值", ans: ["-1"] }, ") { ", { id: "b4", ph: "打印错误", ans: ["perror"] }, "(\"open src\"); return 1; }",
        "\nchar buf[256];\nssize_t n;\nwhile ((n = ", { id: "b5", ph: "读取调用", ans: ["read"] }, "(fd_in, buf, sizeof(buf))) > 0) {",
        "\n    ", { id: "b6", ph: "写入调用", ans: ["write"] }, "(1, buf, n); // 输出到标准输出",
        "\n}\n", { id: "b7", ph: "关闭描述符", ans: ["close"] }, "(fd_in);"
      ],
      trace: [
        "[syscall] open(\"src.txt\", O_RDONLY) = 3",
        "[syscall] read(3, buf, 256) = 28  (\"Hello NCRE Linux Syscalls!\\n\")",
        "[syscall] write(1, buf, 28) = 28",
        "[syscall] read(3, buf, 256) = 0   (EOF 到达文件末尾，循环退出)",
        "[syscall] close(3) = 0"
      ]
    },
    {
      id: "sc-pipe",
      title: "2. 进程通信：pipe + fork + wait 父子管道",
      desc: "补全父进程写、子进程读的无名管道通信流程，避免忘记关闭无用端与回收子进程。",
      code: [
        "int fd[2];\nif (", { id: "p1", ph: "创建管道", ans: ["pipe"] }, "(fd) == -1) { perror(\"pipe\"); return 1; }",
        "\npid_t pid = ", { id: "p2", ph: "创建子进程", ans: ["fork"] }, "();",
        "\nif (pid == ", { id: "p3", ph: "子进程返回值", ans: ["0"] }, ") { // 子进程：只读",
        "\n    close(fd[", { id: "p4", ph: "关闭写端下标", ans: ["1"] }, "]);",
        "\n    char msg[64]; read(fd[0], msg, sizeof(msg));",
        "\n    close(fd[0]);\n    return 0;\n} else if (pid > 0) { // 父进程：只写",
        "\n    close(fd[", { id: "p5", ph: "关闭读端下标", ans: ["0"] }, "]);",
        "\n    write(fd[1], \"hi\", 2);\n    close(fd[1]);",
        "\n    ", { id: "p6", ph: "等待子进程", ans: ["wait", "waitpid"] }, "(NULL); // 回收子进程\n}"
      ],
      trace: [
        "[syscall] pipe([3, 4]) = 0  (fd[0]=3 读端, fd[1]=4 写端)",
        "[syscall] fork() -> 父进程返回 pid=2048，子进程返回 0",
        "[父进程 2047] close(3); write(4, \"hi\", 2) = 2; close(4);",
        "[子进程 2048] close(4); read(3, msg, 64) = 2 (\"hi\"); close(3); exit(0);",
        "[父进程 2047] wait(NULL) = 2048 (子进程已回收，无僵尸进程)"
      ]
    },
    {
      id: "sc-sig",
      title: "3. 信号处理：捕获 SIGTERM 执行清理",
      desc: "对应官方第 39 题：注册 SIGTERM 处理函数，在收到终止信号时安全清理退出。",
      code: [
        "volatile sig_atomic_t stop = 0;",
        "\nvoid handle_term(int sig) { stop = 1; }",
        "\nint main() {",
        "\n    ", { id: "s1", ph: "注册信号函数", ans: ["signal"] }, "(", { id: "s2", ph: "可捕获终止信号", ans: ["SIGTERM"] }, ", handle_term);",
        "\n    while (!stop) { pause(); }",
        "\n    // 执行资源清理后正常退出",
        "\n    return 0;\n}"
      ],
      trace: [
        "[syscall] signal(SIGTERM, handle_term) 注册成功",
        "[外部事件] kill -15 <pid> 发送 SIGTERM 信号",
        "[回调触发] handle_term(15) 将 stop 置为 1",
        "[主循环退出] 执行清理操作，进程以状态码 0 优雅退出"
      ]
    }
  ];

  let fcCategory = "全部";
  let fcOnlyUnmastered = false;
  let fcIndex = 0;
  let fcFlipped = false;

  let chmodBits = [6, 4, 4]; // u, g, o
  let chmodChallengeIdx = 0;
  let chmodFeedback = "";

  let activeScLab = "sc-io";
  let scInputs = {};
  let scResult = null;

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function getMasteryMap() {
    if (!window.AppStore) return {};
    window.AppStore.flashcards ||= {};
    return window.AppStore.flashcards;
  }

  function saveMastery() {
    if (typeof window.saveAppStore === "function") window.saveAppStore();
  }

  function renderFlashcardsPage(targetMain) {
    const mastery = getMasteryMap();
    const categories = ["全部", ...Array.from(new Set(FLASHCARDS.map(c => c.cat)))];
    let list = FLASHCARDS.filter(c => fcCategory === "全部" || c.cat === fcCategory);
    if (fcOnlyUnmastered) list = list.filter(c => mastery[c.id] !== "known");
    if (fcIndex >= list.length) fcIndex = Math.max(0, list.length - 1);
    const card = list[fcIndex];

    const knownTotal = FLASHCARDS.filter(c => mastery[c.id] === "known").length;

    targetMain.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">ACTIVE RECALL FLASHCARDS</span>
          <h1>高频考点交互闪卡</h1>
          <p>涵盖 2026 新增系统调用、常用命令、vi/Emacs 与网络开发高频考点。点击卡片或按空格键翻面。</p>
        </div>
        <div class="heading-actions">
          <span class="status-pill done">已掌握 ${knownTotal} / ${FLASHCARDS.length}</span>
        </div>
      </div>

      <div class="fc-toolbar card">
        <div class="fc-cats">
          ${categories.map(cat => `<button class="button button-small ${cat === fcCategory ? "" : "button-outline"}" data-fc-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`).join("")}
        </div>
        <label class="fc-toggle">
          <input type="checkbox" id="fc-unmastered" ${fcOnlyUnmastered ? "checked" : ""}> 只看未掌握
        </label>
      </div>

      ${!card ? `
        <div class="card empty-state">
          <h2>当前筛选下已全部掌握！</h2>
          <p>可以取消“只看未掌握”或切换其他分类继续复习。</p>
          <button class="button" id="fc-reset-filter">显示全部闪卡</button>
        </div>
      ` : `
        <div class="fc-stage">
          <div class="fc-card ${fcFlipped ? "flipped" : ""}" id="fc-card-box" tabindex="0" role="button" aria-label="点击翻转闪卡">
            <div class="fc-face fc-front">
              <div class="fc-meta">
                <span class="eyebrow">${escapeHtml(card.cat)}</span>
                <span class="small muted">${fcIndex + 1} / ${list.length} · ${mastery[card.id] === "known" ? "✅ 已掌握" : mastery[card.id] === "fuzzy" ? "🟡 模糊" : "⚪ 未标记"}</span>
              </div>
              <div class="fc-question">${escapeHtml(card.q)}</div>
              <div class="fc-tip">点击卡片或按空格键查看答案</div>
            </div>
            <div class="fc-face fc-back">
              <div class="fc-meta">
                <span class="eyebrow">参考解析 · ${escapeHtml(card.cat)}</span>
                <span class="small muted">${fcIndex + 1} / ${list.length}</span>
              </div>
              <div class="fc-answer">${escapeHtml(card.a)}</div>
              <div class="fc-tip">请诚实评估你的掌握程度</div>
            </div>
          </div>

          <div class="fc-controls">
            <button class="button button-outline" id="fc-prev" ${fcIndex === 0 ? "disabled" : ""}>← 上一张</button>
            <div class="button-row">
              <button class="button button-outline" data-fc-mark="unknown">不会（继续留着）</button>
              <button class="button button-secondary" data-fc-mark="fuzzy">有点模糊</button>
              <button class="button" data-fc-mark="known">已掌握 ✓</button>
            </div>
            <button class="button button-outline" id="fc-next" ${fcIndex >= list.length - 1 ? "disabled" : ""}>下一张 →</button>
          </div>
        </div>
      `}
    `;

    targetMain.querySelectorAll("[data-fc-cat]").forEach(btn => {
      btn.addEventListener("click", () => { fcCategory = btn.dataset.fcCat; fcIndex = 0; fcFlipped = false; renderFlashcardsPage(targetMain); });
    });
    targetMain.querySelector("#fc-unmastered")?.addEventListener("change", e => {
      fcOnlyUnmastered = e.target.checked; fcIndex = 0; fcFlipped = false; renderFlashcardsPage(targetMain);
    });
    targetMain.querySelector("#fc-reset-filter")?.addEventListener("click", () => {
      fcCategory = "全部"; fcOnlyUnmastered = false; fcIndex = 0; fcFlipped = false; renderFlashcardsPage(targetMain);
    });
    targetMain.querySelector("#fc-card-box")?.addEventListener("click", () => {
      fcFlipped = !fcFlipped;
      targetMain.querySelector("#fc-card-box")?.classList.toggle("flipped", fcFlipped);
    });
    targetMain.querySelector("#fc-prev")?.addEventListener("click", () => {
      if (fcIndex > 0) { fcIndex--; fcFlipped = false; renderFlashcardsPage(targetMain); }
    });
    targetMain.querySelector("#fc-next")?.addEventListener("click", () => {
      if (fcIndex < list.length - 1) { fcIndex++; fcFlipped = false; renderFlashcardsPage(targetMain); }
    });
    targetMain.querySelectorAll("[data-fc-mark]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!card) return;
        mastery[card.id] = btn.dataset.fcMark;
        saveMastery();
        fcFlipped = false;
        if (fcIndex < list.length - 1) fcIndex++;
        renderFlashcardsPage(targetMain);
      });
    });
  }

  function bitsToSym(num) {
    return (num & 4 ? "r" : "-") + (num & 2 ? "w" : "-") + (num & 1 ? "x" : "-");
  }

  function renderToolsPage(targetMain) {
    const octal = chmodBits.join("");
    const sym = "-" + chmodBits.map(bitsToSym).join("");
    const challenge = CHMOD_CHALLENGES[chmodChallengeIdx];
    const scLab = SYSCALL_LABS.find(l => l.id === activeScLab) || SYSCALL_LABS[0];

    const renderCodeHtml = () => scLab.code.map(part => {
      if (typeof part === "string") return escapeHtml(part);
      const val = scInputs[part.id] || "";
      const statusClass = scResult ? (scResult.details[part.id] ? "ok" : "bad") : "";
      return `<input type="text" class="code-blank ${statusClass}" data-sc-blank="${part.id}" value="${escapeHtml(val)}" placeholder="${escapeHtml(part.ph)}" size="${Math.max(part.ph.length + 2, 8)}">`;
    }).join("");

    targetMain.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">INTERACTIVE EXAM TRAINERS</span>
          <h1>专项互动训练工具</h1>
          <p>针对考试最高频的两大拿分模块：文件权限数字/符号互转、2026 新增系统调用代码补全与执行跟踪。</p>
        </div>
      </div>

      <section class="card" style="margin-bottom:24px">
        <div class="section-title">
          <div>
            <span class="eyebrow">TOOL 01 · DAY 10 权限专项</span>
            <h2 style="margin:4px 0 0">交互式 chmod 权限计算器与挑战</h2>
          </div>
          <div class="chmod-readout">
            <span class="chmod-octal">${octal}</span>
            <code class="chmod-sym">${sym}</code>
            <code>chmod ${octal} file.txt</code>
          </div>
        </div>

        <div class="chmod-matrix">
          ${["所有者 (u)", "同组用户 (g)", "其他用户 (o)"].map((label, idx) => `
            <div class="chmod-col">
              <strong>${label} = ${chmodBits[idx]}</strong>
              <label><input type="checkbox" data-chmod-bit="${idx}:4" ${chmodBits[idx] & 4 ? "checked" : ""}> 读 r (4)</label>
              <label><input type="checkbox" data-chmod-bit="${idx}:2" ${chmodBits[idx] & 2 ? "checked" : ""}> 写 w (2)</label>
              <label><input type="checkbox" data-chmod-bit="${idx}:1" ${chmodBits[idx] & 1 ? "checked" : ""}> 执行 x (1)</label>
            </div>
          `).join("")}
        </div>

        <div class="chmod-challenge-box">
          <div>
            <span class="eyebrow">实战出题 (${chmodChallengeIdx + 1}/${CHMOD_CHALLENGES.length})</span>
            <p style="margin:4px 0 0"><strong>${escapeHtml(challenge.prompt)}</strong></p>
          </div>
          <div class="button-row">
            <button class="button" id="chmod-check-btn">校验当前权限 (${octal})</button>
            <button class="button button-outline" id="chmod-next-btn">换一题</button>
          </div>
        </div>
        ${chmodFeedback ? `<div class="result-box ${chmodFeedback.startsWith("正确") ? "correct" : "wrong"}" style="margin-top:12px"><strong>${escapeHtml(chmodFeedback)}</strong></div>` : ""}
      </section>

      <section class="card">
        <div class="section-title">
          <div>
            <span class="eyebrow">TOOL 02 · 2026 大纲新增重点（第 6 周）</span>
            <h2 style="margin:4px 0 0">系统调用与进程通信代码补全实验室</h2>
          </div>
          <div class="button-row">
            ${SYSCALL_LABS.map(l => `<button class="button button-small ${l.id === scLab.id ? "" : "button-outline"}" data-sc-select="${l.id}">${escapeHtml(l.title.split("：")[0])}</button>`).join("")}
          </div>
        </div>
        <p class="small muted">${escapeHtml(scLab.desc)}</p>

        <pre class="code-lab-pre"><code>${renderCodeHtml()}</code></pre>

        <div class="button-row" style="margin-top:14px">
          <button class="button" id="sc-run-btn">批改并模拟运行</button>
          <button class="button button-secondary" id="sc-fill-btn">填入参考答案</button>
          <button class="button button-outline" id="sc-clear-btn">清空重做</button>
        </div>

        ${scResult ? `
          <div class="result-box ${scResult.allOk ? "correct" : "partial"}" style="margin-top:14px">
            <strong>${scResult.allOk ? "全部正确！模拟内核执行轨迹如下：" : `已正确 ${scResult.okCount}/${scResult.total} 空，标红处请修改后重试。`}</strong>
            ${scResult.allOk ? `<pre class="trace-box">${escapeHtml(scLab.trace.join("\n"))}</pre>` : ""}
          </div>
        ` : ""}
      </section>
    `;

    targetMain.querySelectorAll("[data-chmod-bit]").forEach(cb => {
      cb.addEventListener("change", () => {
        const [idx, bit] = cb.dataset.chmodBit.split(":").map(Number);
        if (cb.checked) chmodBits[idx] |= bit;
        else chmodBits[idx] &= ~bit;
        chmodFeedback = "";
        renderToolsPage(targetMain);
      });
    });
    targetMain.querySelector("#chmod-check-btn")?.addEventListener("click", () => {
      if (octal === challenge.expected) {
        chmodFeedback = `正确！权限 ${octal} (${sym}) 完全符合题目要求。`;
      } else {
        chmodFeedback = `当前为 ${octal}，与题目要求不符，请再核对每组 r(4)+w(2)+x(1) 之和。`;
      }
      renderToolsPage(targetMain);
    });
    targetMain.querySelector("#chmod-next-btn")?.addEventListener("click", () => {
      chmodChallengeIdx = (chmodChallengeIdx + 1) % CHMOD_CHALLENGES.length;
      chmodFeedback = "";
      renderToolsPage(targetMain);
    });

    targetMain.querySelectorAll("[data-sc-select]").forEach(btn => {
      btn.addEventListener("click", () => { activeScLab = btn.dataset.scSelect; scResult = null; renderToolsPage(targetMain); });
    });
    targetMain.querySelectorAll("[data-sc-blank]").forEach(inp => {
      inp.addEventListener("input", () => { scInputs[inp.dataset.scBlank] = inp.value; });
    });
    targetMain.querySelector("#sc-run-btn")?.addEventListener("click", () => {
      const blanks = scLab.code.filter(p => typeof p !== "string");
      const details = {};
      let okCount = 0;
      for (const b of blanks) {
        const val = (scInputs[b.id] || "").trim();
        const ok = b.ans.some(a => a === val);
        details[b.id] = ok;
        if (ok) okCount++;
      }
      scResult = { details, okCount, total: blanks.length, allOk: okCount === blanks.length };
      renderToolsPage(targetMain);
    });
    targetMain.querySelector("#sc-fill-btn")?.addEventListener("click", () => {
      for (const p of scLab.code) if (typeof p !== "string") scInputs[p.id] = p.ans[0];
      scResult = null;
      renderToolsPage(targetMain);
    });
    targetMain.querySelector("#sc-clear-btn")?.addEventListener("click", () => {
      for (const p of scLab.code) if (typeof p !== "string") delete scInputs[p.id];
      scResult = null;
      renderToolsPage(targetMain);
    });
  }

  window.InteractiveTools = {
    renderFlashcardsPage,
    renderToolsPage
  };
})();
