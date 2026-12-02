/* Zero-to-Hero 8-Unit Closed-Loop Linux Course: Learn -> Quiz -> Terminal -> Unlock */
(function () {
  "use strict";

  const UNITS = [
    {
      id: "L01",
      title: "认识 Linux 与目录树",
      est: "5 分钟",
      summary: "告别 Windows 的 C/D 盘思维，理解 Linux 一切从根目录 / 开始的树形世界。",
      lessonHtml: `
        <p>与 Windows 的 <code>C:\\</code>、<code>D:\\</code> 不同，Linux 只有一棵倒挂的目录树，所有文件和设备都挂载在根目录 <code>/</code> 下：</p>
        <table>
          <thead><tr><th>核心目录</th><th>作用（类比）</th><th>常见文件示例</th></tr></thead>
          <tbody>
            <tr><td><code>/home</code></td><td>普通用户的“我的文档”</td><td><code>/home/student</code>（简写为 <code>~</code>）</td></tr>
            <tr><td><code>/etc</code></td><td>系统与应用配置中心</td><td><code>/etc/fstab</code>、<code>/etc/hosts</code>、<code>/etc/passwd</code></td></tr>
            <tr><td><code>/var/log</code></td><td>系统与应用日志库</td><td><code>/var/log/syslog</code>（排错必看）</td></tr>
            <tr><td><code>/tmp</code></td><td>全局临时文件中转站</td><td>所有用户可读写，重启可能清空</td></tr>
            <tr><td><code>/dev</code></td><td>硬件设备抽象文件</td><td><code>/dev/sda1</code>、<code>/dev/hda</code>（一切皆文件）</td></tr>
          </tbody>
        </table>
      `,
      quiz: [
        { q: "Linux 系统中，普通用户的主目录默认位于哪个顶层目录下？", opts: ["/etc", "/home", "/var", "/dev"], ans: 1, exp: "普通用户主目录通常在 /home/用户名，波浪号 ~ 代表当前用户主目录。" },
        { q: "排查系统或服务报错时，日志通常保存在哪里？", opts: ["/var/log", "/tmp/log", "/etc/log", "/bin/log"], ans: 0, exp: "Linux 系统与应用日志默认集中在 /var/log 目录。" }
      ],
      terminalTask: {
        desc: "在快捷终端中查看系统目录 `/etc/hosts` 的内容，并查看当前所在路径。",
        hint: "依次输入：pwd 和 cat /etc/hosts",
        sampleCmd: "pwd ; cat /etc/hosts"
      },
      resources: [
        { name: "菜鸟教程 · Linux 系统目录结构", url: "https://www.runoob.com/linux/linux-system-contents.html" },
        { name: "鸟哥的 Linux 私房菜（基础篇）", url: "https://linux.vbird.org/" }
      ]
    },
    {
      id: "L02",
      title: "终端导航三件套（pwd / cd / ls）",
      est: "6 分钟",
      summary: "掌握绝对路径与相对路径，在命令行里像文件管理器一样自由穿梭。",
      lessonHtml: `
        <ul>
          <li><code>pwd</code>（Print Working Directory）：显示你当前站在哪个目录。</li>
          <li><code>cd 路径</code>（Change Directory）：切换目录。常用快捷写法：<code>cd ~</code> 回主目录、<code>cd ..</code> 回上一级、<code>cd -</code> 回上一次目录。</li>
          <li><code>ls</code>（List）：列出目录内容。高频组合：<code>ls -l</code>（详细权限/大小）、<code>ls -a</code>（含隐藏文件）、<code>ls -la</code>。</li>
        </ul>
        <p><strong>绝对路径 vs 相对路径</strong>：以 <code>/</code> 开头的是绝对路径（如 <code>/tmp/source</code>），不以 <code>/</code> 开头的是相对路径（相对当前目录）。</p>
      `,
      quiz: [
        { q: "在终端中执行 cd ~ 会切换到哪里？", opts: ["根目录 /", "当前用户的主目录", "上一级目录", "/root 目录"], ans: 1, exp: "~ 会由 Shell 展开为当前登录用户的主目录（HOME）。" },
        { q: "想查看当前目录下包括隐藏文件在内的详细权限列表，应使用？", opts: ["ls -la", "cd -la", "pwd -a", "cat -l"], ans: 0, exp: "-l 显示详细信息，-a 显示以点开头的隐藏文件。" }
      ],
      terminalTask: {
        desc: "切换到 `/tmp/source` 目录，并用 `ls -l` 查看里面的文件。",
        hint: "输入：cd /tmp/source 然后 ls -l",
        sampleCmd: "cd /tmp/source ; ls -l"
      },
      resources: [
        { name: "Linux Journey · The Command Line", url: "https://linuxjourney.com/" },
        { name: "Datawhale Easy-Linux 零基础开源教程", url: "https://github.com/datawhalechina/easy-linux" }
      ]
    },
    {
      id: "L03",
      title: "文件与目录增删改查",
      est: "7 分钟",
      summary: "熟练使用 mkdir、touch、cp、mv、rm，并牢记安全删除红线。",
      lessonHtml: `
        <ul>
          <li><code>mkdir -p a/b/c</code>：一次性创建多级目录，已存在也不报错。</li>
          <li><code>touch file.txt</code>：新建空文件（或更新文件时间戳）。</li>
          <li><code>cp -r 源目录 目标目录</code>：复制目录必须加 <code>-r</code> 递归选项。</li>
          <li><code>mv 旧路径 新路径</code>：同目录内是<strong>重命名</strong>，跨目录是<strong>移动</strong>。</li>
          <li><code>rm -r 目录</code>：删除目录。⚠️ <strong>安全红线</strong>：使用 <code>rm -rf</code> 前务必先 <code>pwd</code> 确认路径！</li>
        </ul>
      `,
      quiz: [
        { q: "需要一次性创建多层嵌套目录 project/src/utils，最方便的命令是？", opts: ["mkdir project/src/utils", "mkdir -p project/src/utils", "touch -p project/src/utils", "cp -r project/src/utils"], ans: 1, exp: "-p（parents）会自动创建沿途不存在的父目录。" },
        { q: "以下哪条命令可以把 a.txt 重命名为 b.txt？", opts: ["cp a.txt b.txt", "mv a.txt b.txt", "rm a.txt b.txt", "ln a.txt b.txt"], ans: 1, exp: "mv 在同一目录下移动文件即实现重命名。" }
      ],
      terminalTask: {
        desc: "在主目录创建 `learn/demo` 目录，并在里面新建 `hello.txt`。",
        hint: "输入：mkdir -p ~/learn/demo ; touch ~/learn/demo/hello.txt",
        sampleCmd: "mkdir -p ~/learn/demo ; touch ~/learn/demo/hello.txt ; tree ~/learn"
      },
      resources: [
        { name: "LinuxCommand.org 命令行教程", url: "https://linuxcommand.org/" },
        { name: "Linux 命令大全在线查询", url: "https://wangchujiang.com/linux-command/" }
      ]
    },
    {
      id: "L04",
      title: "文本查看与 grep 精准检索",
      est: "6 分钟",
      summary: "像老手一样快速翻看日志：cat、head、tail、grep 与 wc 统计。",
      lessonHtml: `
        <ul>
          <li><code>cat file</code>：一次性输出全文（适合小文件）。</li>
          <li><code>head -n 5 file</code> / <code>tail -n 5 file</code>：只看前 5 行或最后 5 行。</li>
          <li><code>grep -ni "error" app.log</code>：<code>-n</code> 显示行号，<code>-i</code> 忽略大小写，<code>-v</code> 反向排除。</li>
          <li><code>wc -l file</code>：统计文本行数（<code>-w</code> 单词数，<code>-c</code> 字节数）。</li>
        </ul>
      `,
      quiz: [
        { q: "要在日志 app.log 中忽略大小写搜索 error 并显示行号，应使用？", opts: ["grep -ni error app.log", "cat -ni error app.log", "find -ni error app.log", "head -ni error app.log"], ans: 0, exp: "grep 的 -n 显示行号，-i 忽略大小写。" },
        { q: "统计某个文件一共有多少行，最直接的命令是？", opts: ["wc -l 文件名", "ls -l 文件名", "tail -l 文件名", "cat -l 文件名"], ans: 0, exp: "wc -l 专门用于统计行数。" }
      ],
      terminalTask: {
        desc: "在 `~/logs/app.log` 中搜索包含 `ERROR` 的行并显示行号。",
        hint: "输入：grep -n ERROR ~/logs/app.log",
        sampleCmd: "grep -n ERROR ~/logs/app.log"
      },
      resources: [
        { name: "Explainshell · 命令参数可视化拆解", url: "https://explainshell.com/" },
        { name: "tldr · 极简实用命令示例", url: "https://tldr.sh/" }
      ]
    },
    {
      id: "L05",
      title: "管道、重定向与通配符（Linux 灵魂）",
      est: "7 分钟",
      summary: "把小命令串联成强大流水线：|、>、>>、2>&1 与通配符。",
      lessonHtml: `
        <ul>
          <li><strong>管道符 <code>|</code></strong>：把前一个命令的标准输出，直接喂给下一个命令作为输入（如 <code>grep ERROR app.log | wc -l</code>）。</li>
          <li><strong>重定向 <code>&gt;</code> 与 <code>&gt;&gt;</code></strong>：<code>&gt;</code> 覆盖写入文件，<code>&gt;&gt;</code> 追加到文件末尾。</li>
          <li><strong>错误合并 <code>2&gt;&amp;1</code></strong>：文件描述符 <code>0</code>=标准输入、<code>1</code>=标准输出、<code>2</code>=标准错误，<code>2&gt;&amp;1</code> 把错误也合并到标准输出。</li>
          <li><strong>通配符</strong>：<code>*</code> 匹配任意长度字符，<code>?</code> 匹配单个字符，<code>[0-9]</code> 匹配单个数字。</li>
        </ul>
      `,
      quiz: [
        { q: "在 Bash 中，命令后加 2>&1 的含义是？", opts: ["把标准输出写入文件 1", "把标准错误输出重定向到标准输出", "把标准输入重定向到错误输出", "后台运行命令"], ans: 1, exp: "2 代表标准错误 stderr，>&1 表示合并到标准输出 stdout。" },
        { q: "目录中有 chapter、chapter1、chapter123、oschapter1，执行 ls chapter[0-9]* 会匹配？", opts: ["全部 4 个", "chapter1 和 chapter123", "chapter 和 chapter1", "只有 chapter1"], ans: 1, exp: "必须以 chapter 开头且紧跟一个数字。" }
      ],
      terminalTask: {
        desc: "用管道统计 `~/logs/app.log` 中 `ERROR` 的行数。",
        hint: "输入：grep ERROR ~/logs/app.log | wc -l",
        sampleCmd: "grep ERROR ~/logs/app.log | wc -l"
      },
      resources: [
        { name: "Command Line Challenge · 单行管道挑战", url: "https://cmdchallenge.com/" },
        { name: "OverTheWire: Bandit 命令行闯关游戏", url: "https://overthewire.org/wargames/bandit/" }
      ]
    },
    {
      id: "L06",
      title: "彻底搞懂文件权限（chmod 与 rwx）",
      est: "7 分钟",
      summary: "不再死背 755 和 644，30 秒掌握数字权限与符号权限换算。",
      lessonHtml: `
        <p>执行 <code>ls -l</code> 看到类似 <code>-rw-r--r--</code> 的 10 个字符：</p>
        <ul>
          <li>第 1 位：文件类型（<code>-</code> 普通文件，<code>d</code> 目录，<code>l</code> 软链接）。</li>
          <li>后 9 位分 3 组：<strong>所有者 (u)</strong>、<strong>同组用户 (g)</strong>、<strong>其他用户 (o)</strong>。</li>
          <li>权限权重：<strong>读 r = 4</strong>、<strong>写 w = 2</strong>、<strong>执行 x = 1</strong>。</li>
          <li>常见组合：<code>644</code> = <code>rw-r--r--</code>（普通文档）；<code>755</code> = <code>rwxr-xr-x</code>（可执行脚本/目录）；<code>600</code> = <code>rw-------</code>（私密密钥）。</li>
        </ul>
      `,
      quiz: [
        { q: "权限串 lrwxr--r-- 的首字符 l 表示这是什么文件？", opts: ["普通文件", "目录", "软链接（符号链接）", "块设备"], ans: 2, exp: "l 表示 symbolic link（软链接）。" },
        { q: "所有者可读可写可执行，同组和其他用户只读可执行，数字权限是？", opts: ["644", "755", "777", "655"], ans: 1, exp: "rwx=7, r-x=5, r-x=5，即 755。" }
      ],
      terminalTask: {
        desc: "创建一个 `script.sh` 文件并赋权为 `755`，再用 `ls -l script.sh` 验证。",
        hint: "输入：touch ~/script.sh ; chmod 755 ~/script.sh ; ls -l ~/script.sh",
        sampleCmd: "touch ~/script.sh ; chmod 755 ~/script.sh ; ls -l ~/script.sh"
      },
      resources: [
        { name: "站内工具 · chmod 交互式权限计算器", url: "#toolbox" },
        { name: "菜鸟教程 · Linux 文件基本属性", url: "https://www.runoob.com/linux/linux-file-attr-permission.html" }
      ]
    },
    {
      id: "L07",
      title: "进程、内存与磁盘巡检",
      est: "6 分钟",
      summary: "服务器卡了怎么查？掌握 ps、kill、df -h/-i 与 free 巡检四板斧。",
      lessonHtml: `
        <ul>
          <li><code>ps aux</code>：查看当前所有用户的运行进程及 PID、CPU、内存占用。</li>
          <li><code>kill PID</code> / <code>killall 进程名</code>：终止指定进程（默认发送可清理的 <code>SIGTERM</code>）。</li>
          <li><code>df -h</code> 查看磁盘容量使用率；<code>df -i</code> 查看 <strong>inode</strong> 使用率（小文件太多会导致磁盘还有空间但无法新建文件）。</li>
          <li><code>free</code>：同时查看物理内存（Mem）和交换空间（Swap）。</li>
        </ul>
      `,
      quiz: [
        { q: "查看系统中各个分区的 inode 使用情况，应使用哪条命令？", opts: ["df -i", "free -i", "ps -i", "du -i"], ans: 0, exp: "df -i 专门显示各挂载分区的 inode 总数与使用率。" },
        { q: "查看物理内存和 swap 交换空间使用情况的命令是？", opts: ["df", "free", "lsblk", "mount"], ans: 1, exp: "free 会同时输出 Mem 和 Swap 行。" }
      ],
      terminalTask: {
        desc: "在终端中依次运行 `ps aux`、`df -i` 和 `free` 进行一次系统体检。",
        hint: "输入：ps aux ; df -i ; free",
        sampleCmd: "ps aux ; df -i ; free"
      },
      resources: [
        { name: "Linux Tools Quick Tutorial · 系统监控", url: "https://linuxtools-rst.readthedocs.io/zh_CN/latest/tool/" },
        { name: "MIT Missing Semester 中文版", url: "https://missing-semester-cn.github.io/" }
      ]
    },
    {
      id: "L08",
      title: "编写你的第一个 Bash 自动化脚本",
      est: "8 分钟",
      summary: "把多条命令写成脚本自动执行：shebang、变量、条件判断与语法检查。",
      lessonHtml: `
        <pre><code>#!/bin/bash
name="Linux"
echo "Hello, \${name}!"
if [ "$name" == "Linux" ]; then
  echo "准备起飞！"
fi</code></pre>
        <ul>
          <li>首行 <code>#!/bin/bash</code>（Shebang）声明脚本解释器。</li>
          <li>变量赋值等号两侧<strong>不能有空格</strong>（<code>nu=aaa</code>）；拼接字母时用花括号明确边界（<code>\${nu}bbb</code>）。</li>
          <li>运行前可用 <code>bash -n script.sh</code> 只检查语法不执行，用 <code>bash -x script.sh</code> 逐行跟踪调试。</li>
        </ul>
      `,
      quiz: [
        { q: "已知 nu=aaa，希望把 nu 改成 aaabbb，正确的写法是？", opts: ["nu=$nubbb", "nu=${nu}bbb", "nu = ${nu}bbb", "set nu=aaabbb"], ans: 1, exp: "花括号 ${nu} 用于界定变量名边界，且等号两侧不能有空格。" },
        { q: "只检查 Shell 脚本语法错误而不真正执行它，应使用？", opts: ["bash -n script.sh", "bash -r script.sh", "bash -c script.sh", "bash -v script.sh"], ans: 0, exp: "bash -n（noexec）仅做语法检查。" }
      ],
      terminalTask: {
        desc: "在终端中对预置脚本 `~/guess.sh` 执行语法检查 `bash -n ~/guess.sh`。",
        hint: "输入：bash -n ~/guess.sh",
        sampleCmd: "bash -n ~/guess.sh"
      },
      resources: [
        { name: "阮一峰《Bash 脚本教程》（网道）", url: "https://wangdoc.com/bash/" },
        { name: "站内实战 · Shell 自动化脚本工坊", url: "#shell" }
      ]
    }
  ];

  let activeUnitId = "L01";
  let stepIndex = 0; // 0=学, 1=答, 2=实操
  let quizSelections = {};
  let quizChecked = false;
  let terminalDoneMap = {};

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function getDoneList() {
    const s = window.AppStore || {};
    s.beginnerDone ||= [];
    return s.beginnerDone;
  }

  function markUnitComplete(unitId) {
    const list = getDoneList();
    if (!list.includes(unitId)) list.push(unitId);
    window.GrowthSystem?.recordActivity(3);
    if (typeof window.saveAppStore === "function") window.saveAppStore();
  }

  function renderPage(mainEl) {
    const doneList = getDoneList();
    const unit = UNITS.find(u => u.id === activeUnitId) || UNITS[0];
    const isUnitDone = doneList.includes(unit.id);
    const quizAllRight = quizChecked && unit.quiz.every((q, i) => Number(quizSelections[`${unit.id}-${i}`]) === q.ans);

    mainEl.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">ZERO-TO-HERO · 先学后答闭环路径</span>
          <h1>零基础 Linux 互动微课（8 关通关）</h1>
          <p>每关遵循「1. 先学图文微课 → 2. 后答随堂小测 → 3. 终端动手实操 → 4. 获得 XP 闭环通关」，零门槛系统入门。</p>
        </div>
        <div class="heading-actions">
          <span class="status-pill ${doneList.length === UNITS.length ? "done" : ""}">已通关 ${doneList.length} / ${UNITS.length}</span>
        </div>
      </div>

      <div class="beginner-layout">
        <aside class="beginner-rail">
          ${UNITS.map((u, idx) => {
            const done = doneList.includes(u.id);
            return `<button class="unit-pill ${u.id === unit.id ? "active" : ""} ${done ? "done" : ""}" data-select-unit="${u.id}">
              <span class="unit-idx">${done ? "✓" : idx + 1}</span>
              <div>
                <strong>${escapeHtml(u.title)}</strong>
                <small>${u.id} · ${u.est}</small>
              </div>
            </button>`;
          }).join("")}
        </aside>

        <div class="beginner-stage">
          <div class="card">
            <div class="section-title">
              <div>
                <span class="eyebrow">${unit.id} · 预计 ${unit.est}</span>
                <h2 style="margin:4px 0 0">${escapeHtml(unit.title)}</h2>
                <p class="small muted" style="margin:4px 0 0">${escapeHtml(unit.summary)}</p>
              </div>
              ${isUnitDone ? '<span class="status-pill done">本关已通关</span>' : ""}
            </div>

            <div class="loop-stepper">
              <button class="loop-step ${stepIndex === 0 ? "active" : stepIndex > 0 ? "passed" : ""}" data-loop-step="0"><span>1</span> 先学 · 图文微课</button>
              <button class="loop-step ${stepIndex === 1 ? "active" : stepIndex > 1 ? "passed" : ""}" data-loop-step="1"><span>2</span> 后答 · 随堂小测</button>
              <button class="loop-step ${stepIndex === 2 ? "active" : isUnitDone ? "passed" : ""}" data-loop-step="2"><span>3</span> 动手 · 终端闭环</button>
            </div>

            ${stepIndex === 0 ? `
              <div class="markdown unit-lesson">${unit.lessonHtml}</div>
              <div class="ext-resources">
                <strong>本关配套延伸免费资料</strong>
                <div class="ext-res-links">
                  ${unit.resources.map(r => r.url.startsWith("#")
                    ? `<a class="chip-link" href="${r.url}">${escapeHtml(r.name)}</a>`
                    : `<a class="chip-link" href="${r.url}" target="_blank" rel="noreferrer">${escapeHtml(r.name)} ↗</a>`).join("")}
                </div>
              </div>
              <div class="button-row" style="margin-top:18px">
                <button class="button" id="go-step-quiz">学完了，进入「后答小测」→</button>
              </div>
            ` : stepIndex === 1 ? `
              <div class="unit-quiz-list">
                ${unit.quiz.map((q, qi) => {
                  const sel = quizSelections[`${unit.id}-${qi}`];
                  const isOk = quizChecked && Number(sel) === q.ans;
                  const isBad = quizChecked && sel !== undefined && Number(sel) !== q.ans;
                  return `<div class="quiz-mini-card">
                    <p style="margin-top:0"><strong>Q${qi + 1}. ${escapeHtml(q.q)}</strong></p>
                    <div class="mini-opts">
                      ${q.opts.map((opt, oi) => `
                        <label class="mini-opt ${Number(sel) === oi ? "selected" : ""} ${quizChecked && oi === q.ans ? "correct" : ""} ${quizChecked && Number(sel) === oi && oi !== q.ans ? "wrong" : ""}">
                          <input type="radio" name="uq-${qi}" value="${oi}" data-uq-idx="${qi}" ${Number(sel) === oi ? "checked" : ""}>
                          <span>${String.fromCharCode(65 + oi)}. ${escapeHtml(opt)}</span>
                        </label>
                      `).join("")}
                    </div>
                    ${quizChecked ? `<div class="result-box ${isOk ? "correct" : "wrong"}" style="margin-top:10px"><strong>${isOk ? "回答正确！" : isBad ? "再仔细看看解析：" : "请先选择一项："}</strong> ${escapeHtml(q.exp)}</div>` : ""}
                  </div>`;
                }).join("")}
              </div>
              <div class="button-row" style="margin-top:16px">
                <button class="button button-outline" data-loop-step="0">← 回看微课</button>
                <button class="button" id="check-unit-quiz">提交核对答案</button>
                ${quizAllRight ? '<button class="button button-secondary" id="go-step-term">全部答对！进入终端实操 →</button>' : ""}
              </div>
            ` : `
              <div class="term-task-box">
                <span class="eyebrow">HANDS-ON VERIFICATION</span>
                <h3 style="margin:6px 0">终端实战任务</h3>
                <p>${escapeHtml(unit.terminalTask.desc)}</p>
                <p class="small muted">提示：${escapeHtml(unit.terminalTask.hint)}</p>
                <div class="button-row" style="margin-top:12px">
                  <button class="button" id="open-unit-term">${window.Icons?.svg("terminal", 14) || ""} 打开快捷终端动手敲命令</button>
                  <button class="button button-outline" id="copy-unit-cmd">${window.Icons?.svg("copy", 13) || ""} 复制参考命令</button>
                </div>
              </div>
              <div class="complete-unit-bar">
                <label class="fc-toggle">
                  <input type="checkbox" id="unit-term-confirm" ${terminalDoneMap[unit.id] || isUnitDone ? "checked" : ""}>
                  我已在终端中亲自运行并观察了输出结果
                </label>
                <button class="button" id="finish-unit-btn" ${terminalDoneMap[unit.id] || isUnitDone ? "" : "disabled"}>完成本关并领取 +45 XP</button>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll("[data-select-unit]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeUnitId = btn.dataset.selectUnit;
        stepIndex = 0;
        quizChecked = false;
        renderPage(mainEl);
      });
    });
    mainEl.querySelectorAll("[data-loop-step]").forEach(btn => {
      btn.addEventListener("click", () => { stepIndex = Number(btn.dataset.loopStep); renderPage(mainEl); });
    });
    mainEl.querySelector("#go-step-quiz")?.addEventListener("click", () => {
      window.GrowthSystem?.recordActivity(1);
      stepIndex = 1;
      renderPage(mainEl);
    });
    mainEl.querySelectorAll("[data-uq-idx]").forEach(radio => {
      radio.addEventListener("change", () => {
        quizSelections[`${unit.id}-${radio.dataset.uqIdx}`] = radio.value;
        quizChecked = false;
        renderPage(mainEl);
      });
    });
    mainEl.querySelector("#check-unit-quiz")?.addEventListener("click", () => {
      quizChecked = true;
      window.GrowthSystem?.recordActivity(1);
      renderPage(mainEl);
    });
    mainEl.querySelector("#go-step-term")?.addEventListener("click", () => { stepIndex = 2; renderPage(mainEl); });
    mainEl.querySelector("#open-unit-term")?.addEventListener("click", () => {
      window.LinuxLab?.openDrawer();
      terminalDoneMap[unit.id] = true;
      const cb = mainEl.querySelector("#unit-term-confirm");
      const btn = mainEl.querySelector("#finish-unit-btn");
      if (cb) cb.checked = true;
      if (btn) btn.disabled = false;
    });
    mainEl.querySelector("#copy-unit-cmd")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(unit.terminalTask.sampleCmd).catch(() => {});
      if (typeof window.showToast === "function") window.showToast("已复制参考命令，去快捷终端粘贴试试！");
    });
    mainEl.querySelector("#unit-term-confirm")?.addEventListener("change", e => {
      terminalDoneMap[unit.id] = e.target.checked;
      const btn = mainEl.querySelector("#finish-unit-btn");
      if (btn) btn.disabled = !e.target.checked;
    });
    mainEl.querySelector("#finish-unit-btn")?.addEventListener("click", () => {
      markUnitComplete(unit.id);
      if (typeof window.showToast === "function") window.showToast(`🎉 恭喜通关 ${unit.id} · ${unit.title}（+45 XP）！`);
      const nextIdx = UNITS.findIndex(u => u.id === unit.id) + 1;
      if (nextIdx < UNITS.length) {
        activeUnitId = UNITS[nextIdx].id;
        stepIndex = 0;
        quizChecked = false;
      }
      renderPage(mainEl);
    });
  }

  window.BeginnerTrack = { renderPage };
})();
