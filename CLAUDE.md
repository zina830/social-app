# FIRST ORBIT — Project Instructions

## 恢复口令

当用户输入 **「FIRST ORBIT 继续」** 或 **「继续 FIRST ORBIT」** 时：

1. 先阅读 `docs/HANDOFF.md`，再按需阅读 `docs/INTERACTION-DESIGN.md` 的相关章节。
2. 运行 `git status --short` 与 `git log --oneline -5`，确认当前工作树与最近提交。
3. 用 5–8 行总结：当前产品阶段、最近改动、未完成事项。
4. **不要自动修改文件或提交**；先询问用户这次要继续哪一部分。

精确恢复本对话（保留完整历史）请使用：

```bash
claude --resume 4a6ca6b4-7053-4194-ac35-f1f092fe9119
```

或在项目目录下：

```bash
claude -c        # 继续最近的对话
claude --resume  # 选择历史会话
```

## 项目概览

- **FIRST ORBIT**：AI 驱动的兴趣社交与小规模线下活动平台。Phase 1 为杭州周末轻徒步演示 MVP。
- 产品流程：登录 → 首页 → 一句话组局 → 画像确认 → 匹配 → 活动草案 → 邀请成团 → 活动群 → 行前确认 → 签到 → 反馈 → 记忆卡。
- 当前原型覆盖 **S01–S21**，React 组件库在 `app/`，设计系统在 `design-system/`。

## 关键文档

| 文档 | 内容 |
|---|---|
| `docs/PRD.md` | 平台级 PRD：画像、匹配、活动、关系、AI Agent、安全、路线图 |
| `docs/MVP-PHASE1.md` | Phase 1 轻徒步详细规格（14 页、数据、验收） |
| `docs/DESIGN-SYSTEM.md` | 设计规范：8px 网格、1:1 插图、颜色比例、组件 |
| `docs/INTERACTION-DESIGN.md` | 交互设计：导航、状态、AI 交互、逐页规格、埋点 |
| `docs/HANDOFF.md` | 交接快照与恢复说明 |
| `index.html` | 项目主页：案例概览、项目元信息、关键界面与原型入口 |
| `showcase/index.html` | 整体视觉展示页：Hero、概念、流程、设计系统、AI |
| `prototype/play.html` | 可交互 App 启动器：设备框内运行 S01–S21，支持重新开始 |
| `prototype/flow.html` | S01–S21 完整流程总览 |
| `design-system/preview.html` | 组件视觉预览 |

## 设计约束

- **8px 网格**：结构尺寸、间距、圆角取 8 的倍数；4px 仅用于描边/图标笔画/光学微调。
- **插图 1:1 正方形**：尺寸 48 / 56 / 64 / 72 / 80 / 96 / 120；禁止拉伸。
- **配色比例**：60% 白/浅灰卡片，20% 浅紫页面底，10% 黑，6% 紫，4% 荧光绿。
- 主流程页面使用设计系统的类名，不另起一套视觉。

## 环境注意

- 本机**未全局安装 Node.js**。若要构建 React，需要先安装 Node LTS；此前使用过 `/tmp` 的临时 Node，重启后可能不存在。
- git 直连 GitHub 不稳定；推送常用 SOCKS5 代理：

```bash
git -c http.proxy=socks5h://127.0.0.1:7897 \
    -c https.proxy=socks5h://127.0.0.1:7897 \
    push origin main
```

- 本地预览：

```bash
python3 -m http.server 4173 --directory .
# http://127.0.0.1:4173/prototype/flow.html
```

- 不提交 `node_modules`、`dist`、`*.tsbuildinfo`。

## 工作方式

- 用中文沟通；产品文案保持中文。
- 先确认范围再动大文件；不要一次性重写全部文档。
- 提交前检查 `git status`、构建与链接；推送后确认 `main...origin/main`。
- 不把演示能力描述成线上能力；路线/场地事实必须来自路线库。
