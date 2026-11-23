from pathlib import Path
from urllib.request import Request, urlopen
import csv

BASE = Path(__file__).resolve().parent
ROOT = BASE / "NCRE三级Linux-56天备考资料"
PUBLIC = ROOT / "_公共资料"
ROOT.mkdir(exist_ok=True)
PUBLIC.mkdir(exist_ok=True)

OFFICIAL = {
    "2026年考试大纲.pdf": "https://ncre.neea.edu.cn/res/Home/2606/8ba9a568cfa68685d27f930441035bbc.pdf",
    "2026年官方样题及参考答案.pdf": "https://ncre.neea.edu.cn/res/Home/2606/ad2abcb9cc3ffb80a572f3c98e2807aa.pdf",
}
for name, url in OFFICIAL.items():
    target = PUBLIC / name
    if not target.exists() or target.stat().st_size < 1000:
        req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urlopen(req, timeout=45) as response:
            data = response.read()
        if not data.startswith(b"%PDF"):
            raise RuntimeError(f"下载内容不是 PDF：{url}")
        target.write_bytes(data)

entries = []
def add(day, title, goal, resources, notes, practice, answers, acceptance):
    entries.append(dict(day=day, title=title, goal=goal, resources=resources.strip(),
                        notes=notes.strip(), practice=practice.strip(),
                        answers=answers.strip(), acceptance=acceptance.strip()))

add(1, "环境准备与诊断", "搭建可反复练习的 Linux 环境，并记录未学习前的真实起点。", """
- `_公共资料/2026年考试大纲.pdf`
- `_公共资料/2026年官方样题及参考答案.pdf`：仅做选择题 1～10
- Windows 可使用 WSL2＋Ubuntu；已有虚拟机或双系统则直接使用，不必重复安装。
""", """
- 科目为三级 Linux 应用与开发技术，代码 71。
- 练习主目录建议为 `~/ncre-linux`，所有练习文件放在这里。
- 诊断分数只用于比较进步，不作为能力评价。
""", """
1. 写出考试科目代码、考试时长和三种题型的分值。
2. 在 Linux 中创建 `~/ncre-linux/{notes,scripts,c,errors}` 四个目录。
3. 执行 `whoami`、`pwd`、`uname -a`，把输出保存到 `~/ncre-linux/notes/day01.txt`。
4. 不查答案完成官方样题选择题 1～10，记录错题号。
""", """
1. 科目 71；120 分钟；选择题 40 分、填空题 20 分、综合题 40 分。
2. `mkdir -p ~/ncre-linux/{notes,scripts,c,errors}`。
3. 可用 `{ whoami; pwd; uname -a; } > ~/ncre-linux/notes/day01.txt` 保存输出。
4. 对照官方样题末尾答案即可。此时不要背题，后续还会重做。
""", "能够进入 Linux 终端，四个目录创建成功，诊断结果已保存。")

add(2, "操作系统与Linux基础", "理解操作系统管理什么，以及内核、系统调用、Shell 和应用程序的关系。", """
- 官方大纲第一部分。
- 可选：高教社三级 Linux 教程的“计算机体系结构与操作系统基础”部分。
""", """
- 操作系统管理处理机、存储器、设备和文件等资源。
- 内核直接管理硬件；系统调用是用户程序请求内核服务的接口。
- Shell 是命令解释器，不等同于内核；应用程序通常通过库函数或系统调用获得服务。
""", """
1. 列举操作系统的四类主要管理对象。
2. 判断：Shell 就是 Linux 内核。说明理由。
3. 按“硬件—内核—系统调用—Shell/应用程序”画出层次图。
4. 写出 Linux 的三个常见应用环境。
""", """
1. 处理机、存储器、设备、文件。
2. 错。Shell 是用户与系统交互的命令解释程序，内核负责资源和硬件管理。
3. 层次图能表达“上层请求下层服务”即可。
4. 示例：服务器、嵌入式设备、云计算平台、开发工作站，任写三个。
""", "不看资料能解释内核与 Shell 的区别，并独立画出层次图。")

add(3, "终端路径与基本命令", "掌握命令结构、绝对路径、相对路径和目录切换。", """
- 中科大 Linux 基础教程第 1、2 节：http://home.ustc.edu.cn/~pzw2002/appendix/linux.html
- 本机帮助：`man ls`、`man pwd`、`man cd`。
""", """
- 绝对路径从 `/` 开始；相对路径从当前工作目录开始解释。
- `.` 表示当前目录，`..` 表示上一级目录，`~` 表示当前用户主目录。
- 当前目录中的程序通常用 `./程序名` 运行。
""", """
1. 在 `~/ncre-linux` 下创建 `a/b/c`，再一次性显示当前绝对路径。
2. 从 `c` 目录用相对路径返回 `a`，再用一条命令回到家目录。
3. 解释 `cd -`、`cd ..`、`cd ~` 各自作用。
4. 创建 `a/test.txt`，分别用绝对路径和相对路径查看它。
""", """
参考命令：
```bash
mkdir -p ~/ncre-linux/a/b/c
cd ~/ncre-linux/a/b/c
pwd
cd ../..          # 从 c 返回 a
cd ~
touch ~/ncre-linux/a/test.txt
cat ~/ncre-linux/a/test.txt
cat ~/ncre-linux/a/../a/test.txt
```
`cd -` 返回上一个工作目录；`cd ..` 到上级目录；`cd ~` 到当前用户主目录。
""", "随机进入一个目录后，能解释当前路径并正确返回家目录。")

add(4, "文件与目录操作", "独立完成目录树和文件的创建、复制、移动、重命名与安全删除。", """
- 中科大 Linux 基础教程第 3 节。
- 本机帮助：`man cp`、`man mv`、`man rm`、`man find`。
""", """
- `cp -r` 复制目录；`mv` 既可移动也可重命名。
- `mkdir -p` 可同时创建多级目录且不因已存在而报错。
- `rm` 默认不能删除目录；使用 `rm -r` 前必须确认路径，练习时不使用系统目录。
""", """
1. 创建 `practice/{docs,backup}`，并在 docs 中创建 a.txt、b.txt。
2. 把 a.txt 复制到 backup，再把它重命名为 a-old.txt。
3. 把 b.txt 移动到 backup，最后删除整个 practice。
4. 写出 `cp a.txt b.txt` 与 `mv a.txt b.txt` 的区别。
""", """
```bash
mkdir -p ~/ncre-linux/practice/{docs,backup}
cd ~/ncre-linux/practice
touch docs/a.txt docs/b.txt
cp docs/a.txt backup/
mv backup/a.txt backup/a-old.txt
mv docs/b.txt backup/
find . -print
cd ..
rm -r practice
```
复制保留源文件；移动/重命名后原路径通常不再保留该文件。
""", "操作前能用 find 预测结果，操作后能验证，没有误删练习目录外文件。")

add(5, "文本查看与检索", "能查看大文本的指定部分，并完成关键词筛选和统计。", """
- 中科大 Linux 基础教程的 cat、grep、wc 部分。
- Linux Tools Quick Tutorial“文本处理”：https://linuxtools-rst.readthedocs.io/zh_CN/latest/base/
""", """
- `head`/`tail` 查看首尾，`less` 分页浏览，`wc -l` 统计行数。
- `grep 关键词 文件` 输出匹配行；`grep -n` 同时显示行号。
- `cat` 适合短文件或连接输出，大文件优先考虑 less、head、tail。
""", """
1. 用 seq 创建包含 1～100 的 numbers.txt。
2. 只显示前 5 行、最后 5 行，并统计总行数。
3. 创建含 apple、banana、Apple、application 的 fruit.txt，找出含 apple 的行。
4. 分别尝试 `grep apple` 和 `grep -i apple`，解释差异。
""", """
```bash
seq 100 > numbers.txt
head -n 5 numbers.txt
tail -n 5 numbers.txt
wc -l numbers.txt
printf 'apple\nbanana\nApple\napplication\n' > fruit.txt
grep apple fruit.txt
grep -i apple fruit.txt
```
默认区分大小写；`-i` 忽略大小写，因此还会匹配 Apple。
""", "能独立完成查看、筛选、统计，并说明至少三个 grep 常用选项。")

