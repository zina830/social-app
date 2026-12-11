# FIRST ORBIT — React Components

基于 `design-system/` 的 React 组件库与组件预览应用。

## 前置

当前机器还没有 Node.js。先安装 Node LTS：

- 官网：https://nodejs.org/
- 或 nvm：`nvm install --lts`

## 运行

```bash
cd app
npm install
npm run dev
```

打开终端输出的本地地址，即可看到组件预览。

构建：

```bash
npm run build
```

## 结构

```
app/src/
├── main.tsx                 # 引入 design-system/index.css
├── App.tsx                  # 组件预览页
├── App.css                  # 预览页布局（非组件样式）
└── components/
    ├── Avatar.tsx           # Avatar / AvatarStack
    ├── Button.tsx           # Button / IconButton
    ├── Chip.tsx
    ├── Tag.tsx              # Tag / CountBadge / Badge
    ├── Progress.tsx         # ProgressBar / MatchRing
    ├── Illustration.tsx     # 1:1 正方形插图
    ├── ActivityCard.tsx
    ├── MatchCards.tsx       # PrimaryMatchCard / AlternativeMatchCard
    ├── Chat.tsx             # ChatBubble / SummaryCard
    ├── BottomNav.tsx
    ├── Feedback.tsx         # Toast / EmptyState
    ├── SectionHead.tsx
    ├── Icons.tsx
    └── index.ts
```

## 与 CSS 的关系

组件不写内联视觉样式，统一使用 `design-system/` 的类名：

- 按钮：`ds-btn` + `ds-btn--primary` / `--secondary` / `--ghost` / `--cta` / `--summary` / `--sm` / `--block`
- 卡片：`activity-card`、`primary-card`、`alt-card`
- 布局：`activity-body`、`primary-title-row`、`summary-row` 等

`main.tsx` 中通过：

```ts
import "../../design-system/index.css";
```

引入全部 tokens 与组件样式。

## 规范

- 8px 网格：结构尺寸、间距、圆角取 8 的倍数。
- 插图 1:1：`Illustration` 只接受 48 / 56 / 64 / 72 / 80 / 96 / 120。
- 可访问性：按钮有 `aria-label`；装饰性插图 `aria-hidden`；触控目标 ≥ 40。

## 当前范围

这是组件库 + 预览页，不是完整业务应用。下一步可用这些组件组合 S02–S14 页面。
