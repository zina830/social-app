# FIRST ORBIT — Handoff & Resume

| 项目 | 内容 |
|---|---|
| 快照日期 | 2026-12-12 |
| 分支 | `main` |
| 最近功能提交 | `0098b40` — Add S15-S21 support screens and history-aware navigation |
| 工作区 | 干净；`main` 领先 `origin/main` 4 个提交 |
| 远端 | `https://github.com/zina830/social-app` |
| 精确会话 ID | `4a6ca6b4-7053-4194-ac35-f1f092fe9119` |
| 新会话口令 | **「FIRST ORBIT 继续」** |

---

## 1. 产品当前状态

FIRST ORBIT 是 AI 驱动的兴趣社交与小规模线下活动平台。Phase 1 聚焦杭州周末轻徒步演示 MVP：

> 用户用一句话表达周末意图 → AI 理解画像 → 匹配 4–6 人 → 生成活动草案 → 邀请成团 → 活动群 → 行前确认 → 签到 → 反馈 → 记忆卡。

当前是**可运行演示原型 + 平台级文档**，不是生产系统：

- 无真实后端、真实登录、支付、IM、推送、地图定位。
- 匹配/活动使用种子数据。
- 邀请「模拟沈知接受」、签到「我已到达」、分享/拨号/举报为 Toast 演示。
- 路线/场地事实必须来自路线库，AI 不可编造。

---

## 2. 文档状态

| 文档 | 状态 | 说明 |
|---|---|---|
| `docs/PRD.md` | ✅ | 平台级 PRD：画像、匹配、活动、关系、AI Agent、安全、商业化、路线图 |
| `docs/MVP-PHASE1.md` | ✅ | Phase 1 轻徒步详细规格：14 页、数据、业务规则、验收 |
| `docs/DESIGN-SYSTEM.md` | ✅ | 设计规范：8px 网格、1:1 插图、配色比例、组件、无障碍 |
| `docs/INTERACTION-DESIGN.md` | ✅ | 交互设计：导航、全局状态、AI 交互、S01–S21 逐页、返回规则、状态机、埋点 |
| `CLAUDE.md` | ✅ | 项目工作约定与恢复口令 |
| `docs/HANDOFF.md` | ✅ | 本文件 |

---

## 3. 设计系统状态

位置：`design-system/`

- `tokens.css`：当前配色 v0.3
- `base.css`：画布、状态栏、AppBar、Avatar、SectionHead
- `hero.css`：首页 Hero
- `components/`：
  - `button.css`：`.ds-btn` 变体
  - `illustration.css`：`.ds-illustration` 正方形插图
  - `cards.css`：活动卡、标签、头像、进度
  - `chat.css`：聊天气泡、chips、理解卡片、输入栏
  - `match.css`：主推荐卡、匹配环、备选卡
  - `navigation.css`：底部导航 / FAB
  - `feedback.css`：Toast、空状态
  - `flow.css`：面板、统计、时间线、清单、列表、评分、邀请进度、活动群头、地图、记忆卡、信用卡、安全卡、底部操作、设置开关、消息未读、筛选行
  - `auth.css`：登录/表单、画像表单行
- `preview.html`：组件视觉预览
- `README.md`：类名与使用方式

### 当前视觉约束

- **8px 网格**：结构尺寸、间距、圆角取 8 的倍数；4px 仅用于描边/图标笔画/光学微调。
- **插图 1:1 正方形**：48 / 56 / 64 / 72 / 80 / 96 / 120；禁止拉伸。
- **配色比例**：
  - 60% 白/浅灰卡片
  - 20% 浅紫 `#C9C4F2` 页面底
  - 10% 黑 `#111113` 高对比面
  - 6% 紫 `#6C5CE7` 强调
  - 4% 荧光绿 `#C9F25C` 高亮
- 主推荐卡/首页 Hero/信用分卡为紫色；底部导航/主按钮/记忆卡/安全中心为黑色。

---

## 4. 原型状态

位置：`prototype/`

| 页面 | 文件 | 说明 |
|---|---|---|
| S01 登录 | `login.html` | 演示验证码 `1234`，进入首页 |
| S02 首页 | `home.html` | 4 个平行活动；铃铛 → S15，查看全部 → S16，活动卡 → S17 |
| S03 一句话组局 | `intent.html` | 对话 + 理解卡片，开始匹配 → S04 |
| S04 画像确认 | `profile.html` | AI 画像、逐项编辑；保存/跳过 → S05 |
| S05 匹配结果 | `match.html` | 1 主推荐 + 3 备选；查看草案 → S06 |
| S06 活动草案 | `draft.html` | 行程/清单/同行者；确认并邀请 → S07 |
| S07 邀请与成团 | `invite.html` | 3/4 进度；模拟接受 → S08 |
| S08 活动群 | `group.html` | AI 主持 + 清单；行前确认 → S09 |
| S09 行前确认 | `confirm.html` | 天气/联系人/装备；我会准时参加 → S10 |
| S10 签到 | `checkin.html` | 正方形地图；我已到达 → S11 |
| S11 反馈 | `feedback.html` | 3 个轻量问题；提交 → S12 |
| S12 记忆卡 | `memory.html` | 行程回顾 + 下次推荐 |
| S13 我的 | `me.html` | 信用分卡 → S20，设置 → S19，我的画像 → S04，安全中心 → S14 |
| S14 安全中心 | `safety.html` | 110/120、紧急联系人、举报/拉黑 |
| S15 通知 | `notifications.html` | 今天/更早分组、未读圆点；行前提醒/邀请/成团/信用分 |
| S16 活动列表 | `activities.html` | 6 个活动 + 全部/周六/周日/轻松/中等筛选 |
| S17 活动详情 | `activity.html` | 发起人、同行者、路线节点、收藏/进入活动群 |
| S18 消息 | `messages.html` | 活动群、Zina AI、邀请、系统通知 |
| S19 设置 | `settings.html` | 4 个通知开关、隐私安全、信用分、退出登录 |
| S20 信用分 | `credit.html` | 105 分、记录、规则、申诉 |
| S21 活动邀请 | `invitation.html` | 林悦邀请；接受 → S08 |