add(6, "重定向管道与通配符", "理解标准输入输出，能把多条命令组合成一个小任务。", """
- Linux Tools Quick Tutorial“文本处理”。
- 官方样题第 5、6 题。
""", """
- `>` 覆盖写入，`>>` 追加；`2>` 重定向标准错误。
- `2>&1` 表示把标准错误转到当前标准输出所指的位置。
- 管道 `|` 把左侧命令的标准输出接到右侧命令的标准输入。
- `*` 匹配任意长度字符串，`?` 匹配一个字符，`[0-9]` 匹配一个数字。
""", """
1. 把 `seq 20` 的输出保存到 nums.txt，再追加 21～30。
2. 统计 fruit.txt 中含 apple 的行数，必须使用管道。
3. 把一条会报错的命令的标准错误保存到 error.txt。
4. 创建 chapter、chapter1、chapter123、oschapter1，验证官方样题第 5 题。
""", """
```bash
seq 20 > nums.txt
seq 21 30 >> nums.txt
grep -i apple fruit.txt | wc -l
ls /not-exists 2> error.txt
touch chapter chapter1 chapter123 oschapter1
ls chapter[0-9]*
```
最后一题得到 chapter1、chapter123，因为通配模式要求 chapter 后先出现一个数字。
""", "能解释输出去向，并完成官方样题第 5、6 题。")

add(7, "第1周复盘与测验", "用任务而不是阅读时长检查第一周是否真正掌握。", """
- Day 02～06 的讲义与练习。
- 官方样题第 1～6 题。
""", """
- 先闭卷操作，再打开答案补漏。
- 错题记录格式：题号、我的答案、正确原因、一条验证命令。
""", """
1. 20 分钟内重做官方样题第 1～6 题。
2. 在空白目录创建三层目录和两个文件，再完成复制、移动、检索、统计。
3. 默写 20 个本周命令，并逐个说出用途。
4. 解释内核与 Shell、覆盖与追加、绝对路径与相对路径的区别。
""", """
本日没有唯一命令答案。建议验收：样题至少答对 5 题；实操不查笔记完成；20 个命令至少说对 18 个。
未达标时只重做错误任务，不必把六天讲义全部重读。
""", "完成 `errors/week1.md`，记录至少一条错误原因和改进动作。")

add(8, "find与grep进阶", "按名称、类型等条件找文件，并组合查找内容。", """
- Linux Tools Quick Tutorial“文件及目录管理”“文本处理”。
- `man find`、`man grep`。
""", """
- `find 起点 -name 模式` 按名称找，`-type f` 限定普通文件，`-type d` 限定目录。
- find 的模式通常要加引号，避免先被 Shell 展开。
- 可先用 find 找文件，再用 grep 查内容。
""", """
1. 在练习目录创建 5 个 .txt、2 个 .sh 和一个子目录。
2. 找出所有 .txt 文件，再只找出普通文件。
3. 给两个文件写入含 error 的文本，用 grep 找出这些行。
4. 解释 `find . -name '*.txt'` 中引号的作用。
""", """
```bash
find . -name '*.txt'
find . -type f -name '*.txt'
grep -n error ./*.txt
```
引号让 find 自己处理 `*.txt`；若省略，Shell 可能先用当前目录匹配结果替换它。
""", "能写出三条不同的 find 命令，并正确解释输出。")

add(9, "inode与软硬链接", "通过实验理解文件名、inode、硬链接和软链接。", """
- Linux Tools Quick Tutorial“文件及目录管理”。
- `man ln`、`man ls`。
""", """
- 硬链接与原文件名指向同一 inode；软链接是包含目标路径的特殊文件。
- `ls -li` 第一列显示 inode；软链接通常以 `l` 开头并显示 `->`。
- 删除原文件名后，有效硬链接仍可访问数据；指向它的软链接会失效。
""", """
1. 创建 original.txt 并写入一行文字。
2. 创建 hard.txt 硬链接和 soft.txt 软链接，比较 inode。
3. 通过 hard.txt 修改内容，观察另外两个文件。
4. 删除 original.txt，再分别读取 hard.txt 和 soft.txt。
""", """
```bash
printf 'first\n' > original.txt
ln original.txt hard.txt
ln -s original.txt soft.txt
ls -li original.txt hard.txt soft.txt
printf 'second\n' >> hard.txt
cat soft.txt
rm original.txt
cat hard.txt       # 仍可读取
cat soft.txt       # 通常提示不存在
```
""", "能不看资料预测删除原文件后的结果，并用实验验证。")

add(10, "文件权限与属主", "读懂 rwx 和数字权限，能设置常见权限。", """
- Linux Tools Quick Tutorial“用户管理工具”“文件及目录管理”。
- 官方样题第 10 题。
""", """
- 三组权限依次对应所有者、所属组、其他用户。
- r=4、w=2、x=1；644 即 rw-r--r--，755 即 rwxr-xr-x。
- 目录的 x 表示可进入/搜索，不能机械地把文件的执行含义套到目录上。
""", """
1. 创建 perm.txt，设置为 644，再用 ls -l 验证。
2. 创建 run.sh，设置为 755，并解释三组权限。
3. 把 rwxr-xr-- 转成数字权限。
4. 完成官方样题第 10 题，并用 chmod 复现场景。
""", """
```bash
touch perm.txt run.sh
chmod 644 perm.txt
chmod 755 run.sh
ls -l perm.txt run.sh
```
rwxr-xr-- = 754。样题第 10 题要求所有者读写、同组和其他只读，即 644。
""", "给出任意常见三位数字权限，能在 10 秒内转换为 rwx 形式。")

add(11, "用户用户组与身份切换", "理解用户、组、主目录以及 su 和 sudo 的区别。", """
- Linux Tools Quick Tutorial“用户管理工具”。
- 官方样题第 3、7、8、45 题。
""", """
- `/etc/passwd` 保存账号基本信息，`/etc/group` 保存组信息。
- `id` 查看 UID、GID 和所属组；`su` 切换身份，`sudo` 以授权身份执行单条命令。
- 创建和删除用户属于管理操作，练习后清理测试账号。
""", """
1. 执行 `id`、`groups`、`whoami`，解释输出。
2. 查看 /etc/passwd 和 /etc/group 中当前用户对应行。
3. 写出创建用户、设置密码、删除用户并删除主目录的命令。
4. 完成官方样题第 3、7、8、45 题。
""", """
常用命令形式：
```bash
sudo useradd -m testuser
sudo passwd testuser
su - testuser
sudo userdel -r testuser
```
具体创建/删除操作需管理员权限；若不便操作，可先掌握命令并查看系统现有账号。样题答案以官方 PDF 为准。
""", "能解释 userdel -r 的 -r，并区分 su 与 sudo。")

add(12, "软件包安装与卸载", "理解源码包、二进制包，并能使用 apt/dpkg 管理Ubuntu软件。", """
- 中科大 Linux 基础教程软件包相关部分。
- `man apt`、`man dpkg`；官方样题第 42 题。
""", """
- apt 处理软件源、依赖和下载；dpkg 主要处理本地 .deb 包。
- 安装前更新软件包索引，不等于升级全部软件。
- 源码包需要构建过程；二进制包按特定系统和架构预先构建。
""", """
1. 写出更新索引、查询软件、安装软件、卸载软件的 apt 命令。
2. 用 `dpkg -l` 查一个已安装软件。
3. 完成官方样题第 42 题。
4. 解释 `sudo apt update` 与 `sudo apt upgrade` 的区别。
""", """
```bash
sudo apt update
apt search sl
sudo apt install sl
dpkg -l sl
sudo apt remove sl
```
update 更新可用软件包索引；upgrade 根据索引升级已安装软件。软件包分为源码包和二进制包。
""", "能独立安装并卸载一个小软件，同时说明每一步改变了什么。")

add(13, "vi基本操作", "掌握 vi 的模式和最小编辑闭环，为后续脚本与 C 编程铺路。", """
- 在终端运行 `vimtutor`，完成入门部分。
- 官方样题综合题第 51 题的 vi 操作可先浏览。
""", """
- 普通模式用于移动和执行编辑命令，插入模式用于输入，末行模式用于保存等操作。
- `i` 插入，Esc 返回普通模式，`dd` 删除行，`u` 撤销，`:wq` 保存退出。
- 不保存退出用 `:q!`，会丢弃修改，使用前要确认。
""", """
1. 用 vi 创建 hello.txt，输入三行文字并保存。
2. 删除第二行后撤销，再把第一行复制到文件末尾。
3. 将文件中的所有 hello 替换为 Linux。
4. 分别演示保存退出和不保存退出。
""", """
参考操作：`i` 输入；Esc；`dd` 删除；`u` 撤销；`yy` 复制当前行；`p` 粘贴。
全局替换：`:1,$s/hello/Linux/g`；保存退出：`:wq`；不保存：`:q!`。
""", "不看笔记能完成打开、修改、撤销、替换、保存退出。")

