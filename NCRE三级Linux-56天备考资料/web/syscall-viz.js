/* Interactive C Syscall Visualizers (fork/wait, pipe, fd table, SIGTERM vs SIGKILL) */
(function () {
  "use strict";

  let activeTab = "fork";
  let forkStep = 0; // 0=init, 1=forked, 2=child-exit-zombie, 3=reaped
  let pipeParentCloseRead = true;
  let pipeChildCloseWrite = true;
  let pipeSent = false;
  let fdOffset = 0;
  let sigState = "running"; // running | cleaning | exited | killed

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function renderForkViz() {
    const steps = [
      { title: "Step 0: 单一父进程运行", desc: "程序启动，当前只有父进程 PID=1000 在执行。" },
      { title: "Step 1: 调用 fork() 分裂出子进程", desc: "fork() 一次调用返回两次：父进程收到子进程 PID=1001（>0），子进程收到 0。" },
      { title: "Step 2: 子进程退出（尚未 wait）", desc: "子进程执行完毕调用 exit(0)，若父进程未调用 wait()，子进程变为僵尸进程 (Z / Zombie)。" },
      { title: "Step 3: 父进程调用 waitpid() 回收", desc: "父进程读取子进程退出状态，内核释放子进程 PCB，系统无残留僵尸进程。" }
    ];
    const s = steps[forkStep];
    return `
      <div class="viz-panel">
        <div class="section-title">
          <div><span class="eyebrow">PROCESS LIFECYCLE</span><h3 style="margin:4px 0">${s.title}</h3></div>
          <div class="button-row">
            <button class="button button-outline button-small" id="fk-prev" ${forkStep === 0 ? "disabled" : ""}>上一步</button>
            <button class="button button-small" id="fk-next" ${forkStep === 3 ? "disabled" : ""}>下一步 →</button>
            <button class="button button-outline button-small" id="fk-reset">重置</button>
          </div>
        </div>
        <p class="small muted">${s.desc}</p>
        <svg class="viz-svg" viewBox="0 0 640 210" role="img" aria-label="fork与waitpid进程状态图">
          <rect x="40" y="70" width="180" height="72" rx="14" fill="#16332c" stroke="#22a88b" stroke-width="2"/>
          <text x="130" y="98" text-anchor="middle" fill="#e6f0ea" font-size="14" font-weight="700">父进程 (PID 1000)</text>
          <text x="130" y="122" text-anchor="middle" fill="#7ee787" font-size="12">${forkStep === 0 ? "准备调用 fork()" : forkStep === 3 ? "waitpid() = 1001 ✓" : "fork() 返回 1001"}</text>
          ${forkStep >= 1 ? `
            <line x1="220" y1="106" x2="360" y2="106" stroke="#22a88b" stroke-width="2.5" stroke-dasharray="${forkStep === 3 ? "5,5" : "0"}"/>
            <text x="290" y="96" text-anchor="middle" fill="#93c5fd" font-size="12">${forkStep === 3 ? "已回收" : "fork()"}</text>
            <rect x="360" y="70" width="220" height="72" rx="14" fill="${forkStep === 2 ? "#3b1818" : forkStep === 3 ? "#1e293b" : "#172a36"}" stroke="${forkStep === 2 ? "#e06c6c" : forkStep === 3 ? "#64748b" : "#68b0d8"}" stroke-width="2"/>
            <text x="470" y="98" text-anchor="middle" fill="#e6f0ea" font-size="14" font-weight="700">子进程 (PID 1001)</text>
            <text x="470" y="122" text-anchor="middle" fill="${forkStep === 2 ? "#fca5a5" : "#93c5fd"}" font-size="12">${forkStep === 1 ? "fork() 返回 0 · 运行中" : forkStep === 2 ? "状态: Z (僵尸进程，等待 wait)" : "资源已完全释放"}</text>
          ` : ""}
        </svg>
      </div>
    `;
  }

  function renderPipeViz() {
    const clean = pipeParentCloseRead && pipeChildCloseWrite;
    return `
      <div class="viz-panel">
        <div class="section-title">
          <div><span class="eyebrow">IPC · PIPE(FD[2])</span><h3 style="margin:4px 0">父子进程单向管道通信（fd[0] 读 / fd[1] 写）</h3></div>
          <button class="button button-small" id="pipe-send-btn">▶ 父进程 write(fd[1], "hi")</button>
        </div>
        <div class="pipe-toggles">
          <label class="fc-toggle"><input type="checkbox" id="pp-close-r" ${pipeParentCloseRead ? "checked" : ""}> 父进程关闭无用读端 <code>close(fd[0])</code></label>
          <label class="fc-toggle"><input type="checkbox" id="pc-close-w" ${pipeChildCloseWrite ? "checked" : ""}> 子进程关闭无用写端 <code>close(fd[1])</code></label>
        </div>
        <svg class="viz-svg" viewBox="0 0 640 200">
          <rect x="25" y="55" width="165" height="90" rx="12" fill="#16332c" stroke="#22a88b" stroke-width="2"/>
          <text x="107" y="85" text-anchor="middle" fill="#e6f0ea" font-size="14" font-weight="700">父进程（写方）</text>
          <text x="107" y="110" text-anchor="middle" fill="${pipeParentCloseRead ? "#94a3b8" : "#fbbf24"}" font-size="12">fd[0] 读端: ${pipeParentCloseRead ? "已关闭" : "未关闭!"}</text>
          <text x="107" y="130" text-anchor="middle" fill="#7ee787" font-size="12">fd[1] 写端: 打开 ✎</text>

          <rect x="235" y="75" width="170" height="50" rx="25" fill="#1e293b" stroke="#68b0d8" stroke-width="2"/>
          <text x="320" y="105" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">${pipeSent ? '内核缓冲区: "hi" →' : "内核管道缓冲区 (64KB)"}</text>

          <line x1="190" y1="100" x2="235" y2="100" stroke="#7ee787" stroke-width="3"/>
          <line x1="405" y1="100" x2="450" y2="100" stroke="#68b0d8" stroke-width="3"/>

          <rect x="450" y="55" width="165" height="90" rx="12" fill="#172a36" stroke="#68b0d8" stroke-width="2"/>
          <text x="532" y="85" text-anchor="middle" fill="#e6f0ea" font-size="14" font-weight="700">子进程（读方）</text>
          <text x="532" y="110" text-anchor="middle" fill="#7ee787" font-size="12">fd[0] 读端: 打开 📖</text>
          <text x="532" y="130" text-anchor="middle" fill="${pipeChildCloseWrite ? "#94a3b8" : "#f87171"}" font-size="12">fd[1] 写端: ${pipeChildCloseWrite ? "已关闭" : "未关闭(易阻塞)!"}</text>
        </svg>
        <div class="result-box ${clean ? "correct" : "wrong"}">
          <strong>${clean ? "✅ 规范关闭了无用端：父进程写完 close(fd[1]) 后，子进程 read() 能正常收到 EOF (0) 并退出。" : "⚠️ 隐患警告：若子进程未关闭 fd[1]，即使父进程关闭了写端，内核仍认为存在写端，子进程 read() 会永久阻塞死等！"}</strong>
        </div>
      </div>
    `;
  }

  function renderFdViz() {
    const content = "HELLO_NCRE_LINUX";
    const chunk = content.slice(fdOffset, fdOffset + 4);
    return `
      <div class="viz-panel">
        <div class="section-title">
          <div><span class="eyebrow">FILE DESCRIPTOR TABLE</span><h3 style="margin:4px 0">open / read / lseek 文件描述符与偏移量</h3></div>
          <div class="button-row">
            <button class="button button-small" id="fd-read-btn">read(3, buf, 4)</button>
            <button class="button button-secondary button-small" id="fd-reset-btn">lseek(3, 0, SEEK_SET)</button>
          </div>
        </div>
        <div class="fd-grid">
          <div class="fd-table card">
            <strong>进程 FD 表</strong>
            <div class="fd-row"><span>fd = 0</span><code>stdin (键盘)</code></div>
            <div class="fd-row"><span>fd = 1</span><code>stdout (终端)</code></div>
            <div class="fd-row"><span>fd = 2</span><code>stderr (错误)</code></div>
            <div class="fd-row active"><span>fd = 3</span><code>src.txt (offset=${fdOffset})</code></div>
          </div>
          <div class="fd-buf card">
            <strong>磁盘文件内容（16 字节）</strong>
            <div class="byte-strip">
              ${content.split("").map((ch, i) => `<span class="byte-cell ${i >= fdOffset && i < fdOffset + 4 ? "next" : i < fdOffset ? "read" : ""}">${ch}</span>`).join("")}
            </div>
            <p class="small muted" style="margin-top:10px">${fdOffset >= content.length ? "当前偏移量已到达文件末尾，再次 read() 将返回 0 (EOF)。" : `下次 read(3, buf, 4) 将读取 "${chunk}"，返回 4，偏移量前进到 ${Math.min(content.length, fdOffset + 4)}。`}</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderSigViz() {
    const msg = {
      running: "进程正常运行中，已注册 signal(SIGTERM, cleanup_handler)。",
      cleaning: "收到 SIGTERM (15)：触发 cleanup_handler() -> 正在保存数据、关闭文件描述符...",
      exited: "✅ 清理完成，进程以状态码 0 优雅退出！",
      killed: "💥 收到 SIGKILL (9)：内核直接强制杀死进程！自定义清理函数完全不会执行，可能丢失未落盘数据。"
    }[sigState];
    return `
      <div class="viz-panel">
        <div class="section-title">
          <div><span class="eyebrow">SIGNALS · SIGTERM VS SIGKILL</span><h3 style="margin:4px 0">信号机制对比实验</h3></div>
          <div class="button-row">
            <button class="button button-small" id="sig-term-btn">发送 SIGTERM (kill -15)</button>
            <button class="button button-outline button-small" id="sig-kill-btn">发送 SIGKILL (kill -9)</button>
            <button class="button button-secondary button-small" id="sig-reset-btn">重启进程</button>
          </div>
        </div>
        <div class="result-box ${sigState === "killed" ? "wrong" : sigState === "exited" ? "correct" : "partial"}" style="margin-top:12px">
          <strong>当前进程状态：${sigState.toUpperCase()}</strong>
          <p style="margin:6px 0 0">${escapeHtml(msg)}</p>
        </div>
      </div>
    `;
  }

  function renderPage(mainEl) {
    window.GrowthSystem?.recordActivity(1, "syscall");
    mainEl.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">C SYSTEM PROGRAMMING VISUALIZER</span>
          <h1>Linux C 系统调用可视化实验室</h1>
          <p>把 2026 新大纲最抽象的进程分裂、管道通信、文件描述符表与信号机制变成一步步看得见的交互图解。</p>
        </div>
        <div class="heading-actions">
          <button class="button button-secondary" data-route="tools">前往 C 代码补全练习 →</button>
        </div>
      </div>

      <div class="tab-list" style="margin-bottom:18px">
        <button class="tab-button ${activeTab === "fork" ? "active" : ""}" data-viz-tab="fork">1. fork + waitpid 进程树</button>
        <button class="tab-button ${activeTab === "pipe" ? "active" : ""}" data-viz-tab="pipe">2. pipe 父子管道通信</button>
        <button class="tab-button ${activeTab === "fd" ? "active" : ""}" data-viz-tab="fd">3. open / read / lseek FD 表</button>
        <button class="tab-button ${activeTab === "signal" ? "active" : ""}" data-viz-tab="signal">4. SIGTERM vs SIGKILL</button>
      </div>

      <section class="card">
        ${activeTab === "fork" ? renderForkViz() : activeTab === "pipe" ? renderPipeViz() : activeTab === "fd" ? renderFdViz() : renderSigViz()}
      </section>
    `;

    mainEl.querySelectorAll("[data-viz-tab]").forEach(btn => {
      btn.addEventListener("click", () => { activeTab = btn.dataset.vizTab; renderPage(mainEl); });
    });
    mainEl.querySelector("#fk-prev")?.addEventListener("click", () => { forkStep = Math.max(0, forkStep - 1); renderPage(mainEl); });
    mainEl.querySelector("#fk-next")?.addEventListener("click", () => { forkStep = Math.min(3, forkStep + 1); renderPage(mainEl); });
    mainEl.querySelector("#fk-reset")?.addEventListener("click", () => { forkStep = 0; renderPage(mainEl); });
    mainEl.querySelector("#pp-close-r")?.addEventListener("change", e => { pipeParentCloseRead = e.target.checked; renderPage(mainEl); });
    mainEl.querySelector("#pc-close-w")?.addEventListener("change", e => { pipeChildCloseWrite = e.target.checked; renderPage(mainEl); });
    mainEl.querySelector("#pipe-send-btn")?.addEventListener("click", () => { pipeSent = !pipeSent; renderPage(mainEl); });
    mainEl.querySelector("#fd-read-btn")?.addEventListener("click", () => { fdOffset = Math.min(16, fdOffset + 4); renderPage(mainEl); });
    mainEl.querySelector("#fd-reset-btn")?.addEventListener("click", () => { fdOffset = 0; renderPage(mainEl); });
    mainEl.querySelector("#sig-term-btn")?.addEventListener("click", () => {
      sigState = "cleaning";
      renderPage(mainEl);
      setTimeout(() => { if (sigState === "cleaning") { sigState = "exited"; renderPage(mainEl); } }, 700);
    });
    mainEl.querySelector("#sig-kill-btn")?.addEventListener("click", () => { sigState = "killed"; renderPage(mainEl); });
    mainEl.querySelector("#sig-reset-btn")?.addEventListener("click", () => { sigState = "running"; renderPage(mainEl); });
  }

  window.SyscallViz = { renderPage };
})();