- 完整流程总览：`prototype/flow.html`（S01–S21）
- 三屏展示：`prototype/index.html`
- 原型共享样式：`prototype/styles.css`（引入设计系统 + 展示页样式）
- 原型交互脚本：`prototype/app.js`（chip、rating、Toast、页面转场、音效、返回、筛选、开关）
- 返回逻辑：仅当来源页属于 `prototype/` 且有历史时 `history.back()`；否则回到链接声明的上级页，避免直接打开二级页时退到空白页。

### 本地预览

```bash
python3 -m http.server 4173 --directory .
# http://127.0.0.1:4173/prototype/play.html
# http://127.0.0.1:4173/prototype/flow.html
# http://127.0.0.1:4173/prototype/login.html
# http://127.0.0.1:4173/prototype/profile.html
# http://127.0.0.1:4173/design-system/preview.html
# http://127.0.0.1:4173/showcase/index.html
```

### 可交互 App 启动器

- `prototype/play.html`：设备框内运行 `login.html`，支持「重新开始」、跳转完整流程与视觉总览。
- `prototype/app.js`：页面转场、chip/rating/勾选状态、Toast、合成音效与音效开关、历史感知返回、设置开关、活动筛选。
- `design-system/components/motion.css`：页面进入/退出、卡片/评分/匹配环动效、音效开关样式。
- 音效在用户首次点击后启用，可在应用内左下角随时关闭；偏好存于 localStorage。

### 项目主页

- `index.html`：案例概览、项目元信息、关键界面、交互/设计系统与原型入口
- `site.css`：项目主页专用布局（复用 `showcase/showcase.css` 与设计系统）
- 可作为作品集/申请用网页，也可作为 GitHub Pages 首页

### 整体视觉展示页

- `showcase/index.html`：Hero、产品概念、流程、设计系统、AI 交互、CTA
- `showcase/showcase.css`：展示页布局
- `showcase/assets/`：S01–S14 关键页面截图
- 展示页使用同一套设计系统与配色比例

---

## 5. React 组件库状态

位置：`app/`

- Vite + React + TypeScript + 设计系统 CSS。
- 组件：Avatar、Button/IconButton、Chip、Tag/CountBadge/Badge、ProgressBar/MatchRing、Illustration、ActivityCard、PrimaryMatchCard/AlternativeMatchCard、ChatBubble/SummaryCard、BottomNav、Toast/EmptyState、SectionHead、Icons。
- 组件预览：`app/src/App.tsx`
- 构建命令：

```bash
cd app
npm install
npm run build
```

- 上次构建通过：`tsc -b && vite build`。
- 本机未全局安装 Node；此前使用 `/tmp/node-v22.12.0-darwin-arm64` 的临时 Node，重启后可能不存在。
- 当前 React 侧只有组件库与组件预览，**尚未把 S01–S21 页面用 React 重写**。

---

## 6. 最近提交

```text
0098b40 Add S15-S21 support screens and history-aware navigation
02f4c4e Add interactive app prototype with motion and audio
a687afa Add overall visual showcase page
52036e1 Add Claude handoff and resume protocol
6b07b4d Add S01 login and S04 profile confirmation screens
```

> 工作区干净；项目主页与 S15–S21 已提交，等待推送。

---

## 7. 建议下一步

1. **推送当前状态**：`main` 领先 `origin/main` 4 个提交（项目主页、`0098b40`、上一快照提交、`02f4c4e`），均未推送；建议使用 SOCKS5 代理推送。
2. **可分享公网链接**：整体视觉页已建（`showcase/index.html`）；下一步配置 GitHub Pages，把 `showcase/`、`prototype/`、`design-system/` 一起发布。
3. **React 页面化**：用现有 React 组件重写 S01–S21，优先 S01/S04/S05/S06。
4. **真实登录/画像**：接入真实验证码、画像保存、权限与隐私。
5. **平台级模块**：Discover、Connections（关系图）、小圈子、多品类活动，目前只在 PRD 中，原型未建。
6. **交互细节**：补 S06 滚动、S07 实时状态、S08 消息重发、S10 位置授权、S11 表单校验的真实现。
7. **测试**：iOS Safari / 微信内置浏览器 / Android Chrome；无障碍与减少动效。

---

## 8. 恢复方式

### 方式 A：精确恢复本对话（保留完整历史）

```bash
claude --resume 4a6ca6b4-7053-4194-ac35-f1f092fe9119
```

或在项目目录：

```bash
claude -c        # 继续最近一次对话
claude --resume  # 交互式选择历史会话
```

### 方式 B：新会话口令

在 `social-app` 目录启动 Claude，输入：

> **FIRST ORBIT 继续**

Claude 会读取 `CLAUDE.md` 与 `docs/HANDOFF.md`，检查 git 状态，总结当前进度，并询问你要继续哪一部分。

> 注意：口令恢复的是**工作上下文**，不是原始聊天逐字记录；要完整历史请用方式 A。

---

## 9. 环境与注意事项

- `git push` 直连 GitHub 不稳定；使用 SOCKS5 代理 `127.0.0.1:7897`。
- 本地 Node 未安装；React 构建需要 Node LTS。
- 不提交 `node_modules`、`dist`、`*.tsbuildinfo`。
- 原型中的 `data-toast` 只是演示；真实拨号/分享/举报需接生产能力。
- 不把演示能力描述为已上线能力。
