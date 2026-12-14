# FIRST ORBIT — AI 架构设计

| 项目 | 内容 |
|---|---|
| 版本 | v0.1 |
| 日期 | 2026-12-13 |
| 阶段 | Phase 1 · 杭州周末轻徒步 |
| Dify | 自部署 Dify 1.20.0 |
| LLM | DeepSeek，默认 `deepseek-chat`；`deepseek-reasoner` 仅作复杂任务后备 |
| 状态 | 架构设计，待阶段三 Workflow 细化 |
| 上游文档 | [`../PRD.md`](../PRD.md)、[`../MVP-PHASE1.md`](../MVP-PHASE1.md)、[`../INTERACTION-DESIGN.md`](../INTERACTION-DESIGN.md) |

---

## 0. 设计结论

本架构采用「**可预测的后端编排 + 受约束的 Dify Workflow**」，不做多个 Agent 自由互相调用。

核心结论：

1. Phase 1 使用 **5 个 Dify 应用**：Social Assistant、Profile Workflow、Matching Workflow、Activity Workflow、Feedback Workflow。
2. `Location Agent` 收进 Activity Workflow；`Social Master Agent` 由后端编排层承担；`Social Companion` 延后到 Phase 2。
3. Dify 负责理解、重排、解释、生成；后端负责状态机、权限、硬条件、持久化和第三方写入。
4. Workflow 之间**不直接互调**。由后端 `Social Master Orchestrator` 按状态机调用 Dify API。
5. 所有路线、地点、天气与活动事实由后端/路线库提供。LLM 只能引用，不能生成。
6. 所有 LLM 输出必须通过 JSON Schema 校验；失败时重试一次，再回退规则/模板。
7. Dify 不是用户、画像、活动、邀请、信用或消息的系统 of record。

---

## 1. 范围与边界

### 1.1 Phase 1 范围

- 城市：杭州
- 活动：周末近郊轻徒步，4–6 人小局
- 用户画像：兴趣、徒步经验/体力、社交能量、可用时间、片区、通勤、人数偏好、边界
- 匹配：硬条件过滤 + 规则打分 + LLM 重排 top 20
- 活动：自建 6 条路线；先草案再邀请；成团后活动群
- 反馈：3 个轻量问题 + 标签 → 记忆卡 + 画像更新建议
- UI：21 屏（S01–S21）
- API：Mock 契约先行，所有接口标记「待实现」

### 1.2 非目标

- 真实 IM、短信、支付、保险、认证领队
- 实时定位与轨迹
- 多城市、多活动品类
- 自主多 Agent 协商
- 由 LLM 决定硬条件、信用、报名或支付
- 外部地图 POI 与实时天气作为 Phase 1 前置依赖

### 1.3 Phase 1 已确认的策略默认值

| 规则 | Phase 1 口径 |
|---|---|
| 人数 | 4–6 人，**含局主**；满 4 人锁定；原型里 `3/4 → 5/6` 文案后续统一 |
| 年龄 | 22–35 岁，软门槛 |
| 性别构成 | 不做硬过滤；仅做风险审计 |
| 信用 | 匹配硬条件 ≥ 60；到场 +5、24h 内取消 -10、爽约 -20、天气/平台取消免责 |
| 群体 | `Group` 是一次活动的成团容器，与 Activity 1:1；稳定小圈子另建 `Circle` |
| 画像更新 | Feedback 只生成 `profile_patch_suggestions`，用户确认后才写入 |
| 地点 | Phase 1 只使用 6 条自建路线库；不接外部 POI |
| API | 接口先定，Mock 先行；所有 API 标记「待实现」 |
| UI 范围 | 当前 21 屏；AI 核心链路仍按 Phase 1 |

---

## 2. 整体 AI 架构