add(14, "第2周复盘与测验", "综合使用文件、权限、用户、软件包和 vi 知识。", """
- 官方样题第 3、5、7～12、42、45 题。
- Day 08～13 的参考答案仅在操作后使用。
""", """
- 先完成实操，再做选择填空；不要通过背选项代替操作。
- 对错题标记对应知识点：find、链接、权限、用户、软件包或 vi。
""", """
1. 限时完成指定样题。
2. 创建 source.txt、硬链接和软链接，设置权限 640，并解释结果。
3. 用 vi 把 source.txt 中指定单词全部替换，再用 grep 验证。
4. 写出 apt 安装与卸载命令，以及 userdel -r 的含义。
""", """
参考权限命令：`chmod 640 source.txt`，对应 rw-r-----。
替换示例：`:1,$s/old/new/g`；验证：`grep -n new source.txt`。
其余答案见 Day 09～13 和官方样题。
""", "指定样题正确率达到 80%，实操无需逐句查看答案。")

add(15, "进程查看信号与优先级", "能观察、控制和调整练习进程。", """
- Linux Tools Quick Tutorial“进程管理工具”。
- 官方样题第 13～15 题。
""", """
- `ps aux` 和 `ps -ef` 都可查看大量进程信息，但选项风格不同。
- kill 默认发送 SIGTERM，不等于总是强制杀死；SIGKILL 不能被捕获。
- nice 常用于启动时设置优先级，renice 用于已有进程。
""", """
1. 启动 `sleep 300`，用 ps 找到 PID。
2. 用默认 kill 终止它，再启动一个并用 SIGKILL 终止。
3. 分别写出 kill 与 killall 的目标差异。
4. 完成官方样题第 13～15 题。
""", """
```bash
sleep 300 &
ps aux | grep '[s]leep'
kill PID
sleep 300 &
kill -KILL PID
```
kill 通常按 PID 操作；killall 按进程名操作。nice 可在启动时指定优先级。
""", "能独立找到并终止指定练习进程，且不会误杀其他进程。")

add(16, "磁盘内存与inode使用", "读懂磁盘空间、目录大小、内存和 inode 使用信息。", """
- Linux Tools Quick Tutorial“磁盘管理”“性能监控”。
- 官方样题第 17、21 题。
""", """
- `df` 面向文件系统，`du` 面向文件和目录占用。
- `df -i` 查看 inode，`free` 查看内存和 swap。
- `-h` 通常以人类可读单位显示。
""", """
1. 执行 `df -h`、`df -i`、`free -h`，记录关键字段。
2. 查看 `~/ncre-linux` 的总大小和其中各一级目录大小。
3. 解释 df 与 du 的统计对象差异。
4. 完成官方样题第 17、21 题。
""", """
```bash
df -h
df -i
free -h
du -sh ~/ncre-linux
du -h --max-depth=1 ~/ncre-linux
```
样题：df -i 查看 inode；free 可查看 swap 使用情况。
""", "看到空间不足描述时，能选择正确命令区分容量与 inode 问题。")

add(17, "挂载文件系统与fstab", "理解设备、文件系统、挂载点和 /etc/fstab。", """
- Linux Tools Quick Tutorial“磁盘管理”。
- 官方样题第 16、18、47 题。
""", """
- 挂载是把文件系统接入目录树的某个挂载点。
- 卸载命令是 `umount`，不是 unmount。
- `/etc/fstab` 描述静态文件系统挂载信息；`mount -a` 尝试挂载其中定义的项目。
""", """
1. 查看当前挂载信息，找出根文件系统挂载点。
2. 解释 `/dev/sda1`、`/mnt/data` 和文件系统类型在挂载中的角色。
3. 写出卸载和挂载 fstab 全部项目的命令。
4. 完成官方样题第 16、18、47 题。
""", """
```bash
findmnt /
mount | head
umount 挂载点
sudo mount -a
```
本日只查看和回答概念即可，不要在主力系统上随意挂载、卸载真实文件系统。
""", "能解释挂载点，并正确写出 umount 和 mount -a。")

add(18, "设备文件与块设备", "认识 /dev、块设备和字符设备，了解传统磁盘命名。", """
- Linux Tools Quick Tutorial“磁盘管理”“系统管理及IPC资源管理”。
- 官方样题第 19、20 题。
""", """
- Linux 通过设备文件向用户空间提供设备接口。
- 硬盘属于块设备；串口、终端等常作为字符设备示例。
- 样题保留传统 IDE 命名知识，实际现代系统还常见 sdX、nvmeXnY 等名称。
""", """
1. 执行 `lsblk`，列出设备名、类型和挂载点。
2. 用 `ls -l /dev` 观察设备文件首字符。
3. 判断硬盘、虚拟终端分别更可能属于哪类设备。
4. 完成官方样题第 19、20 题。
""", """
`lsblk` 可查看块设备树。块设备首字符通常为 b，字符设备通常为 c。
硬盘是块设备；虚拟终端是字符设备。传统第一块 IDE 磁盘按样题表述为 /dev/hda。
""", "能区分块设备与字符设备，并说明实际命名可能随硬件和系统不同。")

add(19, "网络接口主机名与DNS", "完成基础网络信息查看和连通性测试。", """
- Linux Tools Quick Tutorial“网络工具”。
- 官方样题第 22～25、44、48 题。
""", """
- `hostname` 查看主机名；`ip addr` 查看地址；旧系统常见 ifconfig。
- ping 测试 IP 连通性，但不能证明所有应用服务正常。
- DNS 默认使用 53 端口；ifup/ifdown 在样题中用于接口启停和动态地址相关操作。
""", """
1. 查看主机名和本机网络接口地址。
2. ping 本机回环地址 127.0.0.1 两次。
3. 写出 DNS 端口和测试两台主机底层 IP 连通性的命令。
4. 完成官方样题第 22～25、44、48 题。
""", """
```bash
hostname
ip addr
ping -c 2 127.0.0.1
```
DNS 端口为 53；连通性测试常用 ping。传统以太网接口名可见 eth2，实际发行版也可能采用其他命名。
""", "能独立获取本机网络信息，并解释 ping 成功或失败能说明什么。")

add(20, "系统服务与日志", "掌握服务启停的基本概念和常见日志位置。", """
- Linux Tools Quick Tutorial“系统管理及IPC资源管理”。
- 官方样题第 26、27 题。
""", """
- 服务是由系统在后台提供的功能，常见管理接口有 service 或 systemctl。
- 传统日志通常位于 `/var/log`；采用 journald 的系统还可使用 journalctl。
- WSL 与完整服务器环境可能有差异，不在本日折腾复杂服务部署。
""", """
1. 列出 /var/log 中的日志文件，并挑选一个安全地查看末尾。
2. 写出 systemctl 查看服务状态和启动服务的一般形式。
3. 解释为什么修改配置后常需要重载或重启服务。
4. 完成官方样题第 26、27 题。
""", """
```bash
ls /var/log
sudo tail -n 20 /var/log/dpkg.log   # 文件存在时
systemctl status 服务名
sudo systemctl start 服务名
```
传统日志通常保存于 /var/log。样题中的 Apache 命令用于服务管理知识，不需要额外学习 Web 部署。
""", "能找到日志位置并写出服务状态、启动、停止的基本命令。")

add(21, "第3周复盘与测验", "将进程、存储、设备、网络、服务与日志串成故障定位思路。", """
- 官方样题第 13～27、44、47、48 题。
- Day 15～20 的讲义。
""", """
- 排障先观察再修改：进程看 ps，空间看 df/du，网络看地址与 ping，服务看状态和日志。
- 本日不学习新命令。
""", """
1. 限时完成指定样题。
2. 启动 sleep，找到 PID 并终止；随后查看磁盘和内存。
3. 查看一个网络接口和一个日志文件。
4. 写出“服务无法访问”时依次检查的四类信息。
""", """
可参考：本机地址和接口→进程是否存在→服务状态→相关日志；网络连通性和端口也可辅助检查。
实操答案见 Day 15～20。样题目标正确率 80%。
""", "能根据现象选择合适的观察命令，而不是盲目重启或删除文件。")

