# FIRST ORBIT — Figma 21 Screens Plugin

把 S01–S21 的 21 个交互页面生成到当前 Figma 文件中，包含可编辑图层、统一命名和已连线的 Prototype 跳转。

## 安装

1. 打开 **Figma 桌面版**（macOS）。
2. 新建一个空白 Figma 文件，命名例如 `FIRST ORBIT — Product Design`。
3. 顶部菜单：`Plugins → Development → Import plugin from manifest...`
4. 选择本目录下的 `manifest.json`。
5. 运行插件：`Plugins → Development → FIRST ORBIT — 21 Screens`。

## 生成内容

插件会创建 4 个页面：

- `00 · FIRST ORBIT`：项目封面与使用说明
- `01 · S01–S21`：21 个 390 × 844 可编辑画板，排成 3 列 × 7 行
- `02 · Design Tokens`：颜色、字号、间距、插图与常用组件示例
- `03 · Prototype Links`：页面跳转清单

每个画板都是一个独立 Frame，命名格式为 `S01 · 登录`。内容区是纵向滚动 Frame，长页面在演示模式下可以滚动。

## Prototype

- 插件会通过 `setReactionsAsync` 写入主要点击跳转。
- 打开 `01 · S01–S21` 页面，选中 `S01 · 登录`，点击右上角 Present 即可开始。
- 如果 Figma 没有自动使用该起点，可在 Present 菜单中选择 `S01 登录`。
- `03 · Prototype Links` 列出了所有已连线的交互，方便检查。

已连线：

- 登录 → 首页
- 首页铃铛 / 查看全部 / 活动卡 / 底部 Tab
- 组局、画像、匹配、草案、邀请、活动群、行前、签到、反馈、记忆卡
- 通知、活动列表/详情、消息、设置、信用分、邀请确认
- 主要返回按钮

未连线（视觉状态保留，避免伪造真实能力）：

- 筛选 Chip、设置开关、消息发送、拨号、分享、申诉等纯前端状态或 Toast 行为
- 这些可以在 Figma 中通过 Variant / Change to 继续补全

## 字体

插件会按以下顺序寻找可用字体：

1. `PingFang SC`（macOS 推荐，中文）
2. `SF Pro Display`
3. `Inter`
4. 系统中第一个可用字体

macOS 上通常直接使用 `PingFang SC` + `SF Pro Display`。如果你希望完全匹配网页，可在 Figma 中把文本样式改为 `SF Pro Display` / `PingFang SC` 的组合。

## 常见问题

### 只生成了封面 / 一两个页面

早期版本有两个 Figma Auto Layout 枚举值写错：

- `layoutMode` 写成了 `"H"` / `"V"`，Figma 需要 `"HORIZONTAL"` / `"VERTICAL"`
- 对齐写成了 `"END"`，Figma 需要 `"MAX"`

这会让插件在第一屏就中断。当前 `code.js` 已修复。请在 Figma 中执行：

```text
Plugins → Development → Reload plugins
```

然后重新运行。重复运行前删除上一次生成的空页面，避免混淆。

重跑时应该看到提示：

```text
FIRST ORBIT v1.1 · 正在生成 21 个页面…
```

如果仍显示旧提示，说明 Figma 还在用缓存，重启 Figma 后再试。

### 页面生成了，但每屏只显示上半部分

这是 Figma 编辑态的裁剪，不是内容缺失。每个页面是 390 × 844 的设备框，内容区是设置了纵向滚动的 Frame；在编辑态默认只显示可视区域。

处理方式：

- 用 Present 演示：内容区可以纵向滚动
- 编辑全部内容：选中每屏的 `内容` Frame，关闭右侧 `Clip content`，或临时拉高 Frame
- 需要我改成“全部内容展开的全高编辑版”，可以再说

## 注意

- 插件是**本地开发插件**，不会发布到 Figma Community，也不需要账号授权或网络访问。
- 每次运行都会新建页面；重复运行前请删除上一次生成的页面，或重命名保留。
- 生成的是原生可编辑图层，不是截图。按钮、卡片可以自行 `Create component`。
- 插件不读取或上传你的 Figma 文件内容，全部生成在本地 Figma 文件中。