```mermaid
flowchart TB
    subgraph Client["体验层"]
        FE["H5 / App<br/>S01–S21"]
    end

    subgraph Backend["后端与编排层"]
        API["业务 API / BFF<br/>鉴权、限流、审计"]
        ORCH["Social Master Orchestrator<br/>状态机、重试、降级"]
        RULES["确定性规则<br/>硬过滤、打分、群体校验"]
        DATA[("业务数据<br/>User / Profile / Activity<br/>Route / Invite / Credit")]
        SAFETY["安全与隐私<br/>脱敏、举报、紧急求助"]
    end

    subgraph Dify["自部署 Dify 1.20.0"]
        SA["Social Assistant<br/>Chatflow"]
        PW["Profile Workflow"]
        MW["Matching Workflow"]
        AW["Activity Workflow<br/>含 Location 步骤"]
        FW["Feedback Workflow"]
        SC["Social Companion<br/>Phase 2"]
    end

    subgraph External["外部适配器"]
        DEEPSEEK["DeepSeek API"]
        MAP["地图 / 天气<br/>Phase 1 可选，C 类"]
        IM["IM / 推送<br/>Phase 1 不接真实通道"]
    end

    FE --> API
    API --> ORCH
    ORCH <--> RULES
    ORCH <--> DATA
    ORCH --> SAFETY
    ORCH -->|Dify API| SA
    ORCH -->|Dify API| PW
    ORCH -->|Dify API| MW
    ORCH -->|Dify API| AW
    ORCH -->|Dify API| FW
    ORCH -.->|Phase 2| SC
    SA --> DEEPSEEK
    PW --> DEEPSEEK
    MW --> DEEPSEEK
    AW --> DEEPSEEK
    FW --> DEEPSEEK
    SC -.-> DEEPSEEK
    AW -->|HTTP Request<br/>只读路线库| API
    ORCH -.->|可选，后端适配| MAP
    ORCH -.->|可选，后端适配| IM
```

### 2.1 分层职责

| 层 | 负责 | 不负责 |
|---|---|---|
| 体验层 | 展示、输入、确认、状态反馈 | 业务规则、LLM 调用、持久化 |
| 后端 API / Orchestrator | 鉴权、状态机、调用 Dify、校验、持久化、降级 | 自由生成文案、推断画像 |
| 确定性规则 | 硬条件、打分、群体校验、信用、状态迁移 | 语义理解和解释 |
| Dify | 意图/画像抽取、重排、理由、方案文案、反馈总结、社交内容 | 系统 of record、活动事实、状态变更 |
| 外部适配器 | 地图、天气、IM、短信 | 作为 Dify 的内部能力被假定存在 |

---

## 3. Agent 与 Dify 应用映射

### 3.1 角色映射

| Agent / 能力 | Phase 1 实现位置 | 是否独立 Dify 应用 | 说明 |
|---|---|---|---|
| Social Master Agent | 后端 Orchestrator | 否 | 确定性状态机；不自由调用其他 Agent |
| Profile Agent | `Profile Workflow` | 是 | 画像抽取、合并建议、置信度 |
| Matching Agent | `Matching Workflow` | 是 | top 20 候选重排、理由、群体建议 |
| Activity Agent | `Activity Workflow` | 是 | 活动方案文案与流程 |
| Location Agent | `Activity Workflow` 内部步骤 | 否 | 路线库检索/集合点选择，不做外部 POI |
| Social Agent | `Activity Workflow` 的群启动文案；Phase 2 升级为 `Social Companion` | 否 / Phase 2 是 | Phase 1 只生成开场与破冰，不做持续群聊 |
| Feedback Agent | `Feedback Workflow` | 是 | 记忆卡、画像更新建议、下次推荐上下文 |
| Social Assistant | `Social Assistant Chatflow` | 是 | 用户对话入口、意图抽取、追问 |

### 3.2 5 个 Phase 1 应用

1. **Social Assistant Chatflow**：对话入口、意图抽取、追问、理解卡片前的信息收集。
2. **Profile Workflow**：把对话/编辑内容转成标准画像补丁，输出 `profile_patch`。
3. **Matching Workflow**：只处理后端已硬过滤的 top 20 候选人，输出排序、理由、群体建议。
4. **Activity Workflow**：在后端给定的路线候选中选择，生成活动草案与群启动文案。
5. **Feedback Workflow**：生成记忆卡、反馈摘要、画像更新建议。

### 3.3 Phase 2 预留