add(22, "vi搜索替换与综合题", "掌握样题要求的行删除、范围替换和保存操作。", """
- `vimtutor` 后续课程。
- 官方样题第 28、29、49 题及综合题第 51 题。
""", """
- `4yy` 复制四行，`dd` 删除当前行，`p` 粘贴。
- `:10,15s/abc/efg` 在指定行范围替换每行首个匹配。
- `:1,$s/This/That/g` 对全文所有匹配进行替换。
""", """
1. 创建 20 行文本，每行包含行号和 abc。
2. 只替换第 10～15 行每行首个 abc 为 efg。
3. 删除第 4 行，再恢复；最后全文替换 abc。
4. 完成官方样题第 28、29、49 题。
""", """
范围替换：`:10,15s/abc/efg`；删除：移动至第 4 行后 `dd`；撤销：`u`。
全文替换：`:1,$s/abc/efg/g`；保存：`:wq`。
""", "能在两分钟内完成指定范围替换、行删除和保存退出。")

add(23, "Emacs基础", "掌握大纲要求的 Emacs 基本移动、保存和模式行知识。", """
- 启动 Emacs 后使用内置教程，通常可按 Ctrl+h 后按 t。
- 官方样题第 30、31 题。
""", """
- Ctrl+v 通常向前翻一屏，Alt+v 向后翻一屏。
- Ctrl+x Ctrl+s 保存，Ctrl+x Ctrl+c 退出。
- 模式行会显示缓冲区状态；本日只掌握基础，不学习复杂插件配置。
""", """
1. 用 Emacs 创建并保存一个三行文件。
2. 练习向前/向后翻屏和光标移动。
3. 退出后重新打开文件，验证保存结果。
4. 完成官方样题第 30、31 题。
""", """
基本命令：Ctrl+x Ctrl+s 保存；Ctrl+x Ctrl+c 退出；Ctrl+v 向前翻屏；Alt+v 向后翻屏。
样题模式行含义以官方参考答案为准。
""", "能完成打开、编辑、保存、退出，并答对两道样题。")

add(24, "SSH安全远程登录", "理解 SSH 的作用并写出常见登录命令。", """
- 本机 `man ssh`。
- 官方样题第 32、33 题和综合题第 51 题第 7 空。
""", """
- SSH 为远程登录和其他网络服务提供加密通信。
- 常见形式：`ssh 用户名@主机`；非默认端口可加 `-p 端口`。
- 首次连接的主机密钥提示需要核实，不应在无意识情况下一律接受。
""", """
1. 写出以 user1 登录 10.0.0.50 的命令。
2. 写出使用 2222 端口登录同一主机的命令。
3. 解释 SSH 与 HTTP、FTP 在用途上的一个区别。
4. 完成官方样题第 32、33 题。
""", """
```bash
ssh user1@10.0.0.50
ssh -p 2222 user1@10.0.0.50
```
SSH 提供安全远程登录和加密会话；HTTP 主要传输 Web 内容，传统 FTP 用于文件传输且不默认加密。
""", "不看资料能写出指定用户、主机和端口的 ssh 命令。")

add(25, "scp与sftp文件传输", "区分远程登录、远程复制和交互式文件传输。", """
- 本机 `man scp`、`man sftp`。
- 官方样题综合题第 51 题第 6、7 空。
""", """
- scp 适合一次性复制；sftp 提供交互式文件传输会话。
- 远程路径常写为 `用户名@主机:/远程路径/`。
- 本地没有服务器时，可先练命令构造和本地 scp 复制，不必强行暴露 SSH 服务。
""", """
1. 写出把 /tmp/target/test.c 上传到 user1@10.0.0.50:/tmp/ 的命令。
2. 写出从该服务器下载 /tmp/test.c 到当前目录的命令。
3. 解释 scp 与 sftp 的使用方式差异。
4. 完成综合题第 51 题第 6、7 空。
""", """
```bash
scp /tmp/target/test.c user1@10.0.0.50:/tmp/
scp user1@10.0.0.50:/tmp/test.c .
sftp user1@10.0.0.50
```
scp 通常一条命令完成；sftp 登录后通过 get、put 等子命令交互。
""", "给定上传或下载方向，能正确安排源路径和目标路径。")

add(26, "Shell变量输入输出", "编写第一个可执行 Shell 脚本，掌握变量、引号和 read。", """
- 本机 `man bash`，以及 `help read`、`help echo`。
- 官方样题第 43、46 题。
""", """
- 赋值写 `name=value`，等号两侧不能随意加空格；读取写 `$name`。
- 双引号保留变量展开，单引号通常按字面处理。
- 脚本首行可写 `#!/bin/bash`；运行前赋予执行权限或用 bash 显式运行。
""", """
1. 编写 info.sh，读取姓名和年龄并输出一句完整介绍。
2. 设置 nu=aaa，再用变量扩展得到 aaabbb。
3. 分别输出双引号和单引号中的 `$nu`，观察区别。
4. 完成官方样题第 43、46 题。
""", """
```bash
#!/bin/bash
read -p 'Name: ' name
read -p 'Age: ' age
echo "$name is $age years old."
```
运行：`bash info.sh` 或 `chmod +x info.sh && ./info.sh`。
追加：`nu=${nu}bbb`；双引号会展开变量，单引号不会。
""", "脚本可重复运行，输入含空格时变量引用仍正确。")

add(27, "Shell条件与循环", "掌握 if/elif/else、while 和 for，能写简单判断程序。", """
- 本机 `man bash`，以及 `help test`、`help if`、`help while`。
- 官方样题综合题第 52 题。
""", """
- 数值比较常用 `-eq`、`-gt`、`-lt`，不要与字符串比较混淆。
- if 后根据命令退出状态决定分支；fi、done 分别是结构和循环的结束标记。
- read 可从用户输入读取变量，while 适合重复直到满足条件。
""", """
1. 编写 max.sh，读取两个整数并输出较大者。
2. 编写 sum.sh，用 while 计算 1～100 的和。
3. 用 for 遍历三个文件名并逐个输出。
4. 解释 `$n -gt $n1` 的含义。
""", """
核心结构：
```bash
if [ "$a" -gt "$b" ]; then echo "$a"; else echo "$b"; fi
sum=0; i=1
while [ "$i" -le 100 ]; do sum=$((sum+i)); i=$((i+1)); done
echo "$sum"
for f in a.txt b.txt c.txt; do echo "$f"; done
```
`-gt` 表示左侧数值大于右侧。
""", "三个脚本均运行成功，且 if/fi、do/done 配对正确。")

add(28, "猜数字脚本完整实战", "独立完成官方样题同类综合脚本，而非只填空。", """
- 官方样题综合题第 52 题。
- Day 26、27 的变量、条件与循环讲义。
""", """
- Bash 的 `$RANDOM` 可产生随机整数，`$((RANDOM % 100))` 得到 0～99。
- 猜中时 break；过大或过小给出提示并继续。
- 先写主流程，再考虑非法输入，不要一开始堆叠功能。
""", """
1. 不看答案写出猜数字脚本，目标数为 0～99。
2. 分别测试猜大、猜小、猜中三条路径。
3. 增加猜测次数统计，猜中时输出次数。
4. 对照官方样题第 52 题完成十个空。
""", """
参考实现：
```bash
#!/bin/bash
target=$((RANDOM % 100))
count=0
while :; do
  read -p 'Please input a number: ' n
  count=$((count+1))
  if [ "$n" -eq "$target" ]; then
    echo "You are right after $count tries."
    break
  elif [ "$n" -gt "$target" ]; then
    echo 'bigger'
  else
    echo 'smaller'
  fi
done
```
""", "不看参考实现重新写一遍，三种分支均测试通过。")

