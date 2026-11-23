# 🐧 NCRE 三级 Linux 交互式备考平台（56 天完整计划）

面向 **全国计算机等级考试（NCRE）三级 Linux 应用与开发技术（2026 新大纲）** 的零依赖、开箱即用、可在线交互的开源备考工作台。

支持 **GitHub Pages 免安装在线使用**，也支持 **本地 Python 一键启动**（纯标准库，无需安装任何第三方依赖）。

---

## ✨ 核心功能

- **📅 56 天结构化备考计划**：覆盖 Linux 基础、目录与权限、管道重定向、进程/磁盘/网络、`vi`/`Emacs`、`SSH`/`SCP`、Shell 脚本、`GCC`/`Make`/`GDB` 以及 **2026 新增系统调用与进程通信**（`open/read/write/fork/exec/wait/signal/pipe/errno`）。
- **💻 内置交互式 Linux 终端实操室**：无需配置虚拟机，在浏览器中直接运行常见 Linux 命令、管道 `|`、重定向 `>` / `2>&1`、通配符、**交互式 Mini-VI 编辑器**（支持 `:1,$s/This/That/g`、`dd`、`4yy`、`:set report=0`、`:wq`）与 **Mini-GDB 调试器**，内置 7 套实操通关关卡（含官方综合题 51 全流程）并实时自动验收。
- **🃏 高频考点交互闪卡**：3D 翻转记忆卡，按知识点分类、支持“只看未掌握”与掌握度标记。
- **🧪 权限与 2026 系统调用互动实验室**：
  - 交互式 `chmod` 权限计算器（实时换算数字/符号权限 + 高频出题挑战）；
  - 系统调用代码补全实验室（`open/read/write`、`pipe+fork+wait`、`signal(SIGTERM)` 在线补全与模拟内核轨迹）。
- **📝 题库练习、120 分钟全真模拟与错题本**：内置 52 题完整练习与倒计时模拟考，支持分层提示、自动判分、错题自动收录与进度导入/导出。
- **🌙 深浅色主题 & 本地自动持久化**：在线版进度保存在浏览器 `localStorage`，本地运行版自动同步至 `progress.json`。

---

## 🚀 两种使用方式

### 方式一：在 GitHub Pages 直接在线使用（推荐，零安装）

Fork 本仓库后，在仓库页面进入 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**，推送到 `main` 分支后约 1 分钟即可生成专属在线网址：

```text
https://<你的GitHub用户名>.github.io/<仓库名>/
```

### 方式二：本地运行（支持 `progress.json` 文件同步）

需要 **Python 3.10+**（无需 `pip install` 任何依赖）：

```bash
git clone https://github.com/<你的用户名>/<仓库名>.git
cd <仓库名>
```

- **Windows**：双击 `NCRE三级Linux-56天备考资料/启动备考程序.bat`，或在终端执行：
  ```powershell
  python "NCRE三级Linux-56天备考资料/app.py"
  ```
- **macOS / Linux**：
  ```bash
  chmod +x start.sh
  ./start.sh
  ```

启动后浏览器会自动打开 `http://127.0.0.1:8765`。

---

## 📦 本地构建静态站点

如果你想手动打包静态文件部署到任意静态托管平台（GitHub Pages / Cloudflare Pages / Vercel / Netlify）：

```bash
python build_static.py
```

生成的纯静态站点位于 `dist/` 目录。

---

## 📁 项目结构

```text
.
├── .github/workflows/deploy-pages.yml   # GitHub Pages 自动构建与部署工作流
├── build_static.py                      # 静态站点打包脚本（生成 dist/）
├── start.sh                             # macOS / Linux 一键启动脚本
├── NCRE三级Linux-56天备考资料/
│   ├── app.py                           # 本地 Python Web 服务（零第三方依赖）
│   ├── 启动备考程序.bat                   # Windows 一键启动脚本
│   ├── Day01 ~ Day56/                   # 56 天讲义、练习与参考答案
│   ├── _公共资料/                        # 命令速查、系统调用速查等
│   └── web/                             # 前端核心代码
│       ├── index.html
│       ├── styles.css
│       ├── app.js                       # 主应用逻辑（兼容本地 API 与静态模式）
│       ├── linux-lab.js                 # 交互式 Linux 终端 + Mini-VI + Mini-GDB
│       ├── interactive-tools.js         # 交互闪卡 + chmod 实验室 + 系统调用实验室
│       ├── daily-rules.js               # 每日练习关键词辅助批改规则
│       └── question-bank.json           # 题库数据
├── CONTRIBUTING.md                      # 贡献指南
└── LICENSE                              # MIT 开源协议
```

---

## 🤝 参与贡献

欢迎通过 Issue 或 Pull Request 完善本平台！你可以：
- 补充更多 Linux 模拟终端命令或实操通关关卡
- 扩充 2026 系统调用与 Shell 脚本练习题
- 修正 56 天讲义或参考答案中的笔误

详情请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。

---

## 📄 开源协议与免责声明

- 本项目代码与原创学习笔记采用 [MIT License](./LICENSE) 开源。
- 考试大纲与官方样题的最终解释权归中国教育考试网所有；**在线静态部署版本不包含原版官方 PDF 文件**，如需官方原件请前往 [中国教育考试网](https://ncre.neea.edu.cn/) 下载。
- 终端实操室为浏览器内安全沙箱模拟，不会对本机文件系统造成任何修改；在真实 Linux 环境中练习 `rm -rf`、`mkfs`、`fdisk` 等命令时请务必注意数据安全。
