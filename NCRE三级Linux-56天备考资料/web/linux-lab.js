/* Interactive Linux Terminal Simulator, Mini-VI, Mini-GDB & Guided NCRE Labs */
(function () {
  "use strict";

  const INITIAL_TEST_C = `#include <stdio.h>
int main() {
    printf("This is line 1\\n");
    printf("This is line 2\\n");
    return 0;
}`;

  const INITIAL_GUESS_SH = `#!/bin/bash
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
echo "You are right."`;

  function createInitialState() {
    let nextInode = 1000;
    const allocInode = () => nextInode++;
    const makeDir = (perm = "755", owner = "student", group = "users") => ({
      type: "dir",
      perm,
      owner,
      group,
      inode: allocInode(),
      links: 2,
      children: {}
    });
    const makeFile = (content = "", perm = "644", owner = "student", group = "users", inode = null) => ({
      type: "file",
      perm,
      owner,
      group,
      inode: inode || allocInode(),
      links: 1,
      content
    });
    const makeLink = (target, owner = "student", group = "users") => ({
      type: "symlink",
      perm: "777",
      owner,
      group,
      inode: allocInode(),
      links: 1,
      target
    });

    const root = makeDir("755", "root", "root");
    root.children.home = makeDir("755", "root", "root");
    root.children.home.children.student = makeDir("755", "student", "users");
    const home = root.children.home.children.student;
    home.children["README.txt"] = makeFile("欢迎来到 NCRE 三级 Linux 交互式终端沙箱！\n输入 help 查看支持的命令，或选择左侧实操关卡开始练习。\n");
    home.children["chapter"] = makeFile("Chapter overview\n");
    home.children["chapter1"] = makeFile("Chapter 1: Linux Basics\nERROR: sample log line\nINFO: ok\n");
    home.children["chapter123"] = makeFile("Chapter 123: Wildcards & Pipes\nERROR: another error\n");
    home.children["oschapter1"] = makeFile("OS Chapter 1\n");
    home.children["guess.sh"] = makeFile(INITIAL_GUESS_SH, "755");
    home.children["vi_demo.txt"] = makeFile(
      "line 1: This is a demo\nline 2: This has This twice\nline 3: keep this line\nline 4: delete me with dd\nline 5: copy with 4yy\nline 6: hello linux\nline 7: end of demo\n"
    );
    home.children.logs = makeDir("755");
    home.children.logs.children["app.log"] = makeFile(
      "2026-09-01 INFO service started\n2026-09-01 ERROR failed to open /tmp/missing\n2026-09-01 WARN high memory usage\n2026-09-01 ERROR connection timeout\n2026-09-01 INFO request completed\n"
    );

    root.children.tmp = makeDir("777", "root", "root");
    root.children.tmp.children.source = makeDir("755", "root", "root");
    root.children.tmp.children.source.children["test.c"] = makeFile(INITIAL_TEST_C, "444", "student", "users");

    root.children.etc = makeDir("755", "root", "root");
    root.children.etc.children.fstab = makeFile(
      "# /etc/fstab: static file system information\n/dev/sda1  /      ext4  defaults  1 1\n/dev/sda2  swap   swap  defaults  0 0\n/dev/sdb1  /mnt/data ext4 defaults 0 2\n",
      "644", "root", "root"
    );
    root.children.etc.children.hosts = makeFile("127.0.0.1 localhost\n10.0.0.50 remote-lab\n", "644", "root", "root");
    root.children.etc.children.passwd = makeFile(
      "root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:100:NCRE Student:/home/student:/bin/bash\nuser1:x:1001:100:Lab User:/home/user1:/bin/bash\n",
      "644", "root", "root"
    );

    root.children.var = makeDir("755", "root", "root");
    root.children.var.children.log = makeDir("755", "root", "root");
    root.children.var.children.log.children.syslog = makeFile(
      "Sep 10 08:00:01 ncre-linux systemd[1]: Started Apache HTTP Server.\nSep 10 08:05:12 ncre-linux sshd[412]: Accepted password for student\n",
      "644", "root", "root"
    );

    root.children.dev = makeDir("755", "root", "root");
    root.children.dev.children.hda = makeFile("", "660", "root", "disk");
    root.children.dev.children.sda1 = makeFile("", "660", "root", "disk");

    root.children.mnt = makeDir("755", "root", "root");
    root.children.mnt.children.data = makeDir("755", "root", "root");

    return {
      fs: root,
      nextInode,
      cwd: "/home/student",
      prevCwd: "/home/student",
      user: "student",
      host: "ncre-linux",
      remoteHost: null,
      env: { HOME: "/home/student", USER: "student", PATH: "/usr/local/bin:/usr/bin:/bin", nu: "aaa" },
      history: [],
      historyIndex: -1,
      processes: [
        { pid: 1, user: "root", cpu: "0.0", mem: "0.1", cmd: "/sbin/init" },
        { pid: 312, user: "root", cpu: "0.1", mem: "0.8", cmd: "/usr/sbin/sshd -D" },
        { pid: 420, user: "root", cpu: "0.2", mem: "1.4", cmd: "/usr/sbin/httpd -DFOREGROUND" },
        { pid: 1024, user: "student", cpu: "0.0", mem: "0.3", cmd: "-bash" },
        { pid: 1088, user: "student", cpu: "1.2", mem: "0.5", cmd: "sleep 300" }
      ],
      services: { httpd: "running", sshd: "running" },
      mounts: [
        { dev: "/dev/sda1", target: "/", type: "ext4", size: "20G", used: "4.2G", avail: "15G", usePct: "22%", inodes: "1310720", iused: "89412", iusePct: "7%" }
      ],
      gdb: null,
      vi: null,
      events: [],
      outputLines: [
        { kind: "system", text: "NCRE 三级 Linux 模拟终端已就绪（Ubuntu/CentOS 考点兼容模式）" },
        { kind: "system", text: "提示：输入 help 查看命令列表，支持 Tab 补全、↑/↓ 历史、管道 |、重定向 > 与 2>&1、vi、gcc、gdb。" }
      ]
    };
  }

  let state = createInitialState();
  let activeLabId = "q51";
  let onStateChange = null;

  function recordEvent(type, detail) {
    state.events.push({ type, detail, time: Date.now() });
  }

  function resolvePath(inputPath, cwd = state.cwd) {
    if (!inputPath || inputPath === "~") return state.env.HOME;
    let p = inputPath;
    if (p.startsWith("~/")) p = state.env.HOME + p.slice(1);
    if (!p.startsWith("/")) p = (cwd === "/" ? "" : cwd) + "/" + p;
    const parts = [];
    for (const seg of p.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    return "/" + parts.join("/");
  }

  function getNode(absPath, followSymlink = true) {
    const parts = absPath.split("/").filter(Boolean);
    let cur = state.fs;
    for (let i = 0; i < parts.length; i++) {
      if (!cur || cur.type !== "dir") return null;
      cur = cur.children[parts[i]];
      if (!cur) return null;
      if (cur.type === "symlink" && (followSymlink || i < parts.length - 1)) {
        const targetAbs = resolvePath(cur.target, "/" + parts.slice(0, i).join("/"));
        cur = getNode(targetAbs, true);
      }
    }
    return cur;
  }

  function getParentAndName(absPath) {
    const parts = absPath.split("/").filter(Boolean);
    if (!parts.length) return { parent: null, name: "" };
    const name = parts.pop();
    const parentPath = "/" + parts.join("/");
    return { parent: getNode(parentPath), name, parentPath };
  }

  function permToString(node) {
    const prefix = node.type === "dir" ? "d" : node.type === "symlink" ? "l" : "-";
    const map = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];
    const p = String(node.perm || "644").padStart(3, "0");
    return prefix + p.split("").map(d => map[Number(d)] || "---").join("");
  }

  function applyChmod(currentPerm, modeSpec) {
    if (/^[0-7]{3}$/.test(modeSpec)) return modeSpec;
    const digits = String(currentPerm || "644").padStart(3, "0").split("").map(Number);
    for (const clause of modeSpec.split(",")) {
      const m = clause.match(/^([ugoa]*)([+\-=])([rwx]+)$/);
      if (!m) return null;
      const who = m[1] || "a";
      const op = m[2];
      const perms = m[3];
      let bits = 0;
      if (perms.includes("r")) bits |= 4;
      if (perms.includes("w")) bits |= 2;
      if (perms.includes("x")) bits |= 1;
      const targets = [];
      if (who.includes("a") || who.includes("u")) targets.push(0);
      if (who.includes("a") || who.includes("g")) targets.push(1);
      if (who.includes("a") || who.includes("o")) targets.push(2);
      for (const idx of targets) {
        if (op === "+") digits[idx] |= bits;
        else if (op === "-") digits[idx] &= ~bits;
        else if (op === "=") digits[idx] = bits;
      }
    }
    return digits.join("");
  }

  function expandBraces(token) {
    const m = token.match(/^(.*)\{([^{}]+)\}(.*)$/);
    if (!m) return [token];
    return m[2].split(",").flatMap(part => expandBraces(m[1] + part + m[3]));
  }

  function expandGlob(token) {
    if (!/[*?\[]/.test(token)) return [token];
    const lastSlash = token.lastIndexOf("/");
    const dirPart = lastSlash >= 0 ? token.slice(0, lastSlash) || "/" : ".";
    const patPart = lastSlash >= 0 ? token.slice(lastSlash + 1) : token;
    const dirNode = getNode(resolvePath(dirPart));
    if (!dirNode || dirNode.type !== "dir") return [token];
    const regexStr = "^" + patPart.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$";
    let regex;
    try { regex = new RegExp(regexStr); } catch { return [token]; }
    const matches = Object.keys(dirNode.children).sort().filter(name => {
      if (name.startsWith(".") && !patPart.startsWith(".")) return false;
      return regex.test(name);
    });
    if (!matches.length) return [token];
    return matches.map(name => (lastSlash >= 0 ? (dirPart === "/" ? "/" : dirPart + "/") + name : name));
  }

  function tokenize(cmdLine) {
    const tokens = [];
    let current = "";
    let quote = null;
    for (let i = 0; i < cmdLine.length; i++) {
      const ch = cmdLine[i];
      if (quote) {
        if (ch === quote) quote = null;
        else current += ch;
      } else if (ch === "'" || ch === '"') {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (current) { tokens.push(current); current = ""; }
      } else if (ch === "|" || ch === ">") {
        if (current) { tokens.push(current); current = ""; }
        if (ch === ">" && cmdLine[i + 1] === ">") { tokens.push(">>"); i++; }
        else tokens.push(ch);
      } else {
        current += ch;
      }
    }
    if (current) tokens.push(current);
    return tokens;
  }

  function expandVars(token) {
    return token.replace(/\$\{(\w+)\}|\$(\w+)/g, (_, a, b) => {
      const key = a || b;
      return state.env[key] !== undefined ? state.env[key] : "";
    });
  }

  function executeSingle(rawTokens, stdinText) {
    const expanded = [];
    for (const t of rawTokens) {
      const v = expandVars(t);
      for (const b of expandBraces(v)) {
        for (const g of expandGlob(b)) expanded.push(g);
      }
    }
    if (!expanded.length) return { out: "", err: "" };

    // Handle variable assignment like nu=${nu}bbb
    if (expanded.length === 1 && /^[A-Za-z_]\w*=/.test(expanded[0])) {
      const eq = expanded[0].indexOf("=");
      const k = expanded[0].slice(0, eq);
      const val = expanded[0].slice(eq + 1);
      state.env[k] = val;
      recordEvent("var", `${k}=${val}`);
      return { out: "", err: "" };
    }

    const cmd = expanded[0];
    const args = expanded.slice(1);
    const flags = new Set();
    const pos = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a.startsWith("-") && a.length > 1 && !/^-\d+$/.test(a)) {
        if (cmd === "find" || cmd === "gcc" || cmd === "mount") {
          pos.push(a);
        } else {
          for (const ch of a.slice(1)) flags.add(ch);
        }
      } else {
        pos.push(a);
      }
    }

    switch (cmd) {
      case "help":
        return {
          out: [
            "常用命令速查（本沙箱已内置支持）：",
            "  目录文件：pwd  cd  ls(-l/-a/-i)  mkdir(-p)  touch  cp(-r)  mv  rm(-r)  ln(-s)  tree",
            "  文本检索：cat  head  tail  wc(-l/-w/-c)  grep(-n/-i/-v)  find  echo  sort  uniq",
            "  权限用户：chmod(644/a+rw)  chown  id  whoami  su  passwd  useradd  userdel",
            "  进程系统：ps(a/aux)  kill  killall  nice  df(-h/-i)  du  free  mount(-a)  umount  lsblk",
            "  网络服务：hostname  ifconfig  ip  ping  service",
            "  编辑开发：vi  gcc(-g/-o/-L)  make  gdb  bash(-n)  ssh  scp",
            "  其他工具：man <命令>  history  clear  管道 |  重定向 > >> 2>&1"
          ].join("\n"),
          err: ""
        };

      case "clear":
        state.outputLines = [];
        return { out: "", err: "", cleared: true };

      case "history":
        return { out: state.history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${h}`).join("\n"), err: "" };

      case "pwd":
        return { out: state.cwd, err: "" };

      case "whoami":
        return { out: state.user, err: "" };

      case "id":
        return {
          out: state.user === "root"
            ? "uid=0(root) gid=0(root) groups=0(root)"
            : "uid=1000(student) gid=100(users) groups=100(users),27(sudo)",
          err: ""
        };

      case "hostname":
        return { out: state.remoteHost || state.host, err: "" };

      case "uname":
        return { out: flags.has("a") ? "Linux ncre-linux 6.8.0-ncre #1 SMP x86_64 GNU/Linux" : "Linux", err: "" };

      case "cd": {
        const target = pos[0] === "-" ? state.prevCwd : resolvePath(pos[0] || "~");
        const node = getNode(target);
        if (!node) return { out: "", err: `bash: cd: ${pos[0]}: 没有那个文件或目录` };
        if (node.type !== "dir") return { out: "", err: `bash: cd: ${pos[0]}: 不是目录` };
        state.prevCwd = state.cwd;
        state.cwd = target;
        return { out: "", err: "" };
      }

      case "ls": {
        const targets = pos.length ? pos : ["."];
        const lines = [];
        const errs = [];
        for (const t of targets) {
          const abs = resolvePath(t);
          const node = getNode(abs, false);
          if (!node) { errs.push(`ls: 无法访问 '${t}': 没有那个文件或目录`); continue; }
          if (node.type === "dir") {
            const entries = Object.keys(node.children).sort().filter(n => flags.has("a") || !n.startsWith("."));
            if (flags.has("l")) {
              if (targets.length > 1) lines.push(`${t}:`);
              for (const name of entries) {
                const child = node.children[name];
                const inodePrefix = flags.has("i") ? `${String(child.inode).padStart(5)} ` : "";
                const size = child.type === "dir" ? 4096 : (child.content || child.target || "").length;
                const suffix = child.type === "symlink" ? ` -> ${child.target}` : "";
                lines.push(`${inodePrefix}${permToString(child)} ${child.links || 1} ${child.owner.padEnd(7)} ${child.group.padEnd(6)} ${String(size).padStart(5)} Sep 10 08:15 ${name}${suffix}`);
              }
            } else {
              const formatted = entries.map(name => {
                const child = node.children[name];
                return (flags.has("i") ? `${child.inode} ` : "") + name;
              });
              lines.push(formatted.join("  "));
            }
          } else {
            const inodePrefix = flags.has("i") ? `${String(node.inode).padStart(5)} ` : "";
            if (flags.has("l")) {
              const size = (node.content || node.target || "").length;
              const suffix = node.type === "symlink" ? ` -> ${node.target}` : "";
              lines.push(`${inodePrefix}${permToString(node)} ${node.links || 1} ${node.owner.padEnd(7)} ${node.group.padEnd(6)} ${String(size).padStart(5)} Sep 10 08:15 ${t}${suffix}`);
            } else {
              lines.push(`${inodePrefix}${t}`);
            }
          }
        }
        return { out: lines.join("\n"), err: errs.join("\n") };
      }

      case "mkdir": {
        if (!pos.length) return { out: "", err: "mkdir: 缺少操作数" };
        const errs = [];
        for (const p of pos) {
          const abs = resolvePath(p);
          if (flags.has("p")) {
            const parts = abs.split("/").filter(Boolean);
            let cur = state.fs;
            for (const part of parts) {
              if (!cur.children[part]) {
                cur.children[part] = { type: "dir", perm: "755", owner: state.user, group: "users", inode: state.nextInode++, links: 2, children: {} };
              }
              cur = cur.children[part];
            }
          } else {
            const { parent, name } = getParentAndName(abs);
            if (!parent || parent.type !== "dir") { errs.push(`mkdir: 无法创建目录 '${p}': 没有那个文件或目录`); continue; }
            if (parent.children[name]) { errs.push(`mkdir: 无法创建目录 '${p}': 文件已存在`); continue; }
            parent.children[name] = { type: "dir", perm: "755", owner: state.user, group: "users", inode: state.nextInode++, links: 2, children: {} };
          }
        }
        return { out: "", err: errs.join("\n") };
      }

      case "touch": {
        if (!pos.length) return { out: "", err: "touch: 缺少文件操作数" };
        const errs = [];
        for (const p of pos) {
          const abs = resolvePath(p);
          const { parent, name } = getParentAndName(abs);
          if (!parent || parent.type !== "dir") { errs.push(`touch: 无法创建 '${p}': 没有那个文件或目录`); continue; }
          if (!parent.children[name]) {
            parent.children[name] = { type: "file", perm: "644", owner: state.user, group: "users", inode: state.nextInode++, links: 1, content: "" };
          }
        }
        return { out: "", err: errs.join("\n") };
      }

      case "cp": {
        if (pos.length < 2) return { out: "", err: "cp: 缺少目标文件操作数" };
        const srcAbs = resolvePath(pos[0]);
        const dstAbs = resolvePath(pos[1]);
        const srcNode = getNode(srcAbs);
        if (!srcNode) return { out: "", err: `cp: 无法获取 '${pos[0]}' 的文件状态: 没有那个文件或目录` };
        if (srcNode.type === "dir" && !flags.has("r") && !flags.has("R")) {
          return { out: "", err: `cp: 略过目录 '${pos[0]}'（提示：复制目录请加 -r）` };
        }
        const cloneNode = (n) => {
          if (n.type === "dir") {
            const copy = { ...n, inode: state.nextInode++, children: {} };
            for (const [k, v] of Object.entries(n.children)) copy.children[k] = cloneNode(v);
            return copy;
          }
          return { ...n, inode: state.nextInode++, links: 1 };
        };
        const dstNode = getNode(dstAbs);
        if (dstNode && dstNode.type === "dir") {
          const baseName = srcAbs.split("/").pop();
          dstNode.children[baseName] = cloneNode(srcNode);
        } else {
          const { parent, name } = getParentAndName(dstAbs);
          if (!parent || parent.type !== "dir") return { out: "", err: `cp: 无法创建 '${pos[1]}': 没有那个文件或目录` };
          parent.children[name] = cloneNode(srcNode);
        }
        return { out: "", err: "" };
      }

      case "mv": {
        if (pos.length < 2) return { out: "", err: "mv: 缺少目标文件操作数" };
        const srcAbs = resolvePath(pos[0]);
        const dstAbs = resolvePath(pos[1]);
        const srcInfo = getParentAndName(srcAbs);
        if (!srcInfo.parent || !srcInfo.parent.children[srcInfo.name]) {
          return { out: "", err: `mv: 无法获取 '${pos[0]}' 的文件状态: 没有那个文件或目录` };
        }
        const node = srcInfo.parent.children[srcInfo.name];
        const dstNode = getNode(dstAbs);
        if (dstNode && dstNode.type === "dir") {
          dstNode.children[srcInfo.name] = node;
        } else {
          const dstInfo = getParentAndName(dstAbs);
          if (!dstInfo.parent || dstInfo.parent.type !== "dir") {
            return { out: "", err: `mv: 无法移动到 '${pos[1]}': 没有那个文件或目录` };
          }
          dstInfo.parent.children[dstInfo.name] = node;
        }
        delete srcInfo.parent.children[srcInfo.name];
        return { out: "", err: "" };
      }

      case "rm": {
        if (!pos.length) return { out: "", err: "rm: 缺少操作数" };
        const errs = [];
        for (const p of pos) {
          const abs = resolvePath(p);
          if (abs === "/" || abs === "/home" || abs === "/etc" || abs === "/var") {
            errs.push(`rm: 安全保护已拦截对系统关键目录 '${abs}' 的删除操作！`);
            continue;
          }
          const { parent, name } = getParentAndName(abs);
          const target = parent && parent.children[name];
          if (!target) {
            if (!flags.has("f")) errs.push(`rm: 无法删除 '${p}': 没有那个文件或目录`);
            continue;
          }
          if (target.type === "dir" && !flags.has("r") && !flags.has("R")) {
            errs.push(`rm: 无法删除 '${p}': 是一个目录（提示：删除目录请加 -r）`);
            continue;
          }
          delete parent.children[name];
        }
        return { out: "", err: errs.join("\n") };
      }

      case "ln": {
        if (pos.length < 2) return { out: "", err: "ln: 缺少文件操作数" };
        const targetStr = pos[0];
        const linkAbs = resolvePath(pos[1]);
        const { parent, name } = getParentAndName(linkAbs);
        if (!parent || parent.type !== "dir") return { out: "", err: `ln: 无法创建链接 '${pos[1]}'` };
        if (flags.has("s")) {
          parent.children[name] = { type: "symlink", perm: "777", owner: state.user, group: "users", inode: state.nextInode++, links: 1, target: targetStr };
          recordEvent("ln-s", `${targetStr} -> ${linkAbs}`);
          return { out: "", err: "" };
        }
        const srcNode = getNode(resolvePath(targetStr));
        if (!srcNode) return { out: "", err: `ln: 无法访问 '${targetStr}': 没有那个文件或目录` };
        if (srcNode.type === "dir") return { out: "", err: "ln: 不允许将硬链接指向目录" };
        srcNode.links = (srcNode.links || 1) + 1;
        parent.children[name] = srcNode; // Shares exact same object & inode!
        recordEvent("ln-hard", `${targetStr} -> ${linkAbs}`);
        return { out: "", err: "" };
      }

      case "chmod": {
        if (pos.length < 2) return { out: "", err: "chmod: 缺少操作数" };
        const mode = pos[0];
        const errs = [];
        for (const f of pos.slice(1)) {
          const node = getNode(resolvePath(f));
          if (!node) { errs.push(`chmod: 无法访问 '${f}': 没有那个文件或目录`); continue; }
          const nextPerm = applyChmod(node.perm, mode);
          if (!nextPerm) { errs.push(`chmod: 无效模式 '${mode}'`); continue; }
          node.perm = nextPerm;
          recordEvent("chmod", `${mode} ${resolvePath(f)} => ${nextPerm}`);
        }
        return { out: "", err: errs.join("\n") };
      }

      case "chown": {
        if (pos.length < 2) return { out: "", err: "chown: 缺少操作数" };
        const [owner, group] = pos[0].split(":");
        const node = getNode(resolvePath(pos[1]));
        if (!node) return { out: "", err: `chown: 无法访问 '${pos[1]}': 没有那个文件或目录` };
        if (owner) node.owner = owner;
        if (group) node.group = group;
        return { out: "", err: "" };
      }

      case "cat": {
        if (!pos.length) return { out: stdinText || "", err: "" };
        const outs = [];
        const errs = [];
        for (const f of pos) {
          const node = getNode(resolvePath(f));
          if (!node) { errs.push(`cat: ${f}: 没有那个文件或目录`); continue; }
          if (node.type === "dir") { errs.push(`cat: ${f}: 是一个目录`); continue; }
          outs.push(node.content);
        }
        return { out: outs.join(""), err: errs.join("\n") };
      }

      case "head":
      case "tail": {
        let count = 10;
        const files = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === "-n" && args[i + 1]) { count = Number(args[++i]) || 10; }
          else if (/^-\d+$/.test(args[i])) { count = Number(args[i].slice(1)) || 10; }
          else if (!args[i].startsWith("-")) files.push(args[i]);
        }
        let text = stdinText || "";
        if (files.length) {
          const node = getNode(resolvePath(files[0]));
          if (!node || node.type !== "file") return { out: "", err: `${cmd}: 无法打开 '${files[0]}'` };
          text = node.content;
        }
        const lines = text.replace(/\n$/, "").split("\n");
        const sliced = cmd === "head" ? lines.slice(0, count) : lines.slice(-count);
        return { out: sliced.join("\n"), err: "" };
      }

      case "wc": {
        let text = stdinText || "";
        let label = "";
        if (pos.length) {
          const node = getNode(resolvePath(pos[0]));
          if (!node || node.type !== "file") return { out: "", err: `wc: ${pos[0]}: 没有那个文件或目录` };
          text = node.content;
          label = " " + pos[0];
        }
        const lines = text ? text.replace(/\n$/, "").split("\n").length : 0;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const bytes = text.length;
        if (flags.has("l")) return { out: `${lines}${label}`, err: "" };
        if (flags.has("w")) return { out: `${words}${label}`, err: "" };
        if (flags.has("c")) return { out: `${bytes}${label}`, err: "" };
        return { out: ` ${lines}  ${words} ${bytes}${label}`, err: "" };
      }

      case "grep": {
        if (!pos.length) return { out: "", err: "grep: 缺少搜索模式" };
        const pattern = pos[0];
        const regex = new RegExp(pattern, flags.has("i") ? "i" : "");
        const files = pos.slice(1);
        const out = [];
        const matchText = (text, prefix = "") => {
          text.replace(/\n$/, "").split("\n").forEach((line, idx) => {
            const matched = regex.test(line);
            if (flags.has("v") ? !matched : matched) {
              out.push(`${prefix}${flags.has("n") ? `${idx + 1}:` : ""}${line}`);
            }
          });
        };
        if (!files.length) {
          matchText(stdinText || "");
        } else {
          for (const f of files) {
            const node = getNode(resolvePath(f));
            if (!node || node.type !== "file") return { out: "", err: `grep: ${f}: 没有那个文件或目录` };
            matchText(node.content, files.length > 1 ? `${f}:` : "");
          }
        }
        return { out: out.join("\n"), err: "" };
      }

      case "find": {
        let startPath = ".";
        let namePat = null;
        let typeFilter = null;
        for (let i = 0; i < pos.length; i++) {
          if (pos[i] === "-name" && pos[i + 1]) namePat = pos[++i];
          else if (pos[i] === "-type" && pos[i + 1]) typeFilter = pos[++i];
          else if (!pos[i].startsWith("-")) startPath = pos[i];
        }
        const absStart = resolvePath(startPath);
        const startNode = getNode(absStart);
        if (!startNode) return { out: "", err: `find: '${startPath}': 没有那个文件或目录` };
        const nameRegex = namePat
          ? new RegExp("^" + namePat.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$")
          : null;
        const results = [];
        const walk = (node, displayPath, name) => {
          const typeOk = !typeFilter || (typeFilter === "f" && node.type === "file") || (typeFilter === "d" && node.type === "dir") || (typeFilter === "l" && node.type === "symlink");
          const nameOk = !nameRegex || nameRegex.test(name);
          if (typeOk && nameOk) results.push(displayPath);
          if (node.type === "dir") {
            for (const childName of Object.keys(node.children).sort()) {
              const childPath = displayPath === "/" ? "/" + childName : displayPath + "/" + childName;
              walk(node.children[childName], childPath, childName);
            }
          }
        };
        walk(startNode, startPath.replace(/\/$/, "") || "/", absStart.split("/").pop() || "/");
        return { out: results.join("\n"), err: "" };
      }

      case "tree": {
        const startPath = pos[0] || ".";
        const node = getNode(resolvePath(startPath));
        if (!node) return { out: "", err: `tree: '${startPath}': 没有那个文件或目录` };
        const lines = [startPath];
        const draw = (n, prefix) => {
          if (n.type !== "dir") return;
          const keys = Object.keys(n.children).sort();
          keys.forEach((k, i) => {
            const last = i === keys.length - 1;
            const child = n.children[k];
            lines.push(`${prefix}${last ? "└── " : "├── "}${k}${child.type === "symlink" ? " -> " + child.target : ""}`);
            if (child.type === "dir") draw(child, prefix + (last ? "    " : "│   "));
          });
        };
        draw(node, "");
        return { out: lines.join("\n"), err: "" };
      }

      case "echo":
        return { out: pos.join(" "), err: "" };

      case "sort": {
        const text = pos.length ? (getNode(resolvePath(pos[0]))?.content || "") : (stdinText || "");
        const lines = text.replace(/\n$/, "").split("\n").sort();
        return { out: (flags.has("r") ? lines.reverse() : lines).join("\n"), err: "" };
      }

      case "uniq": {
        const text = pos.length ? (getNode(resolvePath(pos[0]))?.content || "") : (stdinText || "");
        const out = [];
        for (const line of text.replace(/\n$/, "").split("\n")) {
          if (out[out.length - 1] !== line) out.push(line);
        }
        return { out: out.join("\n"), err: "" };
      }

      case "ps": {
        const header = "USER       PID %CPU %MEM COMMAND";
        const rows = state.processes.map(p => `${p.user.padEnd(9)} ${String(p.pid).padStart(4)}  ${p.cpu}  ${p.mem} ${p.cmd}`);
        recordEvent("ps", args.join(" "));
        return { out: [header, ...rows].join("\n"), err: "" };
      }

      case "kill": {
        const pid = Number(pos[pos.length - 1]);
        if (!pid) return { out: "", err: "kill: 用法: kill [-9|-15] <PID>" };
        const idx = state.processes.findIndex(p => p.pid === pid);
        if (idx < 0) return { out: "", err: `bash: kill: (${pid}) - 没有那个进程` };
        const proc = state.processes[idx];
        if (proc.pid === 1) return { out: "", err: "kill: 不允许终止 PID 1" };
        state.processes.splice(idx, 1);
        recordEvent("kill", String(pid));
        return { out: `[已终止进程 ${pid} (${proc.cmd})]`, err: "" };
      }

      case "killall": {
        if (!pos.length) return { out: "", err: "killall: 缺少进程名" };
        const before = state.processes.length;
        state.processes = state.processes.filter(p => !p.cmd.includes(pos[0]));
        const removed = before - state.processes.length;
        if (!removed) return { out: "", err: `${pos[0]}: 未找到进程` };
        recordEvent("killall", pos[0]);
        return { out: `[已按名称终止 ${removed} 个匹配 '${pos[0]}' 的进程]`, err: "" };
      }

      case "nice":
        recordEvent("nice", args.join(" "));
        return { out: pos.length ? `[已按指定优先级启动：${pos.join(" ")}]` : "0", err: "" };

      case "df": {
        recordEvent("df", args.join(" "));
        if (flags.has("i")) {
          const rows = ["Filesystem       Inodes  IUsed   IFree IUse% Mounted on"];
          for (const m of state.mounts) {
            rows.push(`${m.dev.padEnd(15)} ${m.inodes.padStart(7)} ${m.iused.padStart(6)} 1221308   ${m.iusePct.padStart(3)} ${m.target}`);
          }
          return { out: rows.join("\n"), err: "" };
        }
        const rows = ["Filesystem      Size  Used Avail Use% Mounted on"];
        for (const m of state.mounts) {
          rows.push(`${m.dev.padEnd(15)} ${m.size.padStart(4)}  ${m.used.padStart(4)}  ${m.avail.padStart(5)}  ${m.usePct.padStart(3)} ${m.target}`);
        }
        return { out: rows.join("\n"), err: "" };
      }

      case "du":
        return { out: "16K\t./logs\n48K\t.", err: "" };

      case "free":
        recordEvent("free", args.join(" "));
        return {
          out: [
            "               total        used        free      shared  buff/cache   available",
            "Mem:          4096Mi      1240Mi      1856Mi        64Mi      1000Mi      2620Mi",
            "Swap:         2048Mi         0Mi      2048Mi"
          ].join("\n"),
          err: ""
        };

      case "mount": {
        if (pos.includes("-a")) {
          if (!state.mounts.some(m => m.target === "/mnt/data")) {
            state.mounts.push({ dev: "/dev/sdb1", target: "/mnt/data", type: "ext4", size: "50G", used: "1.2G", avail: "48G", usePct: "3%", inodes: "3276800", iused: "1204", iusePct: "1%" });
          }
          recordEvent("mount-a", "/etc/fstab");
          return { out: "[已装载 /etc/fstab 中定义的所有文件系统：/dev/sdb1 -> /mnt/data]", err: "" };
        }
        if (pos.length >= 2) {
          state.mounts.push({ dev: pos[0], target: pos[1], type: "ext4", size: "10G", used: "0.1G", avail: "9.9G", usePct: "1%", inodes: "655360", iused: "11", iusePct: "1%" });
          return { out: `[已挂载 ${pos[0]} 到 ${pos[1]}]`, err: "" };
        }
        return { out: state.mounts.map(m => `${m.dev} on ${m.target} type ${m.type} (rw,relatime)`).join("\n"), err: "" };
      }

      case "umount": {
        if (!pos.length) return { out: "", err: "umount: 缺少挂载点或设备名" };
        const idx = state.mounts.findIndex(m => m.target === pos[0] || m.dev === pos[0]);
        if (idx < 0) return { out: "", err: `umount: ${pos[0]}: 未挂载` };
        if (state.mounts[idx].target === "/") return { out: "", err: "umount: /: 目标忙，无法卸载根目录" };
        state.mounts.splice(idx, 1);
        recordEvent("umount", pos[0]);
        return { out: `[已卸载 ${pos[0]}]`, err: "" };
      }

      case "lsblk":
        return {
          out: [
            "NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINT",
            "sda      8:0    0   22G  0 disk",
            "├─sda1   8:1    0   20G  0 part /",
            "└─sda2   8:2    0    2G  0 part [SWAP]",
            "sdb      8:16   0   50G  0 disk",
            "└─sdb1   8:17   0   50G  0 part " + (state.mounts.some(m => m.dev === "/dev/sdb1") ? "/mnt/data" : "")
          ].join("\n"),
          err: ""
        };

      case "ifconfig":
      case "ip":
        return {
          out: [
            "eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500",
            "        inet 192.168.10.25  netmask 255.255.255.0  broadcast 192.168.10.255",
            "        ether 00:0c:29:4a:7b:12  txqueuelen 1000  (Ethernet)",
            "lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536",
            "        inet 127.0.0.1  netmask 255.0.0.0"
          ].join("\n"),
          err: ""
        };

      case "ping": {
        const host = pos[0] || "127.0.0.1";
        return {
          out: [
            `PING ${host} (${host}) 56(84) bytes of data.`,
            `64 bytes from ${host}: icmp_seq=1 ttl=64 time=0.42 ms`,
            `64 bytes from ${host}: icmp_seq=2 ttl=64 time=0.39 ms`,
            `--- ${host} ping statistics ---`,
            `2 packets transmitted, 2 received, 0% packet loss`
          ].join("\n"),
          err: ""
        };
      }

      case "service": {
        const [svc, action] = pos;
        if (!svc || !action) return { out: "", err: "用法: service <服务名> <start|stop|restart|status>" };
        if (action === "start" || action === "restart") state.services[svc] = "running";
        else if (action === "stop") state.services[svc] = "stopped";
        return { out: ` * ${svc} is ${state.services[svc] || "running"} (${action})`, err: "" };
      }

      case "su":
        state.user = pos[0] && pos[0] !== "-" ? pos[0] : "root";
        return { out: `[已切换当前用户为 ${state.user}]`, err: "" };

      case "exit":
        if (state.remoteHost) {
          const old = state.remoteHost;
          state.remoteHost = null;
          state.user = "student";
          return { out: `Connection to ${old} closed.`, err: "" };
        }
        if (state.user !== "student") {
          state.user = "student";
          return { out: "logout (已返回 student 用户)", err: "" };
        }
        return { out: "提示：如需重置沙箱环境，请点击上方“重置环境”按钮。", err: "" };

      case "passwd":
        return { out: `Changing password for ${pos[0] || state.user}.\npasswd: password updated successfully (模拟)`, err: "" };

      case "useradd":
      case "userdel":
        return { out: `[模拟执行成功：${cmd} ${args.join(" ")}]`, err: "" };

      case "scp": {
        if (pos.length < 2) return { out: "", err: "用法: scp <本地文件> <用户>@<主机>:<远程目录>" };
        const srcNode = getNode(resolvePath(pos[0]));
        if (!srcNode) return { out: "", err: `scp: ${pos[0]}: 没有那个文件或目录` };
        if (!pos[1].includes("@") || !pos[1].includes(":")) return { out: "", err: "scp: 目标格式应为 用户名@主机IP:路径" };
        recordEvent("scp", `${pos[0]} -> ${pos[1]}`);
        return { out: `${pos[0].split("/").pop()}                                100%  ${(srcNode.content || "").length}B   1.2MB/s   00:00`, err: "" };
      }

      case "ssh": {
        if (!pos.length) return { out: "", err: "用法: ssh 用户名@主机IP" };
        const m = pos[0].match(/^([^@]+)@(.+)$/);
        if (!m) return { out: "", err: "ssh: 格式应为 用户名@主机IP，例如 ssh user1@10.0.0.50" };
        state.user = m[1];
        state.remoteHost = m[2];
        recordEvent("ssh", pos[0]);
        return { out: `Welcome to ${m[2]} (Simulated NCRE Remote Server)\nLast login: Sun Nov 22 21:00:00 2026\n输入 exit 可断开远程连接。`, err: "" };
      }

      case "gcc": {
        let outName = "a.out";
        let hasDebug = false;
        let srcFile = null;
        for (let i = 0; i < pos.length; i++) {
          if (pos[i] === "-o" && pos[i + 1]) outName = pos[++i];
          else if (pos[i] === "-g") hasDebug = true;
          else if (!pos[i].startsWith("-")) srcFile = pos[i];
        }
        if (!srcFile) return { out: "", err: "gcc: fatal error: no input files" };
        const srcNode = getNode(resolvePath(srcFile));
        if (!srcNode) return { out: "", err: `gcc: error: ${srcFile}: 没有那个文件或目录` };
        const outAbs = resolvePath(outName);
        const { parent, name } = getParentAndName(outAbs);
        if (!parent || parent.type !== "dir") return { out: "", err: `gcc: 无法写入 '${outName}'` };
        parent.children[name] = {
          type: "file",
          perm: "755",
          owner: state.user,
          group: "users",
          inode: state.nextInode++,
          links: 1,
          content: `[ELF 可执行程序 | 源文件: ${srcFile} | 调试信息(-g): ${hasDebug ? "有" : "无"}]`,
          elfMeta: { srcFile, hasDebug, srcContent: srcNode.content }
        };
        recordEvent("gcc", `${hasDebug ? "-g " : ""}${srcFile} -o ${outName}`);
        return { out: `[编译成功：已生成可执行文件 ${outName}${hasDebug ? "（含 GDB 调试符号）" : ""}]`, err: "" };
      }

      case "make":
        recordEvent("make", pos.join(" "));
        return { out: "gcc -Wall -g -c main.c -o main.o\ngcc -Wall -g main.o -o app\n[Make 构建完成（模拟）]", err: "" };

      case "gdb": {
        if (!pos.length) return { out: "", err: "用法: gdb <可执行程序名>" };
        const binNode = getNode(resolvePath(pos[0]));
        if (!binNode) return { out: "", err: `gdb: ${pos[0]}: 没有那个文件或目录` };
        state.gdb = {
          program: pos[0],
          hasDebug: Boolean(binNode.elfMeta?.hasDebug),
          srcLines: (binNode.elfMeta?.srcContent || INITIAL_TEST_C).split("\n"),
          breakpoints: []
        };
        recordEvent("gdb", pos[0]);
        return {
          out: [
            `GNU gdb (NCRE Simulator) 14.2`,
            `Reading symbols from ${pos[0]}...${state.gdb.hasDebug ? "done." : "(no debugging symbols found)"}`,
            `提示：支持 break <行号> / list / run / print / whatis / info b / quit`
          ].join("\n"),
          err: ""
        };
      }

      case "vi":
      case "vim": {
        if (!pos.length) return { out: "", err: "用法: vi <文件名>" };
        const abs = resolvePath(pos[0]);
        const node = getNode(abs);
        const content = node && node.type === "file" ? node.content : "";
        openViEditor(abs, pos[0], content);
        return { out: `[已在交互式 vi 编辑器中打开 ${pos[0]}]`, err: "" };
      }

      case "bash":
      case "sh": {
        const script = pos[0];
        if (!script) return { out: "", err: "用法: bash [-n|-x] <脚本名>" };
        const node = getNode(resolvePath(script));
        if (!node) return { out: "", err: `bash: ${script}: 没有那个文件或目录` };
        if (flags.has("n")) {
          const text = node.content;
          const ok = (text.match(/\bif\b/g)?.length || 0) === (text.match(/\bfi\b/g)?.length || 0);
          return ok ? { out: `[bash -n 语法检查通过：${script} 无语法错误]`, err: "" } : { out: "", err: `${script}: 语法错误：if/fi 不匹配` };
        }
        return { out: `[模拟运行 ${script}]\nPlease input a number: 42\nYou are right.`, err: "" };
      }

      case "man": {
        const topic = pos[0] || "";
        const manuals = {
          chmod: "chmod - 修改文件权限\n  数字法：r=4 w=2 x=1，例如 chmod 644 file, chmod 755 script.sh\n  符号法：u(主) g(组) o(其他) a(全部)，例如 chmod a+rw test.c",
          grep: "grep - 文本搜索\n  常用选项：-n 显示行号, -i 忽略大小写, -v 反向匹配, -r 递归目录",
          find: "find - 按条件查找文件\n  常用：find /tmp -name '*.c' -type f",
          ln: "ln - 创建链接\n  硬链接：ln 源文件 链接名（共享同一 inode，不能跨分区/目录）\n  软链接：ln -s 目标路径 链接名（独立 inode，ls -l 首字符为 l）",
          ps: "ps - 查看进程快照\n  常用：ps a（所有用户）, ps aux, ps -ef",
          df: "df - 查看文件系统磁盘与 inode 使用\n  常用：df -h（人类可读容量）, df -i（inode 使用率）",
          gcc: "gcc - GNU C 编译器\n  常用：gcc -g test.c -o mytest（-g 生成调试信息, -L 指定库路径, -l 指定库名）",
          gdb: "gdb - GNU 调试器\n  常用：break 3(设断点), run(运行), next(单步), print x(看值), whatis x(看类型), quit(退出)"
        };
        return { out: manuals[topic] || `man: '${topic || "未指定"}' 简要手册暂未收录，可输入 help 查看常用命令。`, err: "" };
      }

      default:
        return { out: "", err: `bash: ${cmd}: 未找到命令（输入 help 查看支持的命令）` };
    }
  }

  function handleGdbCommand(line) {
    const trimmed = line.trim();
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0];
    if (!cmd) return;
    state.outputLines.push({ kind: "cmd", text: `(gdb) ${trimmed}` });
    if (cmd === "q" || cmd === "quit") {
      state.gdb = null;
      state.outputLines.push({ kind: "out", text: "[已退出 GDB]" });
    } else if (cmd === "b" || cmd === "break") {
      const target = parts[1] || "1";
      const num = state.gdb.breakpoints.length + 1;
      state.gdb.breakpoints.push({ num, target });
      recordEvent("gdb-break", `${cmd} ${target}`);
      state.outputLines.push({ kind: "out", text: `Breakpoint ${num} at 0x401136: file test.c, line ${target}.` });
    } else if (cmd === "info" && (parts[1] === "b" || parts[1] === "breakpoints")) {
      const list = state.gdb.breakpoints.length
        ? state.gdb.breakpoints.map(b => `Num ${b.num}: breakpoint at line ${b.target}`).join("\n")
        : "No breakpoints or watchpoints.";
      state.outputLines.push({ kind: "out", text: list });
    } else if (cmd === "l" || cmd === "list") {
      state.outputLines.push({ kind: "out", text: state.gdb.srcLines.map((l, i) => `${i + 1}\t${l}`).join("\n") });
    } else if (cmd === "r" || cmd === "run") {
      const firstBp = state.gdb.breakpoints[0];
      state.outputLines.push({
        kind: "out",
        text: firstBp
          ? `Starting program: ${state.gdb.program}\nBreakpoint ${firstBp.num}, main () at test.c:${firstBp.target}`
          : `Starting program: ${state.gdb.program}\n[Inferior 1 exited normally]`
      });
    } else if (cmd === "whatis") {
      recordEvent("gdb-whatis", parts[1] || "");
      state.outputLines.push({ kind: "out", text: `type = int` });
    } else if (cmd === "p" || cmd === "print") {
      state.outputLines.push({ kind: "out", text: `$1 = 0` });
    } else if (cmd === "n" || cmd === "next" || cmd === "c" || cmd === "continue") {
      state.outputLines.push({ kind: "out", text: `[继续执行，程序正常结束]` });
    } else {
      state.outputLines.push({ kind: "err", text: `Undefined command: "${cmd}". 试试 break 3 / list / run / whatis / quit` });
    }
    notifyChange();
  }

  function runCommandLine(rawLine) {
    const trimmed = rawLine.trim();
    if (!trimmed) return;
    if (state.gdb) {
      handleGdbCommand(trimmed);
      return;
    }
    state.history.push(trimmed);
    state.historyIndex = state.history.length;
    state.outputLines.push({ kind: "cmd", text: `${getPrompt()} ${trimmed}` });

    // Support semicolon-separated commands
    const statements = trimmed.split(/\s*;\s*/).filter(Boolean);
    for (const stmt of statements) {
      let mergeErr = false;
      let cleanStmt = stmt;
      if (cleanStmt.includes("2>&1")) {
        mergeErr = true;
        cleanStmt = cleanStmt.replace(/2>&1/g, "").trim();
        recordEvent("redir-2>&1", stmt);
      }

      const tokens = tokenize(cleanStmt);
      // Split by pipes
      const stages = [];
      let cur = [];
      let redirectFile = null;
      let redirectAppend = false;

      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i] === "|") {
          stages.push(cur);
          cur = [];
        } else if (tokens[i] === ">" || tokens[i] === ">>") {
          redirectAppend = tokens[i] === ">>";
          redirectFile = tokens[++i];
        } else {
          cur.push(tokens[i]);
        }
      }
      if (cur.length) stages.push(cur);

      if (stages.length > 1) recordEvent("pipe", stmt);

      let stdinText = "";
      let lastErr = "";
      let cleared = false;
      for (const stage of stages) {
        const res = executeSingle(stage, stdinText);
        if (res.cleared) { cleared = true; break; }
        stdinText = res.out;
        if (res.err) {
          if (mergeErr) stdinText = (stdinText ? stdinText + "\n" : "") + res.err;
          else lastErr = (lastErr ? lastErr + "\n" : "") + res.err;
        }
      }
      if (cleared) continue;

      if (redirectFile) {
        const abs = resolvePath(redirectFile);
        const { parent, name } = getParentAndName(abs);
        if (!parent || parent.type !== "dir") {
          state.outputLines.push({ kind: "err", text: `bash: ${redirectFile}: 没有那个文件或目录` });
        } else {
          const existing = parent.children[name];
          const prev = redirectAppend && existing && existing.type === "file" ? existing.content : "";
          parent.children[name] = {
            type: "file",
            perm: existing?.perm || "644",
            owner: state.user,
            group: "users",
            inode: existing?.inode || state.nextInode++,
            links: existing?.links || 1,
            content: prev + stdinText + (stdinText && !stdinText.endsWith("\n") ? "\n" : "")
          };
          recordEvent("redirect", `${redirectAppend ? ">>" : ">"} ${redirectFile}`);
        }
      } else if (stdinText) {
        state.outputLines.push({ kind: "out", text: stdinText });
      }
      if (lastErr) {
        state.outputLines.push({ kind: "err", text: lastErr });
      }
    }

    if (state.outputLines.length > 300) state.outputLines = state.outputLines.slice(-260);
    notifyChange();
  }

  function getPrompt() {
    if (state.gdb) return "(gdb)";
    const displayCwd = state.cwd === state.env.HOME ? "~" : state.cwd.replace(state.env.HOME + "/", "~/");
    const host = state.remoteHost || state.host;
    const sym = state.user === "root" ? "#" : "$";
    return `${state.user}@${host}:${displayCwd}${sym}`;
  }

  // Mini-VI Editor State & Logic
  function openViEditor(absPath, displayName, content) {
    const lines = content ? content.replace(/\n$/, "").split("\n") : [""];
    state.vi = {
      absPath,
      displayName,
      lines,
      cursorLine: 0,
      mode: "NORMAL", // NORMAL | INSERT | COMMAND
      cmdBuffer: "",
      yankBuffer: [],
      reportZero: false,
      statusMsg: `"${displayName}" ${lines.length}L`
    };
    notifyChange();
  }

  function execViCommand(cmdStr) {
    const vi = state.vi;
    if (!vi) return;
    const cmd = cmdStr.trim().replace(/^:/, "");
    // Substitute: 1,$s/old/new/g or %s/old/new/g or 10,15s/old/new
    const subMatch = cmd.match(/^(\d+,\d+|1,\$|%)?s\/([^/]+)\/([^/]*)\/?(g?)$/);
    if (subMatch) {
      const range = subMatch[1] || ".";
      const oldStr = subMatch[2];
      const newStr = subMatch[3];
      const globalFlag = subMatch[4] === "g";
      let start = vi.cursorLine, end = vi.cursorLine;
      if (range === "1,$" || range === "%") { start = 0; end = vi.lines.length - 1; }
      else if (range.includes(",")) {
        const [a, b] = range.split(",").map(Number);
        start = Math.max(0, a - 1);
        end = Math.min(vi.lines.length - 1, b - 1);
      }
      let changed = 0;
      const re = new RegExp(oldStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), globalFlag ? "g" : "");
      for (let i = start; i <= end; i++) {
        const next = vi.lines[i].replace(re, newStr);
        if (next !== vi.lines[i]) { vi.lines[i] = next; changed++; }
      }
      vi.statusMsg = `${changed} 行已替换 (${cmd})`;
      recordEvent("vi-sub", cmd);
      return;
    }
    if (cmd === "set report=0") {
      vi.reportZero = true;
      vi.statusMsg = "report=0 已设置（每次编辑均显示反馈）";
      recordEvent("vi-report", "set report=0");
      return;
    }
    if (cmd === "w" || cmd === "wq" || cmd === "x") {
      const { parent, name } = getParentAndName(vi.absPath);
      if (parent && parent.type === "dir") {
        const existing = parent.children[name];
        parent.children[name] = {
          type: "file",
          perm: existing?.perm || "644",
          owner: state.user,
          group: "users",
          inode: existing?.inode || state.nextInode++,
          links: existing?.links || 1,
          content: vi.lines.join("\n") + "\n"
        };
      }
      recordEvent("vi-save", `${vi.absPath} (${cmd})`);
      if (cmd === "wq" || cmd === "x") {
        state.outputLines.push({ kind: "out", text: `[vi 已保存并退出 ${vi.displayName}]` });
        state.vi = null;
      } else {
        vi.statusMsg = `"${vi.displayName}" 已写入`;
      }
      return;
    }
    if (cmd === "q" || cmd === "q!") {
      state.outputLines.push({ kind: "out", text: `[vi 已退出 ${vi.displayName}]` });
      state.vi = null;
      return;
    }
    vi.statusMsg = `不支持的 vi 末行命令: :${cmd}（试试 :1,$s/This/That/g 或 :wq 或 :q!）`;
  }

  function viNormalAction(action) {
    const vi = state.vi;
    if (!vi) return;
    if (action === "dd") {
      vi.yankBuffer = vi.lines.splice(vi.cursorLine, 1);
      if (!vi.lines.length) vi.lines.push("");
      vi.cursorLine = Math.min(vi.cursorLine, vi.lines.length - 1);
      vi.statusMsg = "1 line deleted (dd)";
      recordEvent("vi-dd", String(vi.cursorLine + 1));
    } else if (action === "4yy") {
      vi.yankBuffer = vi.lines.slice(vi.cursorLine, vi.cursorLine + 4);
      vi.statusMsg = `${vi.yankBuffer.length} lines yanked (4yy)`;
      recordEvent("vi-4yy", "4yy");
    } else if (action === "p") {
      if (vi.yankBuffer.length) {
        vi.lines.splice(vi.cursorLine + 1, 0, ...vi.yankBuffer);
        vi.statusMsg = `${vi.yankBuffer.length} lines pasted (p)`;
      }
    }
    notifyChange();
  }

  // 8 Guided Exam Labs directly aligned with the 56-day curriculum & 2026 official exam
  const LABS = [
    {
      id: "q51",
      day: "Day 43 · 官方综合题 51",
      title: "综合题 51 全流程（目录/权限/vi/SCP/SSH/GCC/GDB）",
      desc: "完整演练 2026 官方样题第 51 题全部 10 个得分点，在模拟环境中真机跑通每一步。",
      quickCmds: [
        "mkdir /tmp/target",
        "cd /tmp/target",
        "cp /tmp/source/test.c .",
        "chmod a+rw test.c",
        "vi test.c",
        "scp /tmp/target/test.c user1@10.0.0.50:/tmp/",
        "ssh user1@10.0.0.50",
        "gcc -g test.c -o mytest",
        "gdb mytest"
      ],
      steps: [
        { label: "创建目录 /tmp/target", check: () => Boolean(getNode("/tmp/target")?.type === "dir") },
        { label: "复制 /tmp/source/test.c 到 /tmp/target/test.c", check: () => Boolean(getNode("/tmp/target/test.c")?.type === "file") },
        { label: "修改 /tmp/target/test.c 为所有用户可读写 (chmod a+rw 或 666)", check: () => getNode("/tmp/target/test.c")?.perm === "666" },
        { label: "在 vi 中将全文 This 替换为 That 并保存 (:1,$s/This/That/g 与 :wq)", check: () => (getNode("/tmp/target/test.c")?.content || "").includes("That") && !(getNode("/tmp/target/test.c")?.content || "").includes("This") },
        { label: "使用 scp 上传到 user1@10.0.0.50:/tmp/", check: () => state.events.some(e => e.type === "scp" && e.detail.includes("user1@10.0.0.50")) },
        { label: "使用 ssh 登录 user1@10.0.0.50", check: () => state.events.some(e => e.type === "ssh" && e.detail === "user1@10.0.0.50") },
        { label: "带调试信息编译：gcc -g test.c -o mytest", check: () => Boolean(getNode("/tmp/target/mytest")?.elfMeta?.hasDebug) || state.events.some(e => e.type === "gcc" && e.detail.includes("-g") && e.detail.includes("mytest")) },
        { label: "启动 gdb mytest 并在第 3 行设置断点 (break 3)", check: () => state.events.some(e => e.type === "gdb-break" && e.detail.includes("3")) }
      ]
    },
    {
      id: "day04",
      day: "Day 04 · 文件与目录操作",
      title: "目录树创建、复制、移动与安全删除",
      desc: "练习 mkdir -p 花括号展开、touch、cp、mv 重命名和 tree 验证。",
      quickCmds: ["mkdir -p practice/{docs,backup}", "touch practice/docs/a.txt practice/docs/b.txt", "cp practice/docs/a.txt practice/backup/", "mv practice/backup/a.txt practice/backup/a-old.txt", "tree practice"],
      steps: [
        { label: "在主目录创建 practice/docs 和 practice/backup", check: () => Boolean(getNode("/home/student/practice/docs") && getNode("/home/student/practice/backup")) },
        { label: "在 practice/docs 中创建 a.txt 和 b.txt", check: () => Boolean(getNode("/home/student/practice/docs/a.txt") && getNode("/home/student/practice/docs/b.txt")) },
        { label: "把 a.txt 复制到 backup 并重命名为 a-old.txt", check: () => Boolean(getNode("/home/student/practice/backup/a-old.txt")) }
      ]
    },
    {
      id: "day06",
      day: "Day 06 · 管道与重定向",
      title: "通配符匹配、grep 管道统计与 2>&1 重定向",
      desc: "对应官方第 5、6、43 题：验证 chapter[0-9]* 匹配、管道过滤与标准错误合并。",
      quickCmds: ["ls chapter[0-9]*", "grep ERROR logs/app.log | wc -l", "ls /notfound > out.txt 2>&1", "cat out.txt"],
      steps: [
        { label: "使用管道 | 统计 logs/app.log 中 ERROR 行数", check: () => state.events.some(e => e.type === "pipe") },
        { label: "使用 > 将输出重定向到文件（如 out.txt）", check: () => state.events.some(e => e.type === "redirect") },
        { label: "使用 2>&1 将标准错误合并到标准输出", check: () => state.events.some(e => e.type === "redir-2>&1") }
      ]
    },
    {
      id: "day09",
      day: "Day 09 · inode 与软硬链接",
      title: "对比软链接 (ln -s) 与硬链接 (ln) 的 inode",
      desc: "对应官方第 9 题：创建软硬链接并用 ls -li 观察首字符 l 与 inode 编号差异。",
      quickCmds: ["ln chapter1 hard_link", "ln -s chapter1 soft_link", "ls -li chapter1 hard_link soft_link"],
      steps: [
        { label: "为 chapter1 创建硬链接（ln chapter1 hard_link）", check: () => state.events.some(e => e.type === "ln-hard") },
        { label: "为 chapter1 创建软链接（ln -s chapter1 soft_link）", check: () => state.events.some(e => e.type === "ln-s") },
        { label: "用 ls -li 查看 inode 与链接数", check: () => state.history.some(h => h.startsWith("ls") && h.includes("i")) }
      ]
    },
    {
      id: "day10",
      day: "Day 10 · 文件权限与 chmod",
      title: "数字法与符号法权限设置",
      desc: "对应官方第 10 题：熟练转换 644 / 755 / 666 与 rw-r--r--。",
      quickCmds: ["touch perm.txt", "chmod 644 perm.txt", "chmod 755 guess.sh", "ls -l perm.txt guess.sh"],
      steps: [
        { label: "创建文件 perm.txt 并设为 644（所有者读写，同组与其他只读）", check: () => getNode("/home/student/perm.txt")?.perm === "644" },
        { label: "使用符号法给 perm.txt 增加所有用户执行权限（如 chmod a+x perm.txt）", check: () => state.events.some(e => e.type === "chmod" && e.detail.includes("+") && e.detail.includes("perm.txt")) }
      ]
    },
    {
      id: "day15",
      day: "Day 15-17 · 进程、磁盘与挂载",
      title: "系统资源巡检与 fstab 自动挂载",
      desc: "对应官方第 13、14、17、21、47 题：ps、df -i、free、mount -a 与 killall。",
      quickCmds: ["ps aux", "df -i", "free", "mount -a", "killall sleep"],
      steps: [
        { label: "使用 ps 查看进程列表", check: () => state.events.some(e => e.type === "ps") },
        { label: "使用 df -i 查看各分区 inode 使用率", check: () => state.events.some(e => e.type === "df" && e.detail.includes("i")) },
        { label: "使用 free 查看内存与 swap 使用情况", check: () => state.events.some(e => e.type === "free") },
        { label: "使用 mount -a 挂载 /etc/fstab 中的文件系统", check: () => state.events.some(e => e.type === "mount-a") },
        { label: "使用 killall sleep 按名称终止进程", check: () => state.events.some(e => e.type === "killall") }
      ]
    },
    {
      id: "day22",
      day: "Day 22 · vi 编辑器高频考题",
      title: "vi 替换、删除整行、4yy 复制与 report=0",
      desc: "对应官方第 28、29、49 题：在内置交互式 vi 中实战演练。",
      quickCmds: ["vi vi_demo.txt"],
      steps: [
        { label: "打开 vi_demo.txt 并设置 :set report=0", check: () => state.events.some(e => e.type === "vi-report") },
        { label: "执行 4yy 复制 4 行（观察底部 4 lines yanked）", check: () => state.events.some(e => e.type === "vi-4yy") },
        { label: "执行 dd 删除当前行", check: () => state.events.some(e => e.type === "vi-dd") },
        { label: "执行 :wq 保存退出", check: () => state.events.some(e => e.type === "vi-save" && e.detail.includes("vi_demo.txt")) }
      ]
    }
  ];

  function notifyChange() {
    if (typeof onStateChange === "function") onStateChange();
    const drawer = document.querySelector("#terminal-drawer");
    if (drawer && drawer.classList.contains("open")) renderTerminalInto(drawer.querySelector("#drawer-terminal-body"), true);
  }

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]);
  }

  function renderFileTreeHtml(node, name = "/", depth = 0) {
    if (depth > 3) return "";
    if (node.type === "dir") {
      const keys = Object.keys(node.children).sort();
      const childrenHtml = keys.map(k => renderFileTreeHtml(node.children[k], k, depth + 1)).join("");
      return `<div class="ft-dir" style="padding-left:${depth * 12}px"><span class="ft-icon">${window.Icons?.svg("folder", 12) || ""}</span> <strong>${escapeHtml(name)}</strong></div>${childrenHtml}`;
    }
    const icon = node.type === "symlink" ? (window.Icons?.svg("link", 12) || "") : (window.Icons?.svg("file", 12) || "");
    return `<div class="ft-file" style="padding-left:${depth * 12}px"><span class="ft-icon">${icon}</span> ${escapeHtml(name)} <span class="ft-perm">${node.perm}</span></div>`;
  }

  function renderTerminalInto(container, isCompact = false) {
    if (!container) return;
    const lab = LABS.find(l => l.id === activeLabId) || LABS[0];

    const viModal = state.vi ? `
      <div class="vi-overlay">
        <div class="vi-header">
          <strong>VI 编辑器 · ${escapeHtml(state.vi.displayName)}</strong>
          <div class="vi-quick-bar">
            <button class="button button-small button-outline" data-vi-act="dd" title="删除当前行">dd (删行)</button>
            <button class="button button-small button-outline" data-vi-act="4yy" title="复制4行">4yy (复制4行)</button>
            <button class="button button-small button-outline" data-vi-act="p" title="粘贴">p (粘贴)</button>
            <button class="button button-small button-secondary" data-vi-cmd=":1,$s/This/That/g">:1,$s/This/That/g</button>
            <button class="button button-small button-secondary" data-vi-cmd=":set report=0">:set report=0</button>
            <button class="button button-small" data-vi-cmd=":wq">:wq 保存退出</button>
            <button class="button button-small button-outline" data-vi-cmd=":q!">:q! 放弃</button>
          </div>
        </div>
        <div class="vi-lines">
          ${state.vi.lines.map((line, i) => `
            <div class="vi-line ${i === state.vi.cursorLine ? "active" : ""}" data-vi-line="${i}">
              <span class="vi-ln">${i + 1}</span>
              <input type="text" class="vi-line-input" data-vi-edit="${i}" value="${escapeHtml(line)}">
            </div>
          `).join("")}
        </div>
        <div class="vi-footer">
          <span class="vi-status">${escapeHtml(state.vi.statusMsg)}</span>
          <form class="vi-cmd-form" data-vi-form>
            <input type="text" class="vi-cmd-input" placeholder="输入末行命令，如 :1,$s/This/That/g 或 :wq 后按回车">
            <button class="button button-small" type="submit">执行</button>
          </form>
        </div>
      </div>` : "";

    container.innerHTML = `
      <div class="term-shell ${isCompact ? "compact" : ""}">
        <div class="term-bar">
          <div class="term-dots"><span></span><span></span><span></span></div>
          <span class="term-title">${escapeHtml(getPrompt())}</span>
          <div class="term-bar-actions">
            <button class="term-btn" data-term-cmd="help">命令帮助</button>
            <button class="term-btn" data-term-cmd="clear">清屏</button>
            <button class="term-btn" data-term-reset>重置环境</button>
          </div>
        </div>
        ${viModal}
        <div class="term-output" data-term-output>
          ${state.outputLines.map(item => `<div class="term-line term-${item.kind}">${escapeHtml(item.text)}</div>`).join("")}
        </div>
        <form class="term-input-row" data-term-form>
          <span class="term-prompt">${escapeHtml(getPrompt())}</span>
          <input type="text" class="term-input" data-term-input autocomplete="off" spellcheck="false" placeholder="${state.gdb ? "输入 GDB 命令，如 break 3 / list / run / quit..." : "输入 Linux 命令，按回车执行（支持 ↑↓ 历史与 Tab 补全）"}">
        </form>
        <div class="term-quick-chips">
          <span class="small muted">快捷填充：</span>
          ${lab.quickCmds.map(c => `<button type="button" class="chip-btn" data-term-fill="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}
        </div>
      </div>
    `;

    const outEl = container.querySelector("[data-term-output]");
    if (outEl) outEl.scrollTop = outEl.scrollHeight;
    bindTerminalEvents(container);
  }

  function bindTerminalEvents(container) {
    const form = container.querySelector("[data-term-form]");
    const input = container.querySelector("[data-term-input]");
    if (form && input) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const val = input.value;
        input.value = "";
        runCommandLine(val);
        setTimeout(() => container.querySelector("[data-term-input]")?.focus(), 0);
      });
      input.addEventListener("keydown", e => {
        if (e.key === "ArrowUp") {
          e.preventDefault();
          if (state.historyIndex > 0) {
            state.historyIndex--;
            input.value = state.history[state.historyIndex] || "";
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (state.historyIndex < state.history.length - 1) {
            state.historyIndex++;
            input.value = state.history[state.historyIndex] || "";
          } else {
            state.historyIndex = state.history.length;
            input.value = "";
          }
        } else if (e.key === "Tab") {
          e.preventDefault();
          const parts = input.value.split(/\s+/);
          const last = parts[parts.length - 1] || "";
          if (parts.length <= 1) {
            const cmds = ["pwd", "cd", "ls", "mkdir", "touch", "cp", "mv", "rm", "ln", "chmod", "chown", "cat", "head", "tail", "wc", "grep", "find", "tree", "echo", "ps", "kill", "killall", "df", "free", "mount", "umount", "ifconfig", "ping", "service", "ssh", "scp", "gcc", "gdb", "vi", "bash", "man", "help", "clear"];
            const match = cmds.find(c => c.startsWith(last));
            if (match) input.value = match + " ";
          } else {
            const dirNode = getNode(state.cwd);
            if (dirNode?.children) {
              const match = Object.keys(dirNode.children).find(n => n.startsWith(last));
              if (match) {
                parts[parts.length - 1] = match;
                input.value = parts.join(" ");
              }
            }
          }
        }
      });
    }

    container.querySelectorAll("[data-term-cmd]").forEach(btn => {
      btn.addEventListener("click", () => runCommandLine(btn.dataset.termCmd));
    });
    container.querySelectorAll("[data-term-fill]").forEach(btn => {
      btn.addEventListener("click", () => {
        const inp = container.querySelector("[data-term-input]");
        if (inp) { inp.value = btn.dataset.termFill; inp.focus(); }
      });
    });
    container.querySelector("[data-term-reset]")?.addEventListener("click", () => {
      state = createInitialState();
      notifyChange();
    });

    // VI events
    container.querySelectorAll("[data-vi-line]").forEach(row => {
      row.addEventListener("click", () => {
        if (state.vi) {
          state.vi.cursorLine = Number(row.dataset.viLine);
          container.querySelectorAll("[data-vi-line]").forEach(r => r.classList.toggle("active", r === row));
        }
      });
    });
    container.querySelectorAll("[data-vi-edit]").forEach(inp => {
      inp.addEventListener("input", () => {
        if (state.vi) state.vi.lines[Number(inp.dataset.viEdit)] = inp.value;
      });
    });
    container.querySelectorAll("[data-vi-act]").forEach(btn => {
      btn.addEventListener("click", () => viNormalAction(btn.dataset.viAct));
    });
    container.querySelectorAll("[data-vi-cmd]").forEach(btn => {
      btn.addEventListener("click", () => { execViCommand(btn.dataset.viCmd); notifyChange(); });
    });
    container.querySelector("[data-vi-form]")?.addEventListener("submit", e => {
      e.preventDefault();
      const cmdInp = e.target.querySelector(".vi-cmd-input");
      if (cmdInp && cmdInp.value.trim()) {
        execViCommand(cmdInp.value);
        notifyChange();
      }
    });
  }

  function renderLabPage(targetMain) {
    onStateChange = () => renderLabPage(targetMain);
    const lab = LABS.find(l => l.id === activeLabId) || LABS[0];
    const stepStates = lab.steps.map(s => ({ ...s, done: Boolean(s.check()) }));
    const doneCount = stepStates.filter(s => s.done).length;
    const allDone = doneCount === stepStates.length;

    targetMain.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">INTERACTIVE LINUX SANDBOX</span>
          <h1>Linux 终端实操室</h1>
          <p>无需配置虚拟机，直接在浏览器中动手练习命令、管道、权限、vi、GCC 与 GDB，系统自动验证每一步结果。</p>
        </div>
        <div class="heading-actions">
          <button class="button button-outline" id="lab-reset-btn">重置虚拟环境</button>
        </div>
      </div>

      <div class="lab-selector">
        ${LABS.map(item => {
          const itemDone = item.steps.filter(s => s.check()).length;
          return `<button class="lab-tab ${item.id === lab.id ? "active" : ""}" data-select-lab="${item.id}">
            <small>${escapeHtml(item.day)}</small>
            <strong>${escapeHtml(item.title)}</strong>
            <span class="lab-tab-progress">${itemDone}/${item.steps.length} 步骤</span>
          </button>`;
        }).join("")}
      </div>

      <div class="lab-workspace">
        <div class="lab-left">
          <section class="card lab-checklist-card">
            <div class="section-title">
              <div>
                <span class="eyebrow">${escapeHtml(lab.day)}</span>
                <h2 style="margin:4px 0 0;font-size:18px">${escapeHtml(lab.title)}</h2>
              </div>
              <span class="status-pill ${allDone ? "done" : ""}">${allDone ? "已通关" : `${doneCount}/${stepStates.length}`}</span>
            </div>
            <p class="small muted">${escapeHtml(lab.desc)}</p>
            <div class="progress-track" style="margin:10px 0 14px"><div class="progress-fill" style="width:${(doneCount / stepStates.length) * 100}%"></div></div>
            <ul class="lab-steps">
              ${stepStates.map((s, i) => `
                <li class="${s.done ? "done" : ""}">
                  <span class="step-badge">${s.done ? "✓" : i + 1}</span>
                  <span>${escapeHtml(s.label)}</span>
                </li>
              `).join("")}
            </ul>
          </section>

          <section class="card ft-card">
            <h3 style="margin:0 0 10px;font-size:15px">虚拟文件系统实时视图</h3>
            <div class="ft-tree">
              ${renderFileTreeHtml(getNode("/home/student"), "/home/student", 0)}
              ${renderFileTreeHtml(getNode("/tmp"), "/tmp", 0)}
            </div>
          </section>
        </div>

        <div class="lab-right" id="lab-terminal-mount"></div>
      </div>
    `;

    renderTerminalInto(targetMain.querySelector("#lab-terminal-mount"), false);

    targetMain.querySelectorAll("[data-select-lab]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeLabId = btn.dataset.selectLab;
        renderLabPage(targetMain);
      });
    });
    targetMain.querySelector("#lab-reset-btn")?.addEventListener("click", () => {
      state = createInitialState();
      renderLabPage(targetMain);
    });
  }

  function openDrawer(presetLabId) {
    if (presetLabId && LABS.some(l => l.id === presetLabId)) activeLabId = presetLabId;
    let drawer = document.querySelector("#terminal-drawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "terminal-drawer";
      drawer.className = "terminal-drawer";
      drawer.innerHTML = `
        <div class="drawer-header">
          <strong>快捷 Linux 实操终端（与终端实操室共享文件系统）</strong>
          <button class="button button-small button-outline" id="close-drawer-btn">收起终端</button>
        </div>
        <div id="drawer-terminal-body"></div>
      `;
      document.body.appendChild(drawer);
      drawer.querySelector("#close-drawer-btn").addEventListener("click", () => drawer.classList.remove("open"));
    }
    drawer.classList.add("open");
    renderTerminalInto(drawer.querySelector("#drawer-terminal-body"), true);
    setTimeout(() => drawer.querySelector("[data-term-input]")?.focus(), 50);
  }

  window.LinuxLab = {
    renderLabPage,
    openDrawer,
    clearListener: () => { onStateChange = null; }
  };
})();