add(29, "Shell函数参数与退出状态", "让脚本具备函数、参数检查和明确退出状态。", """
- 本机 `man bash`；`help return`、`help exit`。
- Day 28 的猜数字脚本。
""", """
- `$1`、`$2` 是位置参数，`$#` 是参数个数，`$@` 表示全部位置参数。
- 命令结束状态可用 `$?` 查看，0 通常表示成功，非 0 表示某种失败。
- 函数用 `return` 返回状态，字符串结果通常通过输出传递。
""", """
1. 编写 args.sh，输出参数个数和前两个参数。
2. 参数不足两个时给出用法提示并以状态 1 退出。
3. 编写 is_even 函数，判断一个整数是否为偶数。
4. 执行 true、false 并分别查看 $?。
""", """
```bash
#!/bin/bash
[ "$#" -ge 2 ] || { echo "Usage: $0 arg1 arg2"; exit 1; }
echo "count=$# first=$1 second=$2"
is_even() { [ $(($1 % 2)) -eq 0 ]; }
is_even 4; echo "$?"
true; echo "$?"   # 0
false; echo "$?"  # 1
```
""", "能解释 $#、$1、$?，并为脚本添加有效参数检查。")

add(30, "Shell语法检查与跟踪调试", "用 bash -n 和 bash -x 定位语法及执行流程问题。", """
- 本机 `man bash`，查找 `-n`、`-x` 选项。
- Day 28、29 已完成的脚本。
""", """
- `bash -n` 检查语法但不执行脚本。
- `bash -x` 显示展开后的命令和执行轨迹。
- 调试时先读第一处真正报错，不要只看最后一行。
""", """
1. 故意删除脚本中的一个 fi，用 bash -n 检查。
2. 恢复后使用 bash -x 运行猜数字脚本，观察分支。
3. 制造一次整数表达式错误并记录报错。
4. 写一份三步调试流程。
""", """
```bash
bash -n script.sh
bash -x script.sh
```
建议流程：先做语法检查→用 -x 看变量展开和分支→定位首个错误并做最小修复后重测。
""", "能根据 -x 输出说出脚本实际进入了哪个分支。")

add(31, "GCC编译与库路径", "掌握 gcc 常用选项并能解释编译产物。", """
- 中科大 Linux 基础教程第 3.17 节。
- 官方样题第 50 题、综合题第 51 题第 8 空。
""", """
- `-o` 指定输出文件，`-g` 加入调试信息，`-Wall` 打开常见警告。
- `-I` 添加头文件搜索目录，`-L` 添加库文件搜索目录，`-l` 指定库名。
- 警告不等于一定无法生成程序，但必须认真阅读。
""", """
1. 创建 hello.c，编译为 myhello 并运行。
2. 重新用 -g -Wall 编译，比较文件大小。
3. 故意制造一个警告，阅读并修复。
4. 完成官方样题第 50 题和综合题第 51 题第 8 空。
""", """
```c
#include <stdio.h>
int main(void) { puts("Hello Linux"); return 0; }
```
```bash
gcc hello.c -o myhello
./myhello
gcc -g -Wall hello.c -o myhello
```
样题库路径选项为 -L；调试编译形式为 `gcc -g test.c -o mytest`。
""", "不看资料能完成 gcc -g 源文件 -o 输出名，并解释 -L。")

add(32, "Make与Makefile", "理解目标、依赖和命令，能构建简单多文件项目。", """
- Linux Tools Quick Tutorial“程序构建”。
- 本机 `info make`；官方样题第 35 题。
""", """
- Makefile 基本规则为“目标: 依赖”，下一行命令必须以 Tab 开头。
- make 根据依赖和更新时间决定需要重新执行哪些命令。
- clean 是常用伪目标，可用 .PHONY 声明。
""", """
1. 创建 main.c、add.c、add.h，组成求两个整数和的程序。
2. 编写 Makefile，使 `make` 生成 app，`make clean` 删除生成物。
3. 修改 add.c 后重新 make，观察哪些命令执行。
4. 完成官方样题第 35 题。
""", """
示例 Makefile：
```make
CC=gcc
CFLAGS=-Wall -g
app: main.o add.o
	$(CC) $(CFLAGS) main.o add.o -o app
main.o: main.c add.h
	$(CC) $(CFLAGS) -c main.c
add.o: add.c add.h
	$(CC) $(CFLAGS) -c add.c
.PHONY: clean
clean:
	rm -f app main.o add.o
```
注意命令行开头是 Tab，不要改成普通空格。
""", "make 和 make clean 均成功，且能解释目标与依赖关系。")

add(33, "GDB断点与变量检查", "使用 GDB 完成启动、断点、单步和变量观察。", """
- 中科大 Linux 基础教程第 3.18 节。
- 官方样题第 34 题、综合题第 51 题第 9、10 空。
""", """
- GDB 调试前通常使用 `gcc -g`。
- `break` 设置断点，`run` 启动，`next` 不进入函数，`step` 可进入函数。
- `print` 查看值，`whatis` 查看类型，`bt` 查看调用栈。
""", """
1. 编译一个包含循环求和的 C 程序并启动 GDB。
2. 在第 3 行设置断点，运行后查看变量值。
3. 分别体验 next 和 step。
4. 完成官方样题第 34 题和综合题第 51 题第 9、10 空。
""", """
```bash
gcc -g main.c -o main
gdb main
```
GDB 中：`break 3`、`run`、`print i`、`whatis i`、`next`、`step`、`bt`、`quit`。
样题查看变量类型使用 whatis；启动调试为 gdb mytest；第 3 行断点为 break 3。
""", "能在指定行停住并说出当前变量值和类型。")

add(34, "编辑编译调试闭环", "将 vi、GCC 和 GDB 组合成完整的问题修复流程。", """
- Day 13、22、31、33 的讲义。
- 官方样题综合题第 51 题。
""", """
- 先复现问题，再设断点观察，不要随机修改代码。
- 每次只做一个可解释的修改，随后重新编译和测试。
""", """
1. 编写一个本意输出 1～5、实际存在 off-by-one 错误的程序。
2. 用 GCC 编译并运行，记录错误输出。
3. 用 GDB 观察循环变量，再用 vi 修复。
4. 重新编译运行，并执行综合题第 51 题的相关操作。
""", """
典型错误是把 `i <= 5` 写成 `i < 5`，导致只输出 1～4；也可能是初始值或递增位置错误。
验收重点是能用断点和 print 证明循环边界，而非只看答案猜中。
""", "能提交修复前后代码、GDB 操作记录和正确运行结果。")

add(35, "第5周专项测验", "检验 Shell 和 C 工具链能否在限时条件下使用。", """
- 官方样题第 34、35、50 题和综合题第 52 题。
- Day 28～34 的练习。
""", """
- 先限时后核对；不要在测验中打开自己的参考代码。
- 把错误分为语法、逻辑、工具命令和概念四类。
""", """
1. 15 分钟完成指定选择与填空。
2. 25 分钟从零写出猜数字脚本。
3. 15 分钟完成多文件 make 和 GDB 断点操作。
4. 汇总本周最常见的一类错误。
""", """
参考实现见 Day 28、32、33。建议达标线：指定客观题全对；脚本三种分支正确；make 成功；GDB 能在指定行停止。
""", "所有核心操作均能独立完成，而不是照着答案逐行输入。")

add(36, "open close与errno", "进入系统调用编程，掌握文件打开、关闭和错误报告。", """
- 本机 `man 2 open`、`man 2 close`、`man 3 errno`、`man 3 perror`。
- 官方样题第 36、37 题。
""", """
- open 成功返回文件描述符，失败返回 -1 并设置 errno。
- O_WRONLY 表示只写；使用 O_CREAT 时通常还要提供权限模式。
- perror 可根据当前 errno 输出错误说明；close 用于释放描述符。
""", """
1. 编写 C 程序以只写、不存在则创建的方式打开 fd-demo.txt。
2. 成功时输出 fd，失败时调用 perror。
3. 尝试打开一个不存在文件的只读描述符并观察 ENOENT。
4. 完成官方样题第 36、37 题。
""", """
```c
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>
int main(void) {
    int fd = open("fd-demo.txt", O_WRONLY | O_CREAT, 0644);
    if (fd == -1) { perror("open"); return 1; }
    printf("fd=%d\n", fd);
    if (close(fd) == -1) { perror("close"); return 1; }
    return 0;
}
```
编译：`gcc -Wall -g open_demo.c -o open_demo`。ENOENT 表示无此文件或目录。
""", "程序检查 open 和 close 返回值，并能解释 O_WRONLY、ENOENT。")

