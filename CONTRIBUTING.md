# 参与贡献指南（Contributing）

感谢你关注并愿意改进 **NCRE 三级 Linux 交互式备考平台**！

## 本地开发流程

1. Fork 本仓库并克隆到本地：
   ```bash
   git clone https://github.com/<你的用户名>/<仓库名>.git
   cd <仓库名>
   ```
2. 启动本地服务进行调试：
   ```bash
   python "NCRE三级Linux-56天备考资料/app.py"
   ```
3. 提交前请运行静态构建脚本确认无报错：
   ```bash
   python build_static.py
   ```
4. 确认 JS 语法无误（如已安装 Node.js）：
   ```bash
   node --check NCRE三级Linux-56天备考资料/web/app.js
   node --check NCRE三级Linux-56天备考资料/web/linux-lab.js
   node --check NCRE三级Linux-56天备考资料/web/interactive-tools.js
   ```

## 欢迎贡献的方向

- **Linux 终端模拟命令**：在 `web/linux-lab.js` 中补充更多高频命令或选项（如 `sed`、`awk`、`tar`、`crontab` 等）。
- **实操通关关卡**：在 `web/linux-lab.js` 的 `LABS` 数组中添加新的交互任务。
- **闪卡与系统调用实验**：在 `web/interactive-tools.js` 中补充高频考点闪卡或 C 语言系统调用练习。
- **讲义勘误**：直接编辑 `NCRE三级Linux-56天备考资料/DayXX-.../` 下的 Markdown 文件。

## 注意事项

- 请勿提交个人学习进度文件 `progress.json` 或编译产物 `dist/`。
- 请勿在仓库中上传受版权保护的第三方付费教材或未经授权的扫描件。
