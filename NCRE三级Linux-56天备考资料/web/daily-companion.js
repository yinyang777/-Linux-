/* 56-Day Companion Engine: Rich Inline Lessons, Auto-Graded Daily Quizzes & Contextual Command Cards */
(function () {
  "use strict";

  // Contextual command cards & deep inline lessons by day (1..56)
  // Week 1-2 (Day 1..14) ultra-detailed; Week 3-8 mapped by exact syllabus topics so ALL 56 days have complete coverage!
  const DAY_PACKS = {
    1: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <h4>1. NCRE 三级 Linux（代码 71）考试结构</h4>
          <ul>
            <li><strong>考试时长</strong>：120 分钟（上机考试，满分 100 分，60 分及格）。</li>
            <li><strong>三种题型与分值</strong>：选择题 40 题 × 1 分 = <strong>40 分</strong>；填空题 10 题 × 2 分 = <strong>20 分</strong>；综合应用题 2 题 × 20 分 = <strong>40 分</strong>。</li>
          </ul>
          <h4>2. 如何一次性创建 <code>~/ncre-linux/{notes,scripts,c,errors}</code>？</h4>
          <p>这道题用到了 Linux 两个超实用技巧：</p>
          <ul>
            <li><code>mkdir -p</code>：递归创建目录，即使父目录 <code>~/ncre-linux</code> 还不存在也会一并创建，且已存在时不报错。</li>
            <li><strong>花括号展开 <code>{a,b,c}</code></strong>：Bash 会自动把 <code>~/ncre-linux/{notes,scripts,c,errors}</code> 展开为 4 个路径！<strong>注意：花括号内逗号后面不要加空格</strong>。</li>
          </ul>
          <pre><code>mkdir -p ~/ncre-linux/{notes,scripts,c,errors}
ls -la ~/ncre-linux</code></pre>
          <h4>3. 如何把多条命令的输出保存到文件？</h4>
          <p>用 <code>&gt;</code> 覆盖写入，用 <code>&gt;&gt;</code> 追加写入，或者用 <code>{ cmd1; cmd2; } &gt; 文件</code> 合并重定向：</p>
          <pre><code>whoami &gt; ~/ncre-linux/notes/day01.txt
pwd &gt;&gt; ~/ncre-linux/notes/day01.txt
uname -a &gt;&gt; ~/ncre-linux/notes/day01.txt
cat ~/ncre-linux/notes/day01.txt</code></pre>
        </div>`,
      cards: [
        { cmd: "mkdir -p 路径/{a,b}", desc: "递归创建多级及并行目录（逗号后不加空格）", ex: "mkdir -p ~/ncre-linux/{notes,scripts,c,errors}" },
        { cmd: "whoami / pwd / uname -a", desc: "分别查看当前用户名、当前路径、系统内核信息", ex: "whoami ; pwd ; uname -a" },
        { cmd: "> 与 >>", desc: "> 覆盖写入文件，>> 追加写入文件末尾", ex: "uname -a >> ~/ncre-linux/notes/day01.txt" }
      ],
      extraQuiz: [
        { id: "d1-1", type: "choice", prompt: "NCRE 三级 Linux 应用与开发技术的科目代码与考试时长分别是？", options: { A: "代码 65，90 分钟", B: "代码 71，120 分钟", C: "代码 71，90 分钟", D: "代码 66，120 分钟" }, answer: "B", explanation: "三级 Linux 应用与开发技术科目代码为 71，上机考试时长 120 分钟。" },
        { id: "d1-2", type: "choice", prompt: "要一次性创建 ~/ncre-linux 及其子目录 notes、scripts、c、errors，最规范的命令是？", options: { A: "mkdir ~/ncre-linux/{notes, scripts, c, errors}", B: "mkdir -p ~/ncre-linux/{notes,scripts,c,errors}", C: "touch -p ~/ncre-linux/{notes,scripts,c,errors}", D: "cd -p ~/ncre-linux/{notes,scripts,c,errors}" }, answer: "B", explanation: "mkdir -p 自动创建父目录；花括号展开 {a,b,c} 逗号后不能有空格。" },
        { id: "d1-3", type: "fill", prompt: "把命令输出追加写入到已有文件末尾（不覆盖原内容），应使用重定向符号 ______。", answers: [">>"], explanation: "> 会清空覆盖原文件，>> 表示追加到文件末尾。" }
      ]
    },
    2: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><strong>冯·诺依曼体系结构</strong>：传统单核 CPU 由<strong>运算器</strong>和<strong>控制器</strong>组成；计算机五大部件为运算器、控制器、存储器、输入设备、输出设备。</li>
            <li><strong>操作系统核心职能</strong>：统一管理计算机系统的<strong>资源</strong>（处理机、存储器、设备、文件）。</li>
            <li><strong>常见 Linux 发行版</strong>：Ubuntu、Debian、CentOS、Red Hat (RHEL)、Fedora、openSUSE；注意 <strong>Solaris / AIX / HP-UX / macOS</strong> 属于 Unix 系，不是 Linux 发行版。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "uname -a", desc: "查看 Linux 内核版本与硬件架构", ex: "uname -a" },
        { cmd: "cat /etc/os-release", desc: "查看当前 Linux 发行版名称与版本号", ex: "cat /etc/os-release" }
      ],
      extraQuiz: [
        { id: "d2-1", type: "choice", prompt: "Linux 内核最初是由谁在 1991 年发起编写的？", options: { A: "Ken Thompson", B: "Dennis Ritchie", C: "Linus Torvalds", D: "Richard Stallman" }, answer: "C", explanation: "Linus Torvalds 于 1991 年发布 Linux 内核，配合 GNU 工具构成 GNU/Linux。" },
        { id: "d2-2", type: "fill", prompt: "Linux 操作系统内核遵循的主要开源许可证协议是 ______。", answers: ["GPL", "GNU GPL", "GPLv2"], explanation: "Linux 内核采用 GNU GPL（通用公共许可证）。" }
      ]
    },
    3: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><strong>绝对路径 vs 相对路径</strong>：以 <code>/</code> 开头是绝对路径（如 <code>/etc/hosts</code>），否则为相对路径（如 <code>./notes</code>、<code>../Day01</code>）。</li>
            <li><strong>目录切换速记</strong>：<code>cd ~</code> 或直接 <code>cd</code> 回当前用户主目录；<code>cd ..</code> 回上一级；<code>cd -</code> 在最近两个目录间来回切换。</li>
            <li><strong>ls 高频选项</strong>：<code>-l</code> 长格式（权限/链接数/属主/大小/时间）；<code>-a</code> 显示以 <code>.</code> 开头的隐藏文件；<code>-h</code> 人类可读大小（K/M/G）。</li>
          </ul>
          <pre><code>pwd
cd /tmp &amp;&amp; ls -la
cd -   # 立刻切回刚才的目录</code></pre>
        </div>`,
      cards: [
        { cmd: "pwd", desc: "显示当前所在工作目录的绝对路径", ex: "pwd" },
        { cmd: "cd ~ / cd .. / cd -", desc: "分别回到主目录、上一级目录、上一次所在目录", ex: "cd ~" },
        { cmd: "ls -lah", desc: "以人类可读大小列出全部文件（含隐藏文件）详情", ex: "ls -la" }
      ],
      extraQuiz: [
        { id: "d3-1", type: "choice", prompt: "在 Linux 终端中，隐藏文件的文件名有什么特征？", options: { A: "以 ~ 开头", B: "以 . 开头", C: "以 _ 开头", D: "以 # 开头" }, answer: "B", explanation: "以点号 . 开头的文件为隐藏文件，需要用 ls -a 才能看到。" },
        { id: "d3-2", type: "fill", prompt: "在最近两次访问的工作目录之间快速来回切换的命令是 ______。", answers: ["cd -"], explanation: "cd - 会切换到环境变量 OLDPWD 记录的上一次目录。" }
      ]
    },
    4: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><code>cp a.txt b.txt</code>：复制产生一份新副本，原文件 <code>a.txt</code> 仍在；复制整个目录必须加 <code>-r</code>（<code>cp -r dir1 dir2</code>）。</li>
            <li><code>mv a.txt b.txt</code>：移动或重命名，操作后原名 <code>a.txt</code> 消失，且同分区内不重新拷贝数据块（inode 不变）。</li>
            <li><code>rm -r 目录</code>：递归删除目录；练习时先用 <code>find 目录</code> 预览里面有什么，严禁对 <code>/</code> 或系统目录执行 <code>rm -rf</code>。</li>
          </ul>
          <pre><code>mkdir -p practice/{docs,backup}
touch practice/docs/{a,b}.txt
cp practice/docs/a.txt practice/backup/
mv practice/backup/a.txt practice/backup/a-old.txt</code></pre>
        </div>`,
      cards: [
        { cmd: "cp -r 源 目标", desc: "复制文件或递归复制目录", ex: "cp -r practice/docs practice/backup/" },
        { cmd: "mv 源 目标", desc: "移动文件/目录，或在同一目录内重命名", ex: "mv a.txt a-old.txt" },
        { cmd: "rm -r 目录", desc: "递归删除目录及其中所有文件（操作前先确认路径）", ex: "rm -r practice" }
      ],
      extraQuiz: [
        { id: "d4-1", type: "choice", prompt: "复制整个目录（包含其子目录和文件）时，cp 命令必须加上哪个选项？", options: { A: "-p", B: "-r", C: "-f", D: "-v" }, answer: "B", explanation: "cp 默认不能直接复制目录，必须加 -r（或 -R）递归复制。" },
        { id: "d4-2", type: "choice", prompt: "关于 cp a.txt b.txt 与 mv a.txt b.txt 的区别，说法正确的是？", options: { A: "两者执行后 a.txt 都会消失", B: "cp 保留 a.txt 并生成副本 b.txt；mv 把 a.txt 改名为 b.txt 后原名消失", C: "mv 只能移动目录，不能改名", D: "cp 只能在同一目录内使用" }, answer: "B", explanation: "cp 是复制保留源文件，mv 是移动/重命名。" },
        { id: "d4-3", type: "fill", prompt: "新建一个空文件或更新已有文件时间戳的常用命令是 ______。", answers: ["touch"], explanation: "touch 文件名 可快速创建空文件。" }
      ]
    },
    5: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><code>cat</code>：一次性打印全文，也常配合 <code>&gt;</code> 复制内容（如官方第 11 题 <code>cat file &gt; text</code>）。</li>
            <li><code>head -n 10</code> / <code>tail -n 10</code>：查看前/后 10 行；<code>tail -f app.log</code> 实时追踪新增日志。</li>
            <li><code>grep -ni "关键词" 文件</code>：<code>-n</code> 行号、<code>-i</code> 忽略大小写、<code>-v</code> 反向过滤不包含关键词的行。</li>
            <li><code>wc -l / -w / -c</code>：分别统计行数、单词数、字节数。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "head -n N / tail -n N", desc: "查看文件前 N 行或后 N 行", ex: "tail -n 5 ~/logs/app.log" },
        { cmd: "grep -ni 模式 文件", desc: "忽略大小写搜索匹配行并打印行号", ex: "grep -ni error ~/logs/app.log" },
        { cmd: "wc -l 文件", desc: "统计文件总行数", ex: "wc -l ~/logs/app.log" }
      ],
      extraQuiz: [
        { id: "d5-1", type: "choice", prompt: "在排查线上实时滚动的日志文件时，最常用的命令是？", options: { A: "head -f app.log", B: "tail -f app.log", C: "cat -f app.log", D: "wc -f app.log" }, answer: "B", explanation: "tail -f 会持续监听文件末尾新增内容。" },
        { id: "d5-2", type: "fill", prompt: "使用 grep 搜索时，若想只输出“不包含”某关键词的行，应加上选项 ______。", answers: ["-v"], explanation: "grep -v 表示反向匹配（invert match）。" }
      ]
    },
    6: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><strong>三个标准文件描述符</strong>：<code>0</code> = 标准输入 (stdin)、<code>1</code> = 标准输出 (stdout)、<code>2</code> = 标准错误 (stderr)。</li>
            <li><code>2&gt;&amp;1</code>：将标准错误(2)合并到标准输出(1)当前指向的位置。常见写法：<code>cmd &gt; all.log 2&gt;&amp;1</code>。</li>
            <li><strong>管道符 <code>|</code></strong>：连接多条命令，把前一条的标准输出传给后一条的标准输入。</li>
            <li><strong>通配符</strong>：<code>*</code> 匹配任意长度任意字符；<code>?</code> 匹配单个字符；<code>[0-9]</code> 匹配单个数字。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "cmd1 | cmd2", desc: "管道符：把前一条命令的输出传给后一条命令处理", ex: "grep ERROR ~/logs/app.log | wc -l" },
        { cmd: "cmd > out.txt 2>&1", desc: "同时把标准输出和标准错误重定向到同一个文件", ex: "ls /nofile > err.txt 2>&1" },
        { cmd: "ls chapter[0-9]*", desc: "匹配 chapter 后紧跟一个数字及任意后续字符的文件", ex: "ls chapter[0-9]*" }
      ],
      extraQuiz: [
        { id: "d6-1", type: "choice", prompt: "通配符 ? 在 Bash 文件名匹配中代表什么？", options: { A: "0 个或多个任意字符", B: "恰好 1 个任意字符", C: "1 个数字字符", D: "换行符" }, answer: "B", explanation: "? 匹配恰好 1 个字符，* 匹配 0 个或多个字符。" }
      ]
    },
    8: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><code>find 起始目录 条件</code>：按文件名（<code>-name "*.c"</code>）、类型（<code>-type f</code> 普通文件 / <code>-type d</code> 目录）、大小（<code>-size +10M</code>）递归查找文件。</li>
            <li><code>grep -rn "关键词" 目录</code>：递归搜索目录下所有文件的内容并显示文件名和行号。</li>
            <li><strong>区分口诀</strong>：找<strong>文件名/属性</strong>用 <code>find</code>，找<strong>文件内容</strong>用 <code>grep</code>！</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "find 路径 -name '*.c' -type f", desc: "按名称和类型递归查找普通文件", ex: "find /tmp -name '*.c' -type f" },
        { cmd: "grep -rn '词' 目录", desc: "在目录内递归检索文本内容并显示行号", ex: "grep -rn 'ERROR' ~/logs" }
      ],
      extraQuiz: [
        { id: "d8-1", type: "choice", prompt: "在 /var/log 目录下查找所有以 .log 结尾的普通文件，正确命令是？", options: { A: "grep /var/log -name '*.log'", B: "find /var/log -name '*.log' -type f", C: "ls -find /var/log '*.log'", D: "locate -type f '*.log'" }, answer: "B", explanation: "find 按路径、-name 名称模式、-type f 普通文件查找。" },
        { id: "d8-2", type: "fill", prompt: "要在整个项目目录 src/ 中递归搜索包含 main 的代码行并显示行号，grep 的选项组合是 ______。", answers: ["-rn", "-nr", "-r -n"], explanation: "-r 递归目录，-n 显示行号。" }
      ]
    },
    9: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><strong>inode（索引节点）</strong>：存放文件元信息（权限、属主、大小、数据块指针），不包含文件名；用 <code>ls -li</code> 查看。</li>
            <li><strong>硬链接 <code>ln 源文件 链接名</code></strong>：与源文件共享<strong>同一个 inode</strong>，链接计数 +1；不能跨文件系统，不能对目录建硬链接；删掉源文件后硬链接仍可读。</li>
            <li><strong>软链接（符号链接）<code>ln -s 目标 链接名</code></strong>：拥有<strong>独立 inode</strong>，<code>ls -l</code> 首字符为 <code>l</code>；可跨分区、可指向目录；删除目标后变成失效链接。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "ln 源文件 硬链接", desc: "创建硬链接（共享同一 inode）", ex: "ln chapter1 hard_link" },
        { cmd: "ln -s 目标 软链接", desc: "创建软链接（ls -l 首字符为 l）", ex: "ln -s chapter1 soft_link" },
        { cmd: "ls -li", desc: "列出文件详情并显示最左侧的 inode 编号", ex: "ls -li chapter1 hard_link soft_link" }
      ],
      extraQuiz: [
        { id: "d9-1", type: "choice", prompt: "关于硬链接与软链接，说法错误的是？", options: { A: "硬链接与源文件共享同一个 inode 号", B: "软链接可以指向目录，也可以跨文件系统", C: "删除源文件后，指向它的软链接仍能正常读取原内容", D: "ls -l 中软链接权限串首字符为 l" }, answer: "C", explanation: "删除源文件后软链接会悬空失效，而硬链接仍保留数据。" }
      ]
    },
    10: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><strong>三组对象</strong>：<code>u</code> 所有者（user）、<code>g</code> 同组（group）、<code>o</code> 其他（others）、<code>a</code> 全部（all）。</li>
            <li><strong>数字法</strong>：<code>r=4, w=2, x=1</code>。如 <code>644</code> = <code>rw-r--r--</code>；<code>755</code> = <code>rwxr-xr-x</code>；<code>666</code> = <code>rw-rw-rw-</code>。</li>
            <li><strong>符号法</strong>：<code>chmod a+rw test.c</code>（所有用户增加读写）、<code>chmod u+x run.sh</code>（所有者加执行）。</li>
            <li><strong>修改属主/属组</strong>：<code>chown 用户名:组名 文件</code>。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "chmod 644 / 755 文件", desc: "数字法设置文件权限（r=4 w=2 x=1）", ex: "chmod 644 perm.txt" },
        { cmd: "chmod a+rw 文件", desc: "符号法给所有用户增加读写权限", ex: "chmod a+rw test.c" },
        { cmd: "chown user:group 文件", desc: "修改文件的所有者和所属组", ex: "chown student:users test.c" }
      ],
      extraQuiz: [
        { id: "d10-1", type: "choice", prompt: "将脚本 run.sh 设为所有者可读可写可执行，同组和其他用户可读可执行，数字权限为？", options: { A: "644", B: "755", C: "775", D: "700" }, answer: "B", explanation: "rwx=7, r-x=5, r-x=5 -> 755。" },
        { id: "d10-2", type: "fill", prompt: "用符号法给 test.c 的所有用户增加读和写权限的命令是 ______。", answers: ["chmod a+rw test.c", "chmod a=rw test.c"], explanation: "a 表示 all（u/g/o），+rw 表示增加读和写权限。" }
      ]
    },
    11: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><code>useradd -m 用户名</code> 创建用户及主目录（默认位于 <code>/home/用户名</code>）；<code>userdel -r 用户名</code> 删除用户并一并删除其 home 主目录。</li>
            <li><code>passwd 用户名</code> 设置或修改密码；<code>id</code> 查看当前用户的 UID、GID 与所属组。</li>
            <li><code>su</code> / <code>su -</code> 切换为 root（加 <code>-</code> 会同时加载目标用户的环境变量）；<code>sudo 命令</code> 以管理员权限临时执行单条命令。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "userdel -r 用户名", desc: "删除用户并同时删除其 /home 主目录", ex: "userdel -r testuser" },
        { cmd: "passwd / su - / id", desc: "改密码、切换身份、查看 UID/GID", ex: "id" }
      ],
      extraQuiz: [
        { id: "d11-1", type: "choice", prompt: "查看当前登录用户的 UID、GID 及所属用户组，应使用哪条命令？", options: { A: "who", B: "id", C: "passwd", D: "su" }, answer: "B", explanation: "id 命令直接输出 uid、gid 和 groups 信息。" }
      ]
    },
    12: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li>Linux 软件包主要分为两大类：<strong>源码包</strong>（需自行 <code>./configure &amp;&amp; make &amp;&amp; make install</code> 编译）和<strong>二进制包</strong>（如 Debian/Ubuntu 的 <code>.deb</code>，RedHat/CentOS 的 <code>.rpm</code>）。</li>
            <li>Debian/Ubuntu 系：<code>apt update</code>（更新索引）、<code>apt install 包名</code>、<code>apt remove 包名</code>；底层工具 <code>dpkg -i</code>。</li>
            <li>RedHat/CentOS 系：<code>yum/dnf install 包名</code>、<code>yum remove 包名</code>；底层工具 <code>rpm -ivh</code> / <code>rpm -qa</code>。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "apt update && apt install", desc: "Ubuntu/Debian 更新软件源并安装软件包", ex: "apt install gcc" },
        { cmd: "rpm -qa | grep 关键字", desc: "RHEL/CentOS 查询已安装的 RPM 软件包", ex: "rpm -qa | grep ssh" }
      ],
      extraQuiz: [
        { id: "d12-1", type: "choice", prompt: "在 Ubuntu 系统中，用于在线安装和卸载软件包的常用管理工具是？", options: { A: "rpm", B: "apt", C: "pacman", D: "msiexec" }, answer: "B", explanation: "Debian/Ubuntu 使用 apt/dpkg 管理 .deb 包。" }
      ]
    },
    13: {
      lessonAddon: `
        <div class="addon-box">
          <h3>站内完整讲义补充</h3>
          <ul>
            <li><strong>vi 三种模式</strong>：命令模式（默认，按 <code>Esc</code> 随时返回）、插入模式（按 <code>i / a / o</code> 进入）、末行模式（命令模式下按 <code>:</code> 进入）。</li>
            <li><strong>高频编辑快捷键（命令模式）</strong>：<code>dd</code> 删除当前整行；<code>yy</code> 复制当前行，<code>4yy</code> 复制 4 行（底行提示 <code>4 lines yanked</code>）；<code>p</code> 粘贴；<code>u</code> 撤销。</li>
            <li><strong>保存与退出（末行模式）</strong>：<code>:w</code> 保存；<code>:wq</code> 或 <code>:x</code> 保存并退出；<code>:q!</code> 强制不保存退出。</li>
          </ul>
        </div>`,
      cards: [
        { cmd: "dd / 4yy / p / u", desc: "vi 命令模式：删整行 / 复制4行 / 粘贴 / 撤销", ex: "vi vi_demo.txt" },
        { cmd: ":wq / :q!", desc: "vi 末行模式：保存退出 / 不保存强制退出", ex: ":wq" }
      ],
      extraQuiz: [
        { id: "d13-1", type: "choice", prompt: "在 vi 编辑器中，若改乱了文件想放弃所有修改并强制退出，应在末行模式输入？", options: { A: ":wq", B: ":q", C: ":q!", D: ":w!" }, answer: "C", explanation: ":q! 表示不保存并强制退出。" },
        { id: "d13-2", type: "fill", prompt: "在 vi 命令模式下，删除光标所在整行的快捷命令是 ______。", answers: ["dd"], explanation: "dd 删除当前行，ndd 删除从当前行起的 n 行。" }
      ]
    }
  };

  // Fallback topic packs for Days 15..56 so EVERY SINGLE DAY has tailored lessons, command cards, and questions
  const WEEKLY_TOPICS = [
    { range: [15, 18], cards: [{ cmd: "ps aux / killall / nice", desc: "查看所有进程 / 按名终止 / 启动设优先级", ex: "ps aux" }, { cmd: "df -i / free / mount -a", desc: "查看inode / 内存与swap / 挂载fstab全部项", ex: "df -i ; free" }], lesson: "本阶段聚焦 Linux 系统管理核心：进程调度（<code>ps a/aux</code>、<code>kill/killall</code>、<code>nice/renice</code>）、磁盘与内存监控（<code>df -h/-i</code>、<code>du</code>、<code>free</code>）、文件系统挂载（<code>mount -a</code>、<code>umount</code>、<code>/etc/fstab</code>）以及块设备命名（<code>/dev/hda</code>、<code>/dev/sda1</code>）。" },
    { range: [19, 20], cards: [{ cmd: "hostname / ifconfig / ping", desc: "主机名 / 活跃网络接口 / IP连通性测试", ex: "hostname ; ifconfig" }, { cmd: "service httpd start", desc: "启动服务；日志目录固定在 /var/log", ex: "service httpd start" }], lesson: "本阶段聚焦网络基础与系统服务：DNS 端口 <code>53</code>、DHCP 接口启停 <code>ifup/ifdown</code>、以太网接口 <code>eth0/eth2</code>、<code>ping</code> 测试底层 IP 连通性、<code>service httpd start</code> 启动 Apache，以及日志集中存放在 <code>/var/log</code>。" },
    { range: [22, 25], cards: [{ cmd: ":1,$s/This/That/g", desc: "vi 全文替换；:set report=0 显示每次编辑反馈", ex: "vi test.c" }, { cmd: "scp 文件 user@ip:/tmp/", desc: "安全远程复制与 ssh user@ip 远程登录", ex: "ssh user1@10.0.0.50" }], lesson: "本阶段聚焦编辑器进阶与远程管理：vi 范围替换（<code>:10,15s/abc/efg</code>、<code>:1,$s/This/That/g</code>）、<code>:set report=0</code>；Emacs 向前翻屏 <code>Ctrl+v</code>、只读未改模式行 <code>%%</code>；SSH（安全外壳协议）与 <code>scp/sftp</code> 加密传输。" },
    { range: [26, 30], cards: [{ cmd: "nu=${nu}bbb", desc: "Shell 变量拼接用花括号界定边界，等号旁无空格", ex: "bash -n ~/guess.sh" }, { cmd: "bash -n / bash -x", desc: "仅检查语法 / 逐行打印跟踪调试", ex: "bash -x ~/guess.sh" }], lesson: "本阶段聚焦 Shell 脚本编程（直接对应官方综合题 52）：<code>#!/bin/bash</code>、<code>read -p</code> 读输入、<code>while : do ... done</code> 死循环、<code>if / elif [ $n -gt $n1 ] / else / fi</code> 分支判断、<code>break/continue</code> 与 <code>bash -n/-x</code> 调试。" },
    { range: [31, 34], cards: [{ cmd: "gcc -g test.c -o mytest", desc: "-g 生成调试符号，-o 指定输出，-L 指定库路径", ex: "gcc -g /tmp/source/test.c -o mytest" }, { cmd: "gdb mytest / break 3 / whatis", desc: "启动GDB / 第3行设断点 / 查看变量类型", ex: "gdb mytest" }], lesson: "本阶段聚焦 C 开发工具链：GCC（<code>-g</code> 调试信息、<code>-L</code> 库搜索目录、<code>-l</code> 库名、<code>-o</code> 输出文件）、Makefile 规则（<code>目标: 依赖</code> + Tab 缩进命令）以及 GDB 调试（<code>break 3</code>、<code>run</code>、<code>print</code>、<code>whatis</code>、<code>quit</code>）。" },
    { range: [36, 42], cards: [{ cmd: "open/read/write/close", desc: "返回 fd 或实际字节数，失败返回 -1 并设 errno (如 ENOENT)", ex: "man open" }, { cmd: "fork/waitpid/pipe/SIGTERM", desc: "父得子PID子得0；pipe fd[0]读 fd[1]写；SIGTERM 可清理", ex: "man pipe" }], lesson: "本阶段是 **2026 年考试大纲核心新增内容**：务必掌握底层文件 I/O（<code>open</code> 的 <code>O_RDONLY/O_WRONLY/O_RDWR</code>、<code>read</code> 返回 0 为 EOF、<code>write</code> 返回实际写入字节数、<code>ENOENT</code>）、进程控制（<code>fork/exec/waitpid</code>）、可捕获终止信号 <code>SIGTERM</code>，以及管道 <code>pipe(fd)</code> 关闭无用端与 <code>close()</code> 释放资源。" },
    { range: [43, 56], cards: [{ cmd: "综合题 51 全流程", desc: "mkdir → cp → chmod → vi → scp → ssh → gcc -g → gdb", ex: "mkdir /tmp/target" }, { cmd: "120 分钟模考节奏", desc: "选择 40 分(35m) + 填空 20 分(20m) + 综合 40 分(55m)", ex: "help" }], lesson: "冲刺与全真模拟阶段：建议结合左侧「终端实操室」完整敲通官方综合题 51，结合「Shell 脚本工坊」默写综合题 52，并在「120 分钟模拟」中严格限时验收，把错题全部清零。" }
  ];

  const EXTRA_QUIZ_BY_TOPIC = {
    15: [{ id: "d15-1", type: "fill", prompt: "调整已经在运行中的进程优先级，应使用命令 ______（区分启动时使用的 nice）。", answers: ["renice"], explanation: "nice 用于启动时设置优先级，renice 用于修改已有进程优先级。" }],
    16: [{ id: "d16-1", type: "choice", prompt: "某分区 df -h 显示还有 40% 空间，但新建文件却报错 No space left on device，最可能的原因是？", options: { A: "内存耗尽", B: "inode 耗尽（可用 df -i 排查）", C: "CPU 过载", D: "网络中断" }, answer: "B", explanation: "海量小文件会耗尽分区的 inode，需用 df -i 排查。" }],
    17: [{ id: "d17-1", type: "choice", prompt: "卸载一个已挂载文件系统时，如果提示 target is busy，最常见的原因是？", options: { A: "硬盘已损坏", B: "当前终端或某个进程正在占用该挂载点目录", C: "缺少 -a 参数", D: "权限不是 777" }, answer: "B", explanation: "当前工作目录位于挂载点内部时无法直接 umount，应先 cd 退出挂载点。" }],
    18: [{ id: "d18-1", type: "choice", prompt: "Linux 中设备文件通常统一存放在哪个目录下？", options: { A: "/etc", B: "/dev", C: "/var", D: "/proc" }, answer: "B", explanation: "/dev（devices）目录存放块设备和字符设备文件。" }],
    25: [{ id: "d25-1", type: "fill", prompt: "将本地文件 test.c 安全上传到 10.0.0.50 服务器 user1 用户的 /tmp 目录，使用的命令是 ______。", answers: ["scp test.c user1@10.0.0.50:/tmp", "scp test.c user1@10.0.0.50:/tmp/"], normalize: "compact", explanation: "scp 基于 SSH 加密传输文件，格式为 scp 本地文件 用户名@主机:远程路径。" }],
    26: [{ id: "d26-1", type: "choice", prompt: "在 Bash 脚本中给变量赋值的正确写法是？", options: { A: "count = 10", B: "count=10", C: "var count = 10", D: "set count = 10" }, answer: "B", explanation: "Shell 变量赋值等号两侧绝对不能有空格。" }],
    27: [{ id: "d27-1", type: "choice", prompt: "Shell 条件测试 [ $a -gt $b ] 中，-gt 表示什么比较？", options: { A: "小于", B: "大于", C: "等于", D: "不等于" }, answer: "B", explanation: "-gt = greater than（大于），-lt 小于，-eq 等于，-ne 不等于。" }],
    29: [{ id: "d29-1", type: "choice", prompt: "在 Shell 脚本中，用于获取上一条命令退出状态码（0 表示成功）的特殊变量是？", options: { A: "$#", B: "$0", C: "$?", D: "$@" }, answer: "C", explanation: "$? 保存上一条命令的退出状态码，$# 表示参数个数。" }],
    30: [{ id: "d30-1", type: "fill", prompt: "只检查 Shell 脚本 guess.sh 的语法错误而不实际执行，应运行命令 ______。", answers: ["bash -n guess.sh", "sh -n guess.sh"], explanation: "bash -n 检查语法，bash -x 逐行打印执行过程。" }],
    31: [{ id: "d31-1", type: "fill", prompt: "用 GCC 编译 C 程序并包含 GDB 调试符号信息，必须加上选项 ______。", answers: ["-g"], explanation: "gcc -g 会把源码行号与符号表写入可执行文件供 GDB 使用。" }],
    32: [{ id: "d32-1", type: "choice", prompt: "Makefile 中规则命令行之前必须使用什么字符缩进？", options: { A: "4 个空格", B: "2 个空格", C: "Tab 制表符", D: "任意缩进均可" }, answer: "C", explanation: "Make 语法严格要求命令行以 Tab 制表符开头。" }],
    34: [{ id: "d34-1", type: "fill", prompt: "用 GCC 带调试信息编译 test.c 并输出可执行文件 mytest 的命令是 ______。", answers: ["gcc -g test.c -o mytest", "gcc -g -o mytest test.c"], explanation: "-g 生成调试符号，-o 指定输出可执行文件名。" }],
    36: [{ id: "d36-1", type: "choice", prompt: "系统调用 open() 失败时返回什么值，并把具体错误码写入哪里？", options: { A: "返回 0，写入 stdout", B: "返回 -1，写入 errno", C: "返回 NULL，写入 stderr", D: "返回 1，写入 fd" }, answer: "B", explanation: "open 失败返回 -1，并设置全局变量 errno（如 ENOENT）。" }],
    37: [{ id: "d37-1", type: "choice", prompt: "系统调用 read() 返回 0 时代表什么？", options: { A: "发生严重错误", B: "到达文件末尾（EOF）", C: "文件描述符无效", D: "磁盘空间已满" }, answer: "B", explanation: "read 返回 >0 为实际读取字节数，0 为 EOF，-1 为出错。" }],
    38: [{ id: "d38-1", type: "choice", prompt: "fork() 成功创建子进程后，在子进程中的返回值是？", options: { A: "-1", B: "0", C: "父进程 PID", D: "子进程 PID" }, answer: "B", explanation: "fork 在父进程返回子进程 PID（>0），在子进程返回 0，失败返回 -1。" }],
    39: [{ id: "d39-1", type: "choice", prompt: "父进程调用 wait() 或 waitpid() 的主要作用是？", options: { A: "创建子进程", B: "等待并回收子进程退出状态，防止僵尸进程", C: "给子进程发送 SIGKILL", D: "打开管道" }, answer: "B", explanation: "wait/waitpid 回收已结束子进程的 PCB，避免成为僵尸进程。" }],
    40: [{ id: "d40-1", type: "choice", prompt: "以下哪个信号不可被进程捕获或忽略，内核会直接强制终止进程？", options: { A: "SIGTERM", B: "SIGINT", C: "SIGKILL", D: "SIGHUP" }, answer: "C", explanation: "SIGKILL (9) 不可捕获不可忽略；SIGTERM (15) 可捕获用于优雅清理。" }],
    41: [{ id: "d41-1", type: "fill", prompt: "无名管道 pipe(int fd[2]) 中，用于读取数据的文件描述符是 fd[______]，用于写入的是 fd[1]。", answers: ["0"], explanation: "记忆口诀：0 读 1 写（与 stdin=0, stdout=1 一致）。" }]
  };

  // Review day windows: [startDay, endDay] (strictly excludes any future day > dayNumber)
  const REVIEW_WINDOWS = {
    7: [1, 6],
    14: [8, 13],
    21: [15, 20],
    35: [22, 34],
    42: [36, 41],
    49: [1, 56],
    55: [1, 56],
    56: [1, 56]
  };

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function normalizeAnswer(val, mode) {
    const s = String(val || "").trim();
    if (mode === "compact") return s.replace(/\s+/g, "").toLowerCase();
    return s.replace(/\s+/g, " ").toLowerCase();
  }

  function matchSingleAnswer(raw, answers, mode) {
    const norm = normalizeAnswer(raw, mode);
    if (!norm) return false;
    return (answers || []).some(ans => normalizeAnswer(ans, mode) === norm);
  }

  function getPack(dayNumber) {
    if (DAY_PACKS[dayNumber]) return DAY_PACKS[dayNumber];
    const group = WEEKLY_TOPICS.find(g => dayNumber >= g.range[0] && dayNumber <= g.range[1]) || WEEKLY_TOPICS[WEEKLY_TOPICS.length - 1];
    return {
      lessonAddon: `<div class="addon-box"><h3>站内精讲要点（Day ${String(dayNumber).padStart(2, "0")}）</h3><p>${group.lesson}</p></div>`,
      cards: group.cards,
      extraQuiz: EXTRA_QUIZ_BY_TOPIC[dayNumber] || []
    };
  }

  function normalizeOfficialQuestion(q, customTag = null, extraMeta = {}) {
    const baseTag = customTag || `官方第 ${q.number} 题${q.section === "comprehensive" ? " · 综合 20 分" : ""}`;
    if (q.type === "choice") {
      return {
        id: `off-${q.id}`,
        officialId: q.id,
        number: q.number,
        sourceDay: q.day,
        tag: baseTag,
        type: "choice",
        prompt: q.prompt,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
        ...extraMeta
      };
    }
    if (q.type === "blanks" && q.blanks?.length === 1) {
      return {
        id: `off-${q.id}`,
        officialId: q.id,
        number: q.number,
        sourceDay: q.day,
        tag: baseTag,
        type: "fill",
        prompt: q.prompt,
        answers: q.blanks[0].answers,
        normalize: q.blanks[0].normalize,
        explanation: q.explanation,
        ...extraMeta
      };
    }
    if (q.type === "blanks" && q.blanks?.length > 1) {
      return {
        id: `off-${q.id}`,
        officialId: q.id,
        number: q.number,
        sourceDay: q.day,
        tag: baseTag,
        type: "blanks",
        points: q.points,
        prompt: q.prompt,
        body: q.body || "",
        blanks: q.blanks,
        explanation: q.explanation,
        ...extraMeta
      };
    }
    return null;
  }

  function findExtraQuestionById(extraId) {
    for (const [dStr, pack] of Object.entries(DAY_PACKS)) {
      const hit = (pack.extraQuiz || []).find(q => q.id === extraId);
      if (hit) return { ...hit, sourceDay: Number(dStr) };
    }
    for (const [dStr, list] of Object.entries(EXTRA_QUIZ_BY_TOPIC)) {
      const hit = (list || []).find(q => q.id === extraId);
      if (hit) return { ...hit, sourceDay: Number(dStr) };
    }
    return null;
  }

  function getQuestionsForDay(dayNumber, officialQuestions = []) {
    const windowRange = REVIEW_WINDOWS[dayNumber];

    // Weekly / Final Review Day: Week's full official + extra questions + ALL unmastered historical mistakes (no cap!)
    if (windowRange) {
      const [startDay, endDay] = windowRange;
      const items = [];
      const seenIds = new Set();

      // 1. All official questions learned in this week window (strictly q.day <= endDay)
      for (const q of (officialQuestions || [])) {
        if (q.day >= startDay && q.day <= endDay) {
          const norm = normalizeOfficialQuestion(q);
          if (norm && !seenIds.has(norm.id)) {
            seenIds.add(norm.id);
            items.push(norm);
          }
        }
      }

      // 2. All daily extra questions in this week window
      for (let d = startDay; d <= Math.min(endDay, 56); d++) {
        const extras = DAY_PACKS[d]?.extraQuiz || EXTRA_QUIZ_BY_TOPIC[d] || [];
        for (const ex of extras) {
          if (!seenIds.has(ex.id)) {
            seenIds.add(ex.id);
            items.push({ ...ex, sourceDay: d, tag: `Day ${String(d).padStart(2, "0")} 精编` });
          }
        }
      }

      // 3. Rolling review: pull all unmastered historical mistakes from earlier weeks (entry.day < startDay)
      const mistakes = window.AppStore?.mistakes || {};
      const rollingEntries = Object.values(mistakes)
        .filter(entry => entry.day && entry.day < startDay)
        .sort((a, b) => a.day - b.day);

      for (const entry of rollingEntries) {
        if (entry.questionId) {
          const orig = (officialQuestions || []).find(q => q.id === entry.questionId);
          if (orig) {
            const norm = normalizeOfficialQuestion(
              orig,
              `历史错题滚动复习（Day ${String(orig.day).padStart(2, "0")} · 官方第 ${orig.number} 题）`,
              { isRollingMistake: true, mistakeKey: entry.id }
            );
            if (norm && !seenIds.has(norm.id)) {
              seenIds.add(norm.id);
              items.push(norm);
            }
          }
        } else {
          const exId = entry.extraQuizId || (entry.id?.startsWith("dayquiz-") ? entry.id.split("-").slice(2).join("-") : null);
          if (exId) {
            const ex = findExtraQuestionById(exId);
            if (ex && !seenIds.has(ex.id)) {
              seenIds.add(ex.id);
              items.push({
                ...ex,
                tag: `历史错题滚动复习（Day ${String(ex.sourceDay).padStart(2, "0")}）`,
                isRollingMistake: true,
                mistakeKey: entry.id
              });
            }
          }
        }
      }
      return items;
    }

    // Normal Knowledge Day: STRICTLY only official questions mapped to THIS day + THIS day's extra questions (never ahead!)
    const pack = getPack(dayNumber);
    const officialForDay = (officialQuestions || [])
      .filter(q => q.day === dayNumber)
      .map(q => normalizeOfficialQuestion(q))
      .filter(Boolean);
    const dailyExtras = (pack.extraQuiz || []).map(x => ({ ...x, sourceDay: dayNumber, tag: "本日精编" }));
    return [...officialForDay, ...dailyExtras];
  }

  let quizDrafts = {};
  let quizGraded = {};
  let cheatHidden = (() => {
    try { return localStorage.getItem("ncre-cheat-hidden") === "1"; } catch { return false; }
  })();

  function renderLessonAddon(dayNumber) {
    return getPack(dayNumber).lessonAddon || "";
  }

  function renderAsideCards(dayNumber) {
    const cards = getPack(dayNumber).cards || [];
    if (!cards.length) return "";
    return `
      <div class="card aside-cheat-card" style="margin-top:14px">
        <div class="section-title" style="margin-bottom:${cheatHidden ? "6px" : "10px"}">
          <h3 style="margin:0;font-size:14.5px">本节核心命令</h3>
          <button type="button" class="button button-outline button-small" data-toggle-cheat>
            ${cheatHidden ? `${window.Icons?.svg("eye", 13) || ""} 显示` : `${window.Icons?.svg("eyeOff", 13) || ""} 隐去`}
          </button>
        </div>
        ${cheatHidden ? `
          <p class="small muted" style="margin:0">已开启闭卷模式，独立思考更有效；卡壳时点击「显示」随时查看。</p>
        ` : `
          <div class="cheat-list">
            ${cards.map(c => `
              <div class="cheat-item">
                <code>${escapeHtml(c.cmd)}</code>
                <p class="small muted" style="margin:4px 0 6px">${escapeHtml(c.desc)}</p>
                <div class="cheat-actions">
                  <button class="button button-outline button-small" data-copy-cheat="${escapeHtml(c.ex)}">${window.Icons?.svg("copy", 12) || ""} 复制</button>
                  <button class="button button-secondary button-small" data-try-cheat="${escapeHtml(c.ex)}">${window.Icons?.svg("terminal", 12) || ""} 试跑</button>
                </div>
              </div>
            `).join("")}
          </div>
        `}
      </div>
    `;
  }

  function renderQuizTab(dayNumber, officialQuestions) {
    const list = getQuestionsForDay(dayNumber, officialQuestions);
    if (!list.length) {
      return `<section class="card"><p class="muted">本日以限时冲刺与实操为主，请前往「③ 实操作答」、左侧「📝 官方题库」或「⏱️ 120 分钟模拟」。</p></section>`;
    }
    const isReview = Boolean(REVIEW_WINDOWS[dayNumber]);
    const rollingCount = list.filter(q => q.isRollingMistake).length;
    const gradedCount = list.filter(q => quizGraded[q.id]).length;
    const rightCount = list.filter(q => quizGraded[q.id]?.ok).length;

    return `
      <section class="card" style="margin-bottom:14px">
        <div class="section-title">
          <div>
            <span class="eyebrow">${isReview ? `每周复盘组卷 · 覆盖 Day ${String(REVIEW_WINDOWS[dayNumber][0]).padStart(2, "0")}～${String(REVIEW_WINDOWS[dayNumber][1]).padStart(2, "0")}${rollingCount ? ` ＋ ${rollingCount} 道历史错题` : ""}` : `DAY ${String(dayNumber).padStart(2, "0")} 同步配套题库（严格学过再考）`}</span>
            <h2 style="margin:4px 0 0;font-size:18px">本日巩固测验（共 ${list.length} 题）</h2>
          </div>
          <span class="status-pill ${gradedCount === list.length && rightCount === list.length ? "done" : ""}">
            ${gradedCount ? `已批改 ${gradedCount}/${list.length} · 全对 ${rightCount}` : "自动判分 · 错题自动入库"}
          </span>
        </div>
        ${isReview ? `<p class="small muted" style="margin:8px 0 0">本卷包含本阶段全部已学官方题与精编题，并自动抽取之前各周错题本中尚未掌握的错题（答对后自动消错）。</p>` : ""}
      </section>

      ${list.map((q, idx) => {
        const res = quizGraded[q.id];
        const typeLabel = q.type === "choice" ? "单选题" : q.type === "blanks" ? `多空题（${q.blanks.length} 空${q.points ? ` · ${q.points} 分` : ""}）` : "填空题";
        return `
          <section class="card exercise-card ${q.isRollingMistake ? "rolling-card" : ""}">
            <div class="section-title" style="margin-bottom:8px">
              <span class="exercise-number ${q.isRollingMistake ? "rolling-badge" : ""}">第 ${idx + 1} 题 · ${escapeHtml(q.tag || "配套题")}</span>
              <span class="small muted">${typeLabel}</span>
            </div>
            <p style="margin:0 0 12px;font-weight:600">${escapeHtml(q.prompt)}</p>
            ${q.body ? `<pre class="quiz-body-code"><code>${escapeHtml(q.body)}</code></pre>` : ""}
            ${q.type === "choice" ? `
              <div class="mini-opts">
                ${Object.entries(q.options).map(([k, txt]) => {
                  const val = quizDrafts[q.id] || "";
                  return `
                  <label class="mini-opt ${val === k ? "selected" : ""} ${res && k === q.answer ? "correct" : ""} ${res && val === k && k !== q.answer ? "wrong" : ""}">
                    <input type="radio" name="dq-${q.id}" value="${k}" data-dq-choice="${q.id}" ${val === k ? "checked" : ""}>
                    <span><strong>${k}.</strong> ${escapeHtml(txt)}</span>
                  </label>`;
                }).join("")}
              </div>
            ` : q.type === "blanks" ? `
              <div class="multi-blank-list">
                ${q.blanks.map(b => {
                  const draftObj = (typeof quizDrafts[q.id] === "object" && quizDrafts[q.id]) ? quizDrafts[q.id] : {};
                  const bVal = draftObj[b.id] || "";
                  const bRes = res?.blankResults?.[b.id];
                  return `
                    <div class="multi-blank-row ${bRes === true ? "blank-status-ok" : bRes === false ? "blank-status-bad" : ""}">
                      <label for="dqb-${b.id}"><strong>${escapeHtml(b.label)}</strong>${b.hint ? ` <span class="small muted">（提示：${escapeHtml(b.hint)}）</span>` : ""}</label>
                      <input type="text" id="dqb-${b.id}" class="answer-input" style="min-height:38px;padding:6px 10px" data-dq-multi="${q.id}" data-dq-bid="${b.id}" value="${escapeHtml(bVal)}" placeholder="请输入该空答案">
                      ${bRes === false ? `<div class="small" style="color:var(--red);margin-top:4px">参考答案：<code>${escapeHtml(b.answers[0])}</code></div>` : bRes === true ? `<div class="small" style="color:var(--green-dark);margin-top:4px">✓ 正确</div>` : ""}
                    </div>`;
                }).join("")}
              </div>
            ` : `
              <input type="text" class="answer-input" style="min-height:42px;padding:8px 12px" data-dq-fill="${q.id}" value="${escapeHtml(quizDrafts[q.id] || "")}" placeholder="请输入答案（区分大小写或命令拼写）">
            `}
            ${res ? `
              <div class="result-box ${res.ok ? "correct" : res.partial ? "partial" : "wrong"}" style="margin-top:12px">
                <strong>${res.ok
                  ? (q.isRollingMistake ? "历史错题已攻克（已自动从错题本移除）" : "回答正确")
                  : q.type === "blanks"
                    ? `已答对 ${res.met}/${q.blanks.length} 空，请核对上方标红处的参考答案`
                    : `回答有误（参考答案：${escapeHtml(q.type === "choice" ? q.answer : q.answers[0])}）`
                }</strong>
                <p class="small" style="margin:4px 0 0">${escapeHtml(q.explanation)}</p>
              </div>
            ` : ""}
          </section>
        `;
      }).join("")}

      <div class="button-row" style="margin-top:16px">
        <button class="button" data-grade-day-quiz="${dayNumber}">提交并自动批改全部题目</button>
        <button class="button button-secondary" data-day-tab="practice">下一步：进入「实操作答」→</button>
      </div>
    `;
  }

  function bindEvents(container, dayNumber, officialQuestions, rerender) {
    container.querySelector("[data-toggle-cheat]")?.addEventListener("click", () => {
      cheatHidden = !cheatHidden;
      try { localStorage.setItem("ncre-cheat-hidden", cheatHidden ? "1" : "0"); } catch {}
      rerender();
    });
    container.querySelectorAll("[data-copy-cheat]").forEach(btn => {
      btn.addEventListener("click", () => {
        navigator.clipboard?.writeText(btn.dataset.copyCheat).catch(() => {});
        window.showToast?.("已复制命令示例！");
      });
    });
    container.querySelectorAll("[data-try-cheat]").forEach(btn => {
      btn.addEventListener("click", () => {
        window.LinuxLab?.openDrawer();
        setTimeout(() => {
          const inp = document.querySelector("#terminal-drawer [data-term-input]");
          if (inp) { inp.value = btn.dataset.tryCheat; inp.focus(); }
        }, 80);
      });
    });
    container.querySelectorAll("[data-dq-choice]").forEach(radio => {
      radio.addEventListener("change", () => {
        quizDrafts[radio.dataset.dqChoice] = radio.value;
        delete quizGraded[radio.dataset.dqChoice];
      });
    });
    container.querySelectorAll("[data-dq-fill]").forEach(inp => {
      inp.addEventListener("input", () => {
        quizDrafts[inp.dataset.dqFill] = inp.value;
        delete quizGraded[inp.dataset.dqFill];
      });
    });
    container.querySelectorAll("[data-dq-multi]").forEach(inp => {
      inp.addEventListener("input", () => {
        const qid = inp.dataset.dqMulti;
        const bid = inp.dataset.dqBid;
        if (typeof quizDrafts[qid] !== "object" || !quizDrafts[qid]) quizDrafts[qid] = {};
        quizDrafts[qid][bid] = inp.value;
        delete quizGraded[qid];
      });
    });
    container.querySelector("[data-grade-day-quiz]")?.addEventListener("click", () => {
      const list = getQuestionsForDay(dayNumber, officialQuestions);
      let okCount = 0;
      let conqueredRolling = 0;
      const store = window.AppStore;

      for (const q of list) {
        let ok = false;
        let partial = false;
        let met = 0;
        let blankResults = null;

        if (q.type === "choice") {
          const raw = (quizDrafts[q.id] || "").trim();
          ok = raw.toUpperCase() === q.answer;
        } else if (q.type === "blanks") {
          const draftObj = (typeof quizDrafts[q.id] === "object" && quizDrafts[q.id]) ? quizDrafts[q.id] : {};
          blankResults = {};
          for (const b of q.blanks) {
            const bOk = matchSingleAnswer(draftObj[b.id] || "", b.answers, b.normalize);
            blankResults[b.id] = bOk;
            if (bOk) met++;
          }
          ok = met === q.blanks.length;
          partial = met > 0 && !ok;
        } else {
          ok = matchSingleAnswer(quizDrafts[q.id] || "", q.answers, q.normalize);
        }

        quizGraded[q.id] = { ok, partial, met, blankResults };

        const mistakeId = q.mistakeKey || (q.officialId ? `official-${q.officialId}` : `dayquiz-${q.sourceDay || dayNumber}-${q.id}`);
        if (ok) {
          okCount++;
          if (store?.mistakes && store.mistakes[mistakeId]) {
            delete store.mistakes[mistakeId];
            if (q.isRollingMistake) conqueredRolling++;
          }
        } else if (store?.mistakes) {
          if (q.officialId) {
            store.mistakes[mistakeId] = {
              id: mistakeId,
              kind: "official",
              questionId: q.officialId,
              day: q.sourceDay || dayNumber,
              number: q.number,
              title: `官方第 ${q.number} 题 · ${q.prompt.slice(0, 26)}…`,
              addedAt: Date.now(),
              reason: store.mistakes[mistakeId]?.reason || "待分类"
            };
          } else {
            store.mistakes[mistakeId] = {
              id: mistakeId,
              kind: "daily",
              extraQuizId: q.id,
              day: q.sourceDay || dayNumber,
              number: 0,
              title: `Day ${String(q.sourceDay || dayNumber).padStart(2, "0")} 精编题：${q.prompt.slice(0, 26)}…`,
              addedAt: Date.now(),
              reason: store.mistakes[mistakeId]?.reason || "待分类"
            };
          }
        }
      }

      window.GrowthSystem?.recordActivity(2);
      if (typeof window.saveAppStore === "function") window.saveAppStore();
      const extraMsg = conqueredRolling ? `（攻克 ${conqueredRolling} 道历史错题！）` : "";
      window.showToast?.(`批改完成：全对 ${okCount} / ${list.length} 题${extraMsg}`);
      rerender();
    });
  }

  window.DailyCompanion = {
    renderLessonAddon,
    renderAsideCards,
    renderQuizTab,
    bindEvents
  };
})();