- **Social Companion Workflow**：活动群内的持续 AI 主持、破冰、退出支持。
- Phase 1 不做自由群聊 Agent；活动群的开场、清单、提醒由 Activity Workflow + 模板完成。

---

## 4. Workflow 调用关系

### 4.1 核心原则

- **只有后端调用 Dify**，Dify 不直接调用另一个 Dify Workflow。
- **只有后端写业务数据**；Dify 只返回结构化建议。
- 每个 Workflow 都是无状态服务；上下文由后端组装，并做脱敏。
- Dify 可以通过 HTTP Request **只读**调用后端路线/上下文接口；不直接访问数据库。

### 4.2 触发关系

| 触发事件 | 后端动作 | 调用 Dify | 结果持久化 |
|---|---|---|---|
| 用户发消息 / 进入一句话组局 | 组装 `context`，调用 Chatflow | `Social Assistant` | 后端保存对话与意图草稿 |
| 用户完成画像对话 / 编辑画像 | 发送对话与现有画像 | `Profile Workflow` | 后端合并 `profile_patch`，等待用户确认 |
| 用户确认画像并点击开始匹配 | 后端硬过滤 + 规则打分 | `Matching Workflow` | 后端保存 `match_result` 与候选快照 |
| 用户选择主方案 / 后端选群体 | 传入群体、意图、路线候选 | `Activity Workflow` | 后端创建 Activity draft，等待确认 |
| 活动成团 | 后端状态机 | 无新 Workflow；使用 Activity 产物 + 模板 | 后端生成群消息、行前提醒 |
| 活动结束并提交反馈 | 传入反馈与活动事实 | `Feedback Workflow` | 后端保存 memory card 与画像建议 |
| 活动群持续互动 | Phase 2 | `Social Companion` | 后端保存消息与安全事件 |

### 4.3 调用时序

```mermaid
sequenceDiagram
    participant U as 用户
    participant FE as 前端
    participant BE as 后端 Orchestrator
    participant SA as Social Assistant
    participant PW as Profile Workflow
    participant MW as Matching Workflow
    participant AW as Activity Workflow
    participant DB as 业务数据

    U->>FE: 输入一句话组局
    FE->>BE: 发送消息 + session
    BE->>SA: 对话请求（脱敏 context）
    SA-->>BE: assistant_reply + intent_patch + missing_fields
    BE->>DB: 保存对话与 intent 草稿
    BE-->>FE: 返回回复/追问

    U->>FE: 确认画像
    FE->>BE: 保存画像并开始匹配
    BE->>PW: 对话 + 当前画像
    PW-->>BE: profile_patch + confidence
    BE->>DB: 合并画像，等待用户确认
    BE->>BE: 硬过滤 + 规则打分
    BE->>MW: top20 候选 + intent + rules
    MW-->>BE: ranked_candidates + reasons + group_proposals
    BE->>DB: 保存 match_result
    BE-->>FE: 主推荐 + 备选 + 理由

    U->>FE: 选择方案并确认草案
    FE->>BE: activity draft 请求
    BE->>AW: intent + group + route candidates
    AW->>BE: GET /internal/routes/candidates
    BE-->>AW: route facts + weather context
    AW-->>BE: activity_plan + group_launch_messages
    BE->>DB: 创建 draft Activity
    BE-->>FE: 草案
```

### 4.4 Workflow 之间的数据传递

Workflow 之间不直接传递对象，而是通过后端持久化的标准对象：

```text
Social Assistant
  → intent_draft / conversation_id / missing_fields
Profile Workflow
  → profile_patch / confidence / sensitive_flags
Matching Workflow
  → match_result { ranked_candidates, group_proposals, explanations }
Activity Workflow
  → activity_plan { route_id, time, meeting_point, itinerary, messages }
Feedback Workflow
  → feedback_analysis { memory_card, profile_patch_suggestions, next_context }
```

后端负责为每一步生成 `trace_id`，并把前一步的稳定结果作为下一步输入。

