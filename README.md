# 🐧 Linux 综合实战学习与 NCRE 三级备考开源平台（v2.0）

集 **零基础「先学后答」闭环微课、真实线上故障排查、Shell 自动化工坊、C 系统调用可视化、Linux 4合1 工具箱、成长仪表盘与 NCRE 三级 56 天考证计划** 于一体的零依赖开源平台。

支持 **GitHub Pages 免安装在线使用**（[在线体验](https://yinyang777.github.io/-Linux-/)），也支持 **本地 Python 一键启动**（纯标准库，无需安装任何第三方依赖）。

---

## ✨ v2.0 核心功能

- **🏠 成长仪表盘 & `Ctrl+K` 全局命令面板**：XP 经验值与 6 级段位体系、GitHub 风格学习活跃热力图、6 维能力雷达图、12 枚成就徽章墙，按 `Ctrl+K` 秒搜任意课程与工具。
- **🌱 零基础「先学后答」闭环课程（8 关通关）**：遵循「图文微课 → 随堂小测 → 终端动手实操 → XP 通关解锁」逻辑闭环，每关配套菜鸟教程、鸟哥、阮一峰 Bash、Explainshell 等权威免费延伸资料。
- **🚒 真实故障排查挑战赛（6 大线上事故）**：模拟磁盘 100% 满载、80 端口被占、SSH 私钥权限过宽、悬空软链接、备份脚本无执行权限与日志应急统计，命令行真排错并自动验收。
- **📜 Shell 自动化脚本工坊**：内置考证与运维高频模板，支持静态语法诊断（`bash -n` 风格）与模拟跟踪运行（`bash -x` 风格）。
- **🧬 Linux C 系统调用可视化实验室**：纯 SVG 交互式演示 `fork/waitpid` 进程分裂与僵尸回收、`pipe(fd[2])` 管道防死锁、`open/read/lseek` 文件描述符表与 `SIGTERM vs SIGKILL`。
- **🛠️ Linux 4 合 1 实用工具箱**：`Crontab` 定时任务生成器、`Systemd` 服务配置生成器、`grep` 正则表达式实时测试器与 `chmod` 权限计算器。
- **📅 NCRE 三级 Linux 56 天考证专栏**：完整 56 天讲义/练习/答案、内置终端实操室（含 Mini-VI / Mini-GDB / 综合题 51 全流程）、52 题官方题库、120 分钟模拟考、高频闪卡与错题本。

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