add(37, "read write与lseek", "掌握基于文件描述符的读写和返回值检查。", """
- 本机 `man 2 read`、`man 2 write`、`man 2 lseek`。
- 官方样题第 38 题。
""", """
- read 返回实际读到的字节数，0 表示文件末尾，-1 表示错误。
- write 成功返回实际写入字节数，不应假设永远等于请求长度。
- lseek 可改变文件偏移；文本字符串处理还要注意终止符与二进制字节的区别。
""", """
1. 用 open/write 向文件写入一段字节并输出实际写入数。
2. 重新打开文件，用 read 读取并输出实际读取数。
3. 用 lseek 回到文件开头再读一次。
4. 完成官方样题第 38 题。
""", """
核心形式：
```c
ssize_t n = write(fd, buf, len);
if (n == -1) perror("write");
off_t pos = lseek(fd, 0, SEEK_SET);
ssize_t r = read(fd, buf, sizeof buf);
```
write 成功返回实际写入字节数。完整程序应同时检查 open、lseek、read、close。
""", "能解释 read 的三种典型返回情况，并检查每次系统调用结果。")

add(38, "fork与wait", "理解 fork 返回值和父子进程执行路径。", """
- 本机 `man 2 fork`、`man 2 wait`、`man 2 getpid`。
- Linux fork 手册示例：https://man7.org/linux/man-pages/man2/fork.2.html
""", """
- fork 失败返回 -1；子进程中返回 0；父进程中返回子进程 PID。
- 父子进程从 fork 后继续执行，输出顺序通常不能简单假定。
- wait/waitpid 用于等待并回收子进程，避免产生僵尸进程。
""", """
1. 编写程序输出父子进程各自 PID 和 PPID。
2. 使用 if/else 明确区分 fork 的三种返回情况。
3. 让父进程等待子进程结束。
4. 连续运行三次，观察输出顺序是否固定。
""", """
```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int main(void) {
    pid_t pid = fork();
    if (pid == -1) { perror("fork"); return 1; }
    if (pid == 0) {
        printf("child pid=%ld ppid=%ld\n", (long)getpid(), (long)getppid());
        return 0;
    }
    printf("parent pid=%ld child=%ld\n", (long)getpid(), (long)pid);
    if (wait(NULL) == -1) { perror("wait"); return 1; }
    return 0;
}
```
""", "不看资料能解释 fork 在父、子进程中的返回值，并正确 wait。")

add(39, "exec退出与waitpid", "理解 exec 替换进程映像以及父进程回收退出状态。", """
- 本机 `man 3 exec`、`man 3 exit`、`man 2 waitpid`。
- Day 38 的 fork 示例。
""", """
- exec 成功时不会返回原程序调用点，失败才返回并设置 errno。
- 子进程应使用 `_exit` 或 exit 结束，避免继续执行父进程后续逻辑。
- waitpid 可等待指定子进程，并配合状态宏解释退出情况。
""", """
1. 编写 fork+execlp 程序，让子进程执行 `ls /`。
2. execlp 失败后使用 perror 并退出。
3. 父进程使用 waitpid 等待该子进程。
4. 解释为什么 exec 成功后的下一条原程序语句不会执行。
""", """
```c
pid_t pid = fork();
if (pid == -1) { perror("fork"); return 1; }
if (pid == 0) {
    execlp("ls", "ls", "/", (char *)NULL);
    perror("execlp");
    _exit(127);
}
int status;
if (waitpid(pid, &status, 0) == -1) { perror("waitpid"); return 1; }
```
需要包含 unistd.h、sys/wait.h、stdio.h。exec 成功后原进程映像被新程序替换。
""", "能写出一个无多余子进程执行的 fork+exec+waitpid 程序。")

add(40, "信号SIGTERM与处理函数", "掌握信号基本概念，能捕获 SIGTERM 并从终端发送信号。", """
- 本机 `man 7 signal`、`man 2 signal`、`man 2 kill`。
- 官方样题第 39 题。
""", """
- 信号是进程收到的异步通知；SIGTERM 通常请求进程终止并允许清理。
- SIGKILL 不能被捕获、阻塞或忽略，不应与 SIGTERM 混同。
- 信号处理函数应尽量简短，本日示例只设置标志或输出简单信息。
""", """
1. 编写循环运行程序，注册 SIGTERM 处理函数。
2. 启动程序，从另一个终端用 kill -TERM PID 通知它。
3. 比较 SIGTERM 与 SIGKILL。
4. 完成官方样题第 39 题。
""", """
可使用 `signal(SIGTERM, handler)` 注册处理函数；另一个终端执行 `kill -TERM PID`。
SIGTERM 常用于让进程执行清理后终止；SIGKILL 强制终止且不能捕获。
""", "程序能响应 SIGTERM，且能解释为什么不能用 SIGKILL 做正常清理。")

add(41, "pipe父子进程通信", "掌握 pipe 两端和父子进程关闭无用描述符的原则。", """
- 本机 `man 2 pipe`、`man 2 read`、`man 2 write`、`man 2 close`。
- 官方样题第 40 题。
""", """
- `pipefd[0]` 是读端，`pipefd[1]` 是写端。
- 父写子读时，父关闭读端，子关闭写端；通信结束还要关闭使用端。
- 写端全部关闭后，读者读完数据可看到 EOF；描述符管理是常见考点。
""", """
1. 创建 pipe 后再 fork，让父进程向子进程发送一句话。
2. 父子进程分别关闭不使用的端。
3. 子进程打印收到的内容，父进程 wait。
4. 完成官方样题第 40 题。
""", """
核心顺序：`pipe(fd)`→`fork()`→父 `close(fd[0])`、子 `close(fd[1])`→write/read→双方 close→父 wait。
管道通信结束后，需要 close 相应管道文件描述符，因此样题第 40 题选 close。
""", "能画出父子进程描述符开关图，并独立完成一次单向通信。")

add(42, "系统调用综合实战", "把 fork、pipe、read/write、close、wait 组合成一个完整小程序。", """
- Day 36～41 的讲义和本机 man 手册。
- 官方样题第 36～40 题。
""", """
- 先写流程图，再写代码：创建管道、创建子进程、确定数据方向、关闭端点、传输、回收。
- 所有可能失败的系统调用都应检查返回值。
""", """
1. 不看旧代码完成“父写子读”的管道程序。
2. 增加 perror 错误处理，并保证父进程等待子进程。
3. 改造为子写父读，说明 close 操作如何变化。
4. 限时完成官方样题第 36～40 题。
""", """
父写子读：父关 fd[0]、子关 fd[1]；子写父读：父关 fd[1]、子关 fd[0]。
完整答案应包含 pipe/fork 失败处理、read/write、双方 close、父 wait。
""", "两种数据方向均能编译运行，且没有遗漏 wait 或关键 close。")

add(43, "官方综合题51全流程", "在限定时间内完成文件、vi、远程命令、GCC 和 GDB 综合操作。", """
- 官方样题综合题第 51 题。
- Day 04、10、22、24、25、31、33 的讲义。
""", """
- 该题把多个基础操作串成流程，重点不是单一命令，而是路径和先后顺序。
- 无远程服务器时可书写 scp/ssh 命令，其余步骤本地实际完成。
""", """
1. 在 /tmp 下建立 target 并复制一个 test.c。
2. 修改权限，用 vi 全文替换 This，并删除指定行。
3. 写出 scp 和 ssh 命令。
4. 用 gcc -g 编译，再用 GDB 在第 3 行设断点。
""", """
核心命令依次为 mkdir、chmod、vi 的 `:1,$s/This/That/g`、`dd`、`:wq`、scp、ssh、`gcc -g test.c -o mytest`、`gdb mytest`、`break 3`。
具体空格和路径以官方题面与答案为准。
""", "25 分钟内完成所有本地步骤，并正确写出远程命令。")

add(44, "官方选择题1至20限时练", "检验基础概念、命令、用户权限、进程和存储。", """
- 官方样题选择题第 1～20 题。
- 对应 Day 02～18 的错题资料。
""", """
- 建议 25 分钟完成，标记“确定”和“猜测”。
- 对猜测但答对的题也要复盘，避免把运气当成掌握。
""", """
1. 25 分钟闭卷完成第 1～20 题。
2. 每道错题写出一个对应验证命令或概念解释。
3. 重做错题并说明第一次错误原因。
4. 统计概念、命令、审题三类错误各多少。
""", """
答案见官方 PDF。自评建议：20 题至少答对 16 题；所有“猜测”题均需重新学习对应讲义。
""", "形成结构化错题记录，不只写 ABCD。")