> **UI 映射说明**：S05 的「1 个主推荐 + 3 个备选」是 **Activity Workflow 生成的路线/活动方案**；Matching Workflow 的候选人排序与群体建议主要落在 S07 邀请页。不要在 API/变量层把“备选活动”和“备选候选人”混为同一字段。
>
> **推荐生成顺序**：后端先准备候选用户与路线 → Matching Workflow 产出候选人排序/群体建议 → Activity Workflow 基于群体与路线生成 1 主 + 3 备选活动方案 → 用户在 S05 选择方案 → S06 草案 → S07 展示候选人邀请。这样既保留 S05 的“活动选择感”，也不让 LLM 直接决定最终成团。

---

## 5. LLM 与传统算法分工

| 任务 | 承担方 | 具体实现 |
|---|---|---|
| 意图抽取 | LLM + Schema | DeepSeek + `intent.schema.json` |
| 画像抽取/合并 | LLM + 规则校验 | Profile Workflow；敏感字段拦截 |
| 候选生成 | 后端 | 城市/时间/区域召回 |
| 硬条件过滤 | 后端 | 时间、通勤、体力、信用、拉黑、年龄软门槛 |
| 候选打分 | 后端 | 权重评分，输出 top 20 |
| 重排与解释 | LLM + 规则校验 | Matching Workflow；只能基于候选摘要 |
| 群体组合校验 | 后端 | 人数、重复、拉黑、极端构成、社交能量混合 |
| 路线选择 | 后端 + Location 步骤 | 只从路线库选 `route_id` |
| 活动文案/行程说明 | LLM + 模板 | 事实字段由后端注入，LLM 不改写事实 |
| 行前提醒/群发 | 后端模板 | 不调用 LLM 或只做轻改写 |
| 反馈摘要/记忆卡 | LLM + 事实校验 | Feedback Workflow；不得虚构活动细节 |
| 画像更新 | LLM 建议 + 后端策略 | 不自动覆盖用户显式设置 |
| 信用/状态机/通知 | 后端 | 确定性规则 |

### 5.1 模型策略

- 默认模型：`deepseek-chat`
- 温度：抽取/匹配/反馈 `0–0.2`；文案/破冰 `0.4–0.7`
- 输出：严格 JSON；Dify 节点使用结构化输出或 JSON 解析 + Schema 校验
- `deepseek-reasoner` 不作为主链路默认模型；仅用于离线评估或复杂异常的受控后备
- 模型/API 地址、密钥均由 Dify 模型供应商配置或环境变量提供，不写入 Prompt、代码或文档

---

## 6. Dify 与后端分工

| 能力 | Dify | 后端 |
|---|---|---|
| 对话入口 | Chatflow 多轮对话、意图抽取、追问 | 会话、鉴权、上下文组装、持久化 |
| 用户画像 | 抽取、合并建议、置信度 | 画像存储、版本、用户确认、敏感字段拦截 |
| 候选池 | 不负责 | 查询、过滤、打分、分页、权限 |
| 匹配 | 重排、理由、群体建议 | 硬条件、权重、最终落库、邀请创建 |
| 活动方案 | 文案、行程说明、群启动消息 | 路线库、时间、集合点、状态机、活动创建 |
| 地点 | 不访问外部地图（Phase 1） | 路线库；未来地图/天气适配器 |
| 反馈 | 记忆卡、画像建议 | 反馈存储、隐私、画像应用策略 |
| 群聊/通知 | 生成内容 | IM/推送、消息持久化、审核 |
| 安全 | 内容风险辅助判断 | 举报、拉黑、封禁、人工处置 |
| 信用 | 不负责 | 记分、申诉、权益 |

### 6.1 后端作为唯一写入方

Dify 的任何输出都视为**建议对象**，必须经过后端：

1. Schema 校验
2. 业务规则校验
3. 权限/隐私检查
4. 用户确认（承诺性动作）
5. 持久化与审计

---

## 7. 数据与上下文契约

### 7.1 系统 of record

| 数据 | 系统 of record |
|---|---|
| 用户、手机号、紧急联系人 | 后端数据库 |
| 用户画像与版本 | 后端数据库 |
| 路线、集合点、设施 | 后端路线库 |
| 活动、邀请、成员、候补 | 后端数据库 |
| 信用分与信用事件 | 后端数据库 |
| 对话、消息、反馈、记忆卡 | 后端数据库 |
| Dify Workflow 运行记录 | Dify 日志 + 后端 trace_id 关联 |

