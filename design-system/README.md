# FIRST ORBIT Design System

移动端优先的组件库，供 `prototype/` 与后续 React 应用共用。

## 文件结构

```
design-system/
├── index.css                 # 入口，按顺序 @import 所有文件
├── tokens.css                # 颜色、字体、间距、圆角、阴影、插图尺寸
├── base.css                  # reset、画布、状态栏、AppBar、Avatar、SectionHead
├── hero.css                  # 首页 Hero / 一句话组局入口
├── illustrations.js          # 5 张 1:1 内联 SVG 插图（演示用）
├── preview.html              # 组件预览页
└── components/
    ├── illustration.css      # .ds-illustration 正方形插图容器
    ├── button.css            # .ds-btn 按钮变体
    ├── cards.css             # 活动卡、标签、头像堆叠、进度
    ├── navigation.css        # 底部导航 / FAB
    ├── chat.css              # 聊天气泡、chips、理解卡片、输入栏
    ├── match.css             # 主推荐卡、匹配环、备选卡、底部操作
    ├── feedback.css          # Toast、空状态
    ├── flow.css              # 时间线、清单、列表、评分、记忆卡、信用卡、安全卡、开关、筛选
    ├── auth.css              # 登录 / 表单 / 画像表单行
    └── motion.css            # 页面转场、动效、音效开关
```

## 使用方式

HTML / 任意框架：

```html
<link rel="stylesheet" href="design-system/index.css" />
```

或在应用样式入口中：

```css
@import "../design-system/index.css";
```

当前 `prototype/styles.css` 已经只保留展示页样式，并通过 `@import` 引入本设计系统；S01–S21 原型页面不需要改 HTML。

## 核心规范

- **配色**：白 `#FFFFFF` / 浅灰 `#F0F0F3` / 浅紫 `#C9C4F2` / 黑 `#111113` / 紫 `#6C5CE7` / 荧光绿 `#C9F25C`。
- **比例**：60% 白/浅灰卡片，20% 浅紫底，10% 黑，6% 紫，4% 荧光绿。
- **8px 网格**：结构尺寸、间距、圆角取 8 的倍数；4px 仅用于描边、图标笔画、光学微调。
- **1:1 插图**：所有插图容器使用 `aspect-ratio: 1 / 1`，尺寸为 48 / 56 / 64 / 72 / 80 / 96 / 120。
- **行高**：16 / 24 / 32 / 40。
- **圆角**：8 / 16 / 24 / 32 / pill。
- **触控目标**：≥ 40 × 40；主按钮 48。

## 组件类名

| 组件 | 类名 |
|---|---|
| 按钮 | `.ds-btn` + `.ds-btn--primary` / `--secondary` / `--ghost` / `--cta` / `--summary` / `--sm` / `--block`；图标按钮 `.icon-btn` |
| Chip | `.chip`、`.chip.active`、`.chip.lavender.active` |
| 头像 | `.avatar`、`.avatar--sm`、`.avatar--md`、`.avatar--lg`、`.avatar--xl`、`.avatars` |
| 标签 | `.tag`、`.badge`、`.count` |
| 进度 | `.mini-progress` |
| 匹配环 | `.match-ring`（通过 `--match: 0–100` 控制进度） |
| 活动卡 | `.activity-card` + `.card--lime` / `.card--lavender` / `.card--white` / `.card--dark` |
| 主推荐卡 | `.primary-card`、`.primary-thumb`、`.reason-chips`、`.primary-foot` |
| 备选卡 | `.alt-card` + `.alt-card--lavender` / `.alt-card--white` / `.alt-card--lime` |
| 聊天气泡 | `.msg`、`.msg.ai`、`.msg.user`、`.bubble`、`.ai-avatar` |
| 理解卡片 | `.summary-card`、`.summary-head`、`.summary-row`、`.ds-btn--summary` |
| 输入栏 | `.composer`、`.composer .input`、`.composer .send` |
| 底部导航 | `.bottom-nav`、`.nav-item`、`.nav-fab` |
| Toast | `.toast`、`.toast.show` |
| 空状态 | `.empty-state` + `.ds-illustration` |
| 流程面板 | `.panel`、`.panel-title`、`.panel-sub`、`.feature-card`、`.feature-tags` |
| 统计卡 | `.stat-grid`、`.stat-grid--3`、`.stat` |
| 时间线 | `.timeline`、`.timeline-item`、`.timeline-time`、`.timeline-body` |
| 清单 | `.check-list`、`.check-item`、`.check-box` |
| 列表 | `.list`、`.list-item`、`.list-icon`、`.list-thumb`、`.list-body`、`.list-title`、`.list-sub`、`.list-chevron`、`.list-time` |
| 通知 / 会话 | `.message-meta`、`.message-time`、`.unread-dot` |
| 设置开关 | `.switch`、`.switch.is-on` |
| 筛选行 | `.filter-row` + `.chip` |
| 评分 | `.rating`、`.rating-btn` |
| 状态 | `.status-chip`、`.status-chip--done`、`.status-chip--pending` |
| 邀请进度 | `.invite-progress`、`.invite-number`、`.invite-meta`、`.candidate-list`、`.candidate-item` |
| 活动群 | `.group-top`、`.group-head`、`.chat-card` |
| 地图 | `.map-card` |
| 记忆卡 | `.memory-card`、`.memory-art`、`.memory-stats`、`.memory-quote`、`.memory-people` |
| 我的 / 信用 | `.profile-head`、`.credit-card`、`.credit-label`、`.credit-value`、`.credit-meta` |
| 安全 | `.safety-hero`、`.safety-actions`、`.safety-tips`、`.safety-tip` |
| 底部操作 | `.bottom-actions` |
| 登录 / 表单 | `.auth-content`、`.auth-brand`、`.field`、`.field-input`、`.field-code`、`.agreement`、`.auth-note` |
| 画像表单行 | `.form-row`、`.form-label`、`.form-value`、`.form-edit` |
| 动效 / 音效 | `.screen--enter`、`.screen--exit`、`.sound-toggle` |
| 正方形插图 | `.ds-illustration`（默认 16px 圆角）、`.ds-illustration--lg`（24px 圆角） |

## 插图注入（演示）

`illustrations.js` 会把 `[data-illustration]` 替换成内联 SVG：

```html
<span class="activity-thumb" data-illustration="jiuxi"></span>
<span class="alt-thumb" data-illustration="sunset"></span>
```

可用 key：`jiuxi` / `sunset` / `tea` / `pagoda` / `map`。React 组件使用 `app/src/components/Illustration.tsx` 中的同源 SVG。

## 预览

直接打开：

```
design-system/preview.html
```

或打开完整原型：

```
prototype/play.html     # 可交互 App（S01–S21）
prototype/flow.html     # S01–S21 全流程总览
prototype/index.html    # 三屏核心界面
```

## React

React 组件位于 `app/src/components/`，使用与 CSS 相同的类名。安装 Node LTS 后：

```bash
cd app
npm install
npm run dev
```

`app/` 目前是组件库 + 组件预览页，不是完整业务应用；后续可在其上搭 S02–S21 页面。