add(45, "官方选择题21至40限时练", "检验网络、日志、编辑器、开发工具和系统调用。", """
- 官方样题选择题第 21～40 题。
- Day 19～42 的对应讲义。
""", """
- 系统调用错题必须回到 man 手册核对函数语义。
- 传统命令与现代替代命令可并列记录，但答题先理解样题语境。
""", """
1. 25 分钟闭卷完成第 21～40 题。
2. 对每道系统调用错题写出函数、成功返回值和失败返回值。
3. 对 vi/Emacs 错题实际执行对应操作。
4. 汇总本周仍需复习的三个主题。
""", """
答案见官方 PDF。建议目标为至少 16/20；第 36～40 题若错误超过一道，应重做 Day 36～42 的小程序。
""", "错题都能用实际操作或手册条目解释。")

add(46, "官方填空题41至50限时练", "提高命令和术语的准确书写能力。", """
- 官方样题填空题第 41～50 题。
- 本机 man 和 Day 02～33 的命令卡片。
""", """
- 填空题常因空格、选项、路径和命令拼写失分。
- 每道错题必须在终端验证，不只抄正确答案。
""", """
1. 20 分钟闭卷完成第 41～50 题。
2. 将答案中的每条命令实际运行一次；无环境时说明原因。
3. 特别检查 mount -a、vi 范围替换和 gcc 库路径选项。
4. 把错误整理成十张问答卡片。
""", """
答案见官方 PDF。复习重点包括控制器、源码包、管道符、53、su、变量扩展、mount -a、ifup/ifdown、vi 替换、-L。
""", "十道题都能准确书写，并能解释命令中每个选项。")

add(47, "Shell综合题变体训练", "从猜数字模板迁移到不同需求，避免背题。", """
- 官方样题综合题第 52 题。
- Day 27～30 的脚本资料。
""", """
- 变体只改变一个需求，先保持主流程稳定。
- 每次修改都测试正常、边界和异常输入。
""", """
1. 限制最多猜 7 次，失败时输出答案。
2. 把目标范围改为 1～100。
3. 统计猜测次数，并拒绝空输入或非数字输入。
4. 用 bash -n 和 bash -x 验证最终版本。
""", """
范围 1～100 可写 `target=$((RANDOM % 100 + 1))`。
次数限制可在循环顶部判断 `count -ge 7`；非法输入可用正则或整数测试检查。
参考主流程见 Day 28，本日重点是独立修改而非寻找唯一答案。
""", "三个变体均通过测试，最终脚本没有明显语法错误。")

add(48, "系统调用代码补全训练", "能够根据已有程序补全关键系统调用和错误处理。", """
- Day 36～42 的参考答案。
- 本机 `man 2 open`、`fork`、`pipe`、`wait`。
""", """
- 先看程序目标，再决定需要哪些函数，不要按函数名称机械套模板。
- 补全后必须编译运行，并考虑失败路径。
""", """
1. 重写 open/write 文件程序，暂时遮住答案。
2. 重写 fork/wait，补齐父子分支和错误处理。
3. 重写 pipe 程序，补齐两处关键 close。
4. 为四个程序各写一句“失败时会发生什么”。
""", """
open 失败返回 -1；fork 失败返回 -1；pipe 失败返回 -1；wait 失败返回 -1。
父写子读时父关读端、子关写端；所有示例都应 perror 并采用合理退出路径。
""", "四个小程序均能从空白文件重写，而非只在原代码上改字符。")

add(49, "第一次120分钟全真样题", "按正式考试节奏完成一次完整诊断。", """
- 官方样题全部题目。
- 准备计时器、空白答题纸和错题记录表。
""", """
- 严格 120 分钟，不中途查答案。
- 建议先客观题后综合题，并为综合题保留约 45～55 分钟。
""", """
1. 完整完成官方样题并记录实际用时。
2. 分别统计选择、填空、综合得分。
3. 标记完全不会、会做但做错、时间不足三种情况。
4. 选定下一周最重要的两个补强模块。
""", """
答案见官方 PDF。第一轮目标可设为 70 分以上；更重要的是找出失分结构。
若综合题时间不足，下周应增加命令和代码的独立书写训练。
""", "获得真实分数、用时和明确的两个补漏目标。")

add(50, "模拟复盘与薄弱点排序", "把模拟结果转化为后续六天的具体行动。", """
- Day 49 的答卷。
- 官方大纲和此前的 errors 记录。
""", """
- 按“失分×出现频率×可改进速度”排序，不按兴趣复习。
- 完全不会的写知识缺口，粗心错误写检查动作，时间不足写速度目标。
""", """
1. 列出失分最多的十个知识点。
2. 给每项标注所属大纲模块和失分原因。
3. 选出两个优先模块，并分别安排一个可验证任务。
4. 重写综合题中最差的一道。
""", """
示例格式：`pipe 关闭端点错误｜系统调用｜概念不清｜重画 fd 图并重写两种方向`。
本日答案取决于个人答卷，重点是每项都有验证方式。
""", "形成不超过十项的清单，后续每天能勾掉已验证项目。")

add(51, "命令vi与SSH速度训练", "提高综合题中基础操作的准确度和速度。", """
- Day 04、10、22、24、25、43 的资料。
- 官方综合题第 51 题可更换路径后重练。
""", """
- 先保证路径正确，再提升速度。
- 命令写完后用 ls、grep 等验证结果，形成自检习惯。
""", """
1. 20 分钟内完成建目录、复制、权限修改、范围替换。
2. 写出两种方向的 scp 命令和指定端口 ssh 命令。
3. 用 vi 删除指定行并保存。
4. 对每项结果执行一条验证命令。
""", """
参考命令见 Day 43。本日达标不是背同一组路径，而是更换目录、用户名和文件名后仍能正确调整。
""", "20 分钟内完成且所有结果通过验证。")

add(52, "Shell独立编写速度训练", "在限定时间内完成三个小而完整的脚本。", """
- Day 26～30、47 的讲义。
- 本机 `man bash`。
""", """
- 每个脚本先写输入、处理、输出，再补异常处理。
- 通过 bash -n、正常输入和边界输入进行三层检查。
""", """
1. 15 分钟写参数求和脚本。
2. 20 分钟写文件行数与关键词统计脚本。
3. 25 分钟写限制 7 次的猜数字脚本。
4. 对每个脚本执行语法检查和至少两组测试。
""", """
参数求和可用 for 遍历 `$@` 并累加；文件统计可组合 wc 与 grep；猜数字参考 Day 47。
本日重点为独立实现和测试记录，答案不要求逐字一致。
""", "三个脚本均可执行，且没有依赖复制旧代码。")

add(53, "GCC Make GDB速度训练", "在限定时间内构建并调试一个多文件项目。", """
- Day 31～34 的讲义。
- 本机 `man gcc`、`man gdb`、`info make`。
""", """
- 先让项目可构建，再引入一个可观察的小错误进行调试。
- 练习 GDB 固定流程：break、run、print/whatis、next/step、quit。
""", """
1. 10 分钟创建两个 C 文件和头文件。
2. 10 分钟写 Makefile 并成功 make。
3. 10 分钟用 GDB 在第 3 行断点并查看变量类型。
4. 修复一个循环边界错误后重新测试。
""", """
参考 Makefile 和 GDB 命令见 Day 32、33。达标要求：make、make clean、断点和变量检查全部成功。
""", "30～40 分钟内完成完整闭环，且能解释每个工具的作用。")

add(54, "系统调用独立重写训练", "在限定时间内重写四类核心系统调用程序。", """
- Day 36～42 的讲义。
- 本机 man 手册。
""", """
- 不追求大型项目，只检查核心函数、返回值和资源释放。
- 每写完一个程序立即编译，避免最后集中面对大量错误。
""", """
1. 15 分钟写 open/write/close。
2. 15 分钟写 fork/wait。
3. 15 分钟写 SIGTERM 处理。
4. 25 分钟写 fork+pipe+close+wait。
""", """
参考代码见 Day 36～42。每个程序至少检查一个失败路径；管道程序必须有关闭无用端和父进程等待。
""", "四类程序均能独立编译运行，核心返回值解释正确。")