### 7.2 传给 Dify 的最小上下文

允许：

- `user_id`（内部假名，不含手机号）
- 画像摘要、兴趣标签、体力/社交能量、时间窗、片区
- 活动事实字段（`route_id`、时间、集合点、人数）
- 候选人摘要（不含手机号、紧急联系人、精确位置）
- 反馈分数、标签、匿名标记

禁止：

- 手机号、紧急联系人、精确住址
- API Key、内部鉴权 token
- 未经授权的敏感属性
- 原始支付/身份材料

### 7.3 通用 ID

- `user_id`
- `session_id`
- `conversation_id`
- `intent_id`
- `match_run_id`
- `group_id`
- `activity_id`
- `route_id`
- `feedback_id`
- `trace_id`

### 7.4 核心对象（阶段三/四细化）

- `Intent`
- `ProfilePatch`
- `CandidateSummary`
- `MatchResult`
- `GroupProposal`
- `ActivityPlan`
- `FeedbackAnalysis`
- `MemoryCard`
- `WorkflowError`

---

## 8. 失败与降级

| 失败 | 处理 | 用户感知 |
|---|---|---|
| Dify 超时 | 后端重试 1 次；仍失败则规则/模板兜底 | 不阻塞，说明“先给你一个基础结果” |
| JSON 解析失败 | 重试 1 次（低温）；仍失败用规则结果 | 不展示未校验内容 |
| 画像信息不足 | 返回 `missing_fields`，最多追问 3 个 | 只问关键字段 |
| 无候选 | 后端进入等待池/放宽建议 | 说明硬条件原因 |
| 路线不可用 | 后端更换路线或取消 | 提供备选 |
| 反馈为空 | 生成事实型记忆卡，不做画像推断 | 允许跳过 |
| 举报/安全风险 | 后端安全流程，必要人工复核 | 紧急情况展示 110/120 |
| Dify 不可用 | 关闭 AI 功能，保留规则流程 | 显示“AI 暂时不可用” |
| Prompt 注入 | 分隔用户输入与系统指令；后端过滤 | 拒绝越权指令 |

---

## 9. 可观测性与评估

### 9.1 每次调用记录

- `trace_id`、`user_id`、`workflow`、`workflow_version`
- 模型、prompt_version、耗时、token 成本
- Schema 校验结果、重试次数、fallback 标记
- 输入/输出摘要（脱敏，不记录手机号/紧急联系人）
- 用户确认/拒绝结果

### 9.2 评估指标

- 意图抽取准确率 ≥ 90%（20 条测试话术）
- JSON Schema 通过率 ≥ 99%
- 匹配理由引用至少 2 个属性：100%
- 路线事实来自路线库：100%
- LLM 失败一次内降级：100%
- P95：意图 < 5s，匹配 < 10s，记忆卡 < 8s

### 9.3 Dify 版本约束

目标版本为 **Dify 1.20.0**。Workflow 的实际节点名称、参数、DSL 导出格式与 API 路径在阶段六以该版本官方文档核实；本阶段不声称 YAML 可直接导入。

---

## 10. Phase 2 演进

- `Social Companion Workflow` 接入活动群，支持持续破冰、退出支持和群内安全提示。
- `Location Agent` 可接地图/POI/天气适配器，但仍只返回后端验证过的事实。
- `Social Master` 可增加受限的 Agent Node 做路由，但工具调用仍只经后端。
- 画像可引入向量召回与学习排序；Phase 1 保持规则 + LLM 重排。
- 关系系统引入 `Circle`（稳定小圈子），与 `Group`（单次活动成团容器）分离。

---

## 11. 待阶段三细化

1. 5 条 Workflow 的节点级顺序、变量、分支和异常。
2. Matching 输出中的 `ranked_candidates` 与 `group_proposals` 的精确定义。
3. Activity Workflow 的路线候选输入与 Location 步骤边界。
4. Profile 更新确认流程与 Feedback 画像建议的应用策略。
5. Dify 1.20.0 的节点/变量命名与 API 调用细节。