add(55, "第二次120分钟变体模拟", "检验是否真正掌握，而不是记住官方样题答案。", """
- 官方样题；自行更换路径、文件名、数字范围和代码条件。
- Day 50 的薄弱点清单。
""", """
- 不要只更换表面字符，综合题至少改变一个逻辑要求。
- 仍按 120 分钟执行，完成后比较两次各模块得分和用时。
""", """
1. 将选择题中的命令条件改写后重新判断。
2. 将综合题第 51 题更换路径和输出程序名。
3. 将第 52 题改为 1～100 且最多 7 次。
4. 完成全卷并比较 Day 49 的结果。
""", """
本日没有统一答案。可使用此前各日参考答案验证。
建议目标 80 分以上；若分数提高但综合题仍超时，应继续限时书写而不是增加阅读量。
""", "第二次模拟达到个人目标，并明确考前最后两个风险点。")

add(56, "总复习清单与后续安排", "形成可反复使用的考前资料，并把学习衔接到报名和长期复习。", """
- 官方大纲。
- 个人 errors、脚本、C 程序和两次模拟记录。
- NCRE 报名网站：https://ncre-bm.neea.edu.cn
""", """
- 最终笔记应短而可检索，不再复制整本教程。
- 后续每周安排一次综合模拟、一次 Shell、一次系统调用和一次错题复盘。
- 考试时间以所在省承办机构和考点通知为准，不直接套用上一年日期。
""", """
1. 用官方大纲逐项标记“会做／不稳／不会”。
2. 整理不超过十页的考前笔记和一张命令速查表。
3. 删除练习账号和无用临时文件，保留有代表性的代码。
4. 制定下一周七天任务，并检查学校或省级报名通知。
""", """
本日答案为个人化成果。建议最终保留：命令速查、Shell 模板、GCC/GDB 卡片、系统调用返回值表、错题清单。
若仍有“不会”项，下一周优先处理，不要用反复刷已会题目代替补漏。
""", "大纲每一项都有状态，下一周任务明确，报名检查已落实。")

assert len(entries) == 56, len(entries)

index_lines = ["# NCRE 三级 Linux 56 天资料总目录", "", "每天先读《今日学习》，再闭卷完成《练习》，最后使用《参考答案》核对。", ""]
progress_lines = ["# 56 天学习打卡表", "", "| 天数 | 主题 | 完成日期 | 练习得分/结果 | 是否复习错题 |", "|---|---|---|---|---|"]

for item in entries:
    day = item["day"]
    folder = ROOT / f"Day{day:02d}-{item['title']}"
    folder.mkdir(exist_ok=True)
    guide = f"""# Day {day:02d}｜{item['title']}

## 今日目标

{item['goal']}

## 学习资料

{item['resources']}

## 核心讲义

{item['notes']}

## 建议学习流程

1. **20 分钟**：阅读上述资料与核心讲义。
2. **50 分钟**：打开《练习.md》，尽量不看答案完成。
3. **20 分钟**：用《参考答案.md》核对，把错误写入 `errors` 或本日笔记。
4. 实操题必须留下命令、代码或输出记录，不能只写“已阅读”。

## 今日验收

{item['acceptance']}

---

[练习](练习.md) ｜ [参考答案](参考答案.md) ｜ [返回总目录](../总目录.md)
"""
    practice = f"""# Day {day:02d} 练习｜{item['title']}

> 先独立完成，再打开参考答案。代码和命令应在 Linux 中实际执行。

{item['practice']}

## 完成标准

{item['acceptance']}
"""
    answers = f"""# Day {day:02d} 参考答案｜{item['title']}

> 建议先完成练习。以下内容用于核对思路，不要求所有代码逐字一致。

{item['answers']}

## 错题记录

- 我错在：
- 正确原因：
- 我用于验证的命令或实验：
- 复习日期：
"""
    (folder / "今日学习.md").write_text(guide, encoding="utf-8")
    (folder / "练习.md").write_text(practice, encoding="utf-8")
    (folder / "参考答案.md").write_text(answers, encoding="utf-8")
    index_lines.append(f"- [Day {day:02d}｜{item['title']}]({folder.name}/今日学习.md)")
    progress_lines.append(f"| Day {day:02d} | {item['title']} |  |  |  |")

(ROOT / "总目录.md").write_text("\n".join(index_lines) + "\n", encoding="utf-8")
(ROOT / "打卡表.md").write_text("\n".join(progress_lines) + "\n", encoding="utf-8")

readme = """# NCRE 三级 Linux 应用与开发技术：56 天备考资料

## 资料结构

- `Day01`～`Day56`：每天一个文件夹，包含《今日学习》《练习》《参考答案》。
- `_公共资料/2026年考试大纲.pdf`：复习范围与题型依据。
- `_公共资料/2026年官方样题及参考答案.pdf`：诊断、周测和模拟依据。
- `总目录.md`：按天跳转。
- `打卡表.md`：记录完成情况和错题复习。

## 推荐用法

1. 从 Day 01 开始，不要先背参考答案。
2. 命令和代码必须在 Linux 中实际执行；没有远程服务器时，SSH/SCP 可先练命令构造。
3. 每周第 7 天以复盘为主；Day 49、Day 55 严格计时 120 分钟。
4. 旧教程可补充基础，但 2026 年新增的系统调用与进程通信必须按本资料第 6 周学习。
5. 不额外投入旧大纲中的 Web 服务器搭建；服务启停的基础知识仍应掌握。

## 安全提醒

仅在练习目录操作文件。`rm -rf`、`mkfs`、`fdisk`、挂载/卸载、用户删除等管理命令，不得对真实系统盘或重要数据随意执行。

## 免费延伸资料

- 中科大 Linux 基础教程：http://home.ustc.edu.cn/~pzw2002/appendix/linux.html
- Linux Tools Quick Tutorial：https://linuxtools-rst.readthedocs.io/zh_CN/latest/base/
- Linux man-pages：https://man7.org/linux/man-pages/

官方考试安排和报名时间以中国教育考试网、所在省教育考试院及学校考点通知为准。
"""
(ROOT / "README-先读我.md").write_text(readme, encoding="utf-8")

(PUBLIC / "命令速查.md").write_text("""# 常用命令速查

| 分类 | 命令 |
|---|---|
| 路径文件 | `pwd`、`cd`、`ls`、`mkdir`、`cp`、`mv`、`rm`、`find` |
| 文本 | `cat`、`less`、`head`、`tail`、`grep`、`wc` |
| 权限用户 | `chmod`、`chown`、`id`、`su`、`sudo`、`useradd`、`userdel` |
| 进程 | `ps`、`top`、`jobs`、`kill`、`killall`、`nice` |
| 存储设备 | `df`、`du`、`free`、`mount`、`umount`、`lsblk` |
| 网络 | `hostname`、`ip`、`ifconfig`、`ping` |
| 远程 | `ssh`、`scp`、`sftp` |
| 开发 | `gcc`、`make`、`gdb` |

详细选项以本机 `man 命令名` 为准。
""", encoding="utf-8")

(PUBLIC / "系统调用速查.md").write_text("""# 系统调用与进程通信速查

| 主题 | 必须掌握 | 常见错误 |
|---|---|---|
| open/close | 文件描述符、打开标志、失败返回 -1 | 不检查返回值、忘记 close |
| read/write | 返回实际字节数；read 返回 0 表示 EOF | 把请求长度当成实际长度 |
| errno/perror | 失败后读取错误原因 | 在可能改变 errno 的调用后才 perror |
| fork | 父进程得到子 PID，子进程得到 0 | 忘记失败分支、混淆父子输出 |
| exec | 成功替换进程映像，不返回原调用点 | exec 后仍写原计划执行的语句 |
| wait/waitpid | 等待并回收子进程 | 父进程不等待，忽略退出状态 |
| signal | SIGTERM 可处理并用于清理 | 与不可捕获的 SIGKILL 混淆 |
| pipe | fd[0] 读、fd[1] 写，关闭无用端 | 父子两端开关错误、忘记 wait |

练习原则：每个程序都要编译运行，并至少测试一个失败或边界路径。
""", encoding="utf-8")

print(f"已生成：{ROOT}")
print(f"每日文件夹：{len(entries)}")
print(f"每日 Markdown 文件：{len(entries) * 3}")
for name in OFFICIAL:
    p = PUBLIC / name
    print(f"官方资料：{name}，{p.stat().st_size} 字节")
