# FIRST ORBIT — Workflow 设计

| 项目 | 内容 |
|---|---|
| 版本 | v0.1 |
| 日期 | 2026-12-14 |
| 阶段 | Phase 1 · 杭州周末轻徒步 |
| Dify | 自部署 Dify 1.20.0 |
| LLM | DeepSeek，默认 `deepseek-chat` |
| 状态 | 逻辑流程设计；节点级配置在阶段六按 Dify 1.20.0 核实 |
| 上游文档 | [`AI_ARCHITECTURE.md`](./AI_ARCHITECTURE.md)、[`AGENT_SPEC.md`](./AGENT_SPEC.md) |

---

## 0. 设计约束

1. **5 条 Phase 1 核心 Workflow**：Social Assistant、Profile、Matching、Activity、Feedback。
2. **Workflow 之间不直接互调**；后端 `Social Master Orchestrator` 负责调用和状态机。
3. **Social Assistant 是 Chatflow**，使用 Answer 节点和 Conversation Variables 返回结构化数据；它没有 Workflow Output 节点。
4. 其余 4 条是 **Workflow**，使用 End / Output 节点返回结构化结果。
5. 复杂对象统一用 **JSON 字符串**传递（`*_json`），由 Code 节点解析、校验。阶段六再核实 Dify 1.20.0 是否可直接使用 object 类型。
6. Dify 只做理解、重排、解释和生成；业务写入、状态、权限、路线事实由后端负责。
7. 所有节点以逻辑名称描述；阶段六再映射为 Dify 1.20.0 的实际节点名称、配置项和 API 路径。
8. 不声称当前文档可作为 DSL 直接导入；导出能力在阶段六验证。

### 0.1 节点使用原则

| 节点/能力 | Phase 1 使用 | 说明 |
|---|---|---|
| Start | ✅ | 输入变量 |
| LLM | ✅ | 理解、重排、生成 |
| Code | ✅ | JSON 解析、Schema 校验、确定性规则 |
| If/Else | ✅ | 分支、降级、缺失字段 |
| HTTP Request | ✅ | Activity 读取后端路线库 |
| Variable Aggregator | ✅ | LLM 结果与规则兜底合并 |
| Variable Assigner | ✅（Chatflow） | 写入会话变量；阶段六核实 1.20.0 节点名 |
| Answer | ✅（Chatflow） | Social Assistant 用户回复 |
| End / Output | ✅（Workflow） | 4 条 Workflow 的结构化输出 |
| Parameter Extractor | ❌ 暂不使用 | 复杂嵌套 JSON 用 LLM + Code 更可控 |
| Iteration | ❌ 暂不使用 | Phase 1 没有必须的批量循环 |
| Tool Node | ❌ 暂不使用 | 后端 API 用 HTTP Request 更明确 |
| Agent Node | ❌ 暂不使用 | Phase 1 不做自主 Agent 编排 |
| Knowledge Retrieval | ❌ 暂不使用 | 路线事实走后端数据库，不做 RAG |

> 这些“不使用”不代表 Dify 不支持，而是 Phase 1 不需要。阶段六会在 Dify 1.20.0 中核对实际节点可用性和配置字段。

---

## 1. Social Assistant Chatflow

### 1.1 基本信息

| 项目 | 内容 |
|---|---|
| 名称 | Social Assistant |
| Dify 类型 | Chatflow（advanced-chat） |
| 触发 | 用户在 S03 发消息；后端 `POST /ai/chat` 调用 |
| 目标 | 对话、意图抽取、追问、安全转交；不做匹配/活动写入 |
| 状态 | Phase 1 核心 |

### 1.2 输入变量

| 变量 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `user_id` | system/API | 是 | API `user`；流程内使用系统用户变量 |
| `conversation_id` | system/API | 是 | API `conversation_id`；流程内使用系统会话变量 |
| `message` | system/API query | 是 | API `query`；流程内使用 `sys.query`，不重复定义 Start 变量 |
| `context_json` | paragraph | 是 | 自定义 Start 变量：画像摘要、阶段、草稿、最近消息摘要 |
| `locale` | select | 否 | 自定义 Start 变量；默认 `zh-CN` |

> 阶段六需核实 Dify 1.20.0 的系统变量名称（如 `sys.query`、`sys.conversation_id`、`sys.user_id`）与会话变量读取接口。本节不把 API 会话字段重复定义为 Start 变量。

`context_json` 示例：

```json
{
  "stage": "intent",
  "profile_summary": {
    "district": "西湖区",
    "fitness_level": "medium",
    "social_energy": "balanced",
    "interests": ["摄影", "自然"]
  },
  "intent_draft": null,
  "recent_messages": [],
  "safety_state": "normal"
}
```

### 1.3 输出变量

Chatflow 没有 Workflow Output 节点，结构化结果写入 Conversation Variables，后端读取。

| 变量 | 类型 | 说明 |
|---|---|---|
| `intent_patch_json` | string (JSON) | 本轮意图补丁 |
| `missing_fields_json` | string (JSON) | 需追问字段，最多 3 个 |
| `next_action_hint` | string | `ask_user` / `ready_to_match` / `safety_review` / `idle` |
| `safety_flags_json` | string (JSON) | 风险标签 |
| `last_status` | string | `ok` / `needs_input` / `blocked` / `error` |
| `assistant_reply` | string | Answer 节点文本；API `answer` 字段 |

### 1.4 节点列表与顺序

| 顺序 | 节点名 | 节点类型 | 功能 |
|---|---|---|---|
| 1 | 开始 | Start | 接收输入 |
| 2 | 上下文预处理 | Code | 解析 `context_json`、截断、脱敏、提取画像摘要 |
| 3 | 对话与意图 | LLM | 生成 `assistant_reply` + `intent_patch` + `missing_fields` |
| 4 | 输出校验 | Code | 解析 JSON、Schema 校验、限制追问 ≤3、生成安全标记 |
| 5 | 安全风险？ | If/Else | 是否出现高风险内容 |
| 6 | 写入安全变量 | Variable Assigner | 写 `last_status=blocked`、`safety_flags_json` |
| 7 | 安全回复 | Answer | 返回安全提示，不更新意图 |
| 8 | 写入会话变量 | Variable Assigner | 写 `intent_patch_json`、`missing_fields_json`、`last_status` |
| 9 | 需要追问？ | If/Else | `missing_fields` 非空或置信度 < 0.7 |
| 10 | 追问回复 | Answer | 返回追问；`last_status=needs_input` |
| 11 | 正常回复 | Answer | 返回正常回复；`last_status=ok` |

### 1.5 流程图

```mermaid
flowchart TD
    A[Start<br/>message + context] --> B[Code<br/>上下文预处理/脱敏]
    B --> C[LLM<br/>对话 + 意图抽取]
    C --> D[Code<br/>JSON / Schema / 追问上限]
    D --> E{安全风险?}
    E -->|是| F[Variable Assigner<br/>写安全变量]
    F --> G[Answer<br/>安全回复]
    E -->|否| H[Variable Assigner<br/>写会话变量]
    H --> I{需要追问?}
    I -->|是| J[Answer<br/>追问回复]
    I -->|否| K[Answer<br/>正常回复]
```

### 1.6 节点数据传递

| 从 | 到 | 变量 | 说明 |
|---|---|---|---|
| Start / 系统变量 | 上下文预处理 | `sys.query`, `context_json` | 原始输入 |
| 上下文预处理 | LLM | `context_obj`, `sanitized_message`, `profile_summary_json` | 脱敏与截断 |
| LLM | 输出校验 | `assistant_reply`, `intent_patch_json`, `missing_fields_json`, `confidence`, `safety_flags_json` | 均为字符串/JSON |
| 输出校验 | 安全分支 Assigner | `safety_flags_json`, `last_status=blocked` | 高风险则写安全变量 |
| 安全分支 Assigner | 安全 Answer | `assistant_reply` | 返回安全提示 |
| 输出校验 | 正常 Assigner | `intent_patch_json`, `missing_fields_json`, `last_status` | 写入会话变量 |
| 正常 Assigner | 追问/正常 Answer | `assistant_reply` | Answer 文本 |

### 1.7 条件分支

1. **安全风险**
   - 条件：`safety_flags` 包含 `self_harm`、`violence`、`harassment`、`minor`、`emergency`
   - 动作：写 `last_status=blocked` + 安全回复 + 后端安全事件；不写意图、不匹配。
2. **需要追问**
   - 条件：`missing_fields.length > 0` 或 `confidence < 0.7`
   - 动作：最多追问 3 个字段；`last_status=needs_input`。
3. **正常**
   - 条件：无安全风险、无关键缺失、置信度足够
   - 动作：`last_status=ok`。

### 1.8 异常分支

| 异常 | 处理 |
|---|---|
| LLM 超时 | 节点重试 1 次；仍失败返回模板回复，`last_status=error` |
| JSON 解析失败 | Code 做一次清洗；仍失败返回模板回复，不写意图 |
| 追问字段 >3 | 按优先级截断：时间 → 区域 → 体力/难度 |
| 用户输入含 PII | Code 脱敏，`warnings` 标记，不把 PII 写入会话变量 |
| 上下文超长 | 只保留最近 6 轮 + 画像摘要 |
| 所有意图字段缺失 | `needs_input`，不进入匹配 |

### 1.9 完成条件

- 必须返回一个 Answer；
- 非安全分支必须写入 `intent_patch_json` 与 `last_status`；
- 安全分支必须写入 `last_status=blocked` 与 `safety_flags_json`；
- 后端能通过 Dify 会话变量接口读取结果；
- `last_status` 只能是 `ok` / `needs_input` / `blocked` / `error`。

---

## 2. Profile Workflow

### 2.1 基本信息

| 项目 | 内容 |
|---|---|
| 名称 | Profile Workflow |
| Dify 类型 | Workflow |
| 触发 | 后端在对话结束、画像编辑提交、反馈后画像建议阶段调用 |
| 目标 | 对话/编辑内容 → 标准 `profile_patch` |
| 状态 | Phase 1 核心 |

### 2.2 输入变量

| 变量 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `trace_id` | text | 是 | 链路 ID |
| `user_id` | text | 是 | 用户 ID |
| `source` | select | 是 | `onboarding` / `profile_edit` / `feedback` |
| `conversation_json` | paragraph | 是 | 对话轮次数组 |
| `current_profile_json` | paragraph | 否 | 当前画像 |
| `locale` | select | 否 | 默认 `zh-CN` |

### 2.3 输出变量

| 变量 | 类型 | 说明 |
|---|---|---|
| `profile_patch_json` | string (JSON) | 仅新增/修改字段 |
| `missing_fields_json` | string (JSON) | 缺失字段 |
| `confidence_by_field_json` | string (JSON) | 字段置信度 |
| `sensitive_flags_json` | string (JSON) | 敏感输入标记 |
| `conflicts_json` | string (JSON) | 与显式设置的冲突 |
| `assistant_summary` | string | 给用户看的摘要 |
| `needs_user_confirmation` | boolean | 是否需要确认 |
| `status` | string | `ok` / `needs_input` / `blocked` / `error` |

### 2.4 节点列表与顺序

| 顺序 | 节点名 | 节点类型 | 功能 |
|---|---|---|---|
| 1 | 开始 | Start | 接收输入 |
| 2 | 输入预处理 | Code | 解析 JSON、截断对话、脱敏、校验 source |
| 3 | 输入有效？ | If/Else | 空输入/非法 source → 直接结束 |
| 4 | 画像抽取 | LLM | 输出 `profile_patch` 与置信度 |
| 5 | Schema 与业务校验 | Code | 白名单字段、枚举、类型、敏感词、冲突检测 |
| 6 | 敏感或冲突？ | If/Else | 走保护分支 |
| 7 | 生成摘要 | Code | 根据 patch 生成 `assistant_summary` |
| 8 | 输出打包 | Code | 组装输出、设置 status |
| 9 | 结束 | End / Output | 返回结构化结果 |

### 2.5 流程图

```mermaid
flowchart TD
    A[Start<br/>conversation + current_profile] --> B[Code<br/>解析/脱敏/截断]
    B --> C{输入有效?}
    C -->|否| D[End<br/>needs_input/error]
    C -->|是| E[LLM<br/>画像抽取]
    E --> F[Code<br/>Schema/枚举/敏感/冲突]
    F --> G{敏感或冲突?}
    G -->|是| H[Code<br/>保护性补丁 + flags]
    G -->|否| I[Code<br/>生成摘要]
    H --> J[End<br/>needs_user_confirmation]
    I --> K[End<br/>profile_patch]
```

### 2.6 节点数据传递

| 从 | 到 | 变量 |
|---|---|---|
| Start | Code | `conversation_json`, `current_profile_json`, `source` |
| Code | LLM | `conversation_clean_json`, `current_profile_clean_json`, `source` |
| LLM | Code | `profile_patch_json`, `confidence_by_field_json`, `sensitive_flags_json` |
| Code | End | `profile_patch_json`, `missing_fields_json`, `conflicts_json`, `assistant_summary`, `status` |

### 2.7 条件分支

| 分支 | 条件 | 处理 |
|---|---|---|
| 空输入 | `conversation` 为空 | `status=needs_input` |
| 敏感输入 | `sensitive_flags` 非空 | 不写入敏感字段，返回 flags |
| 显式冲突 | 新值与用户显式设置冲突 | 保留显式值，写 `conflicts` |
| 缺失关键字段 | 时间/区域/体力全缺 | `needs_input`，最多 3 个追问 |
| 低置信度 | `confidence < 0.7` | 保留值，`needs_user_confirmation=true` |
| 正常 | 无上述情况 | `status=ok` |

### 2.8 异常分支

| 异常 | 处理 |
|---|---|
| LLM 超时/JSON 失败 | 重试 1 次；仍失败返回 `status=error` + 空 patch |
| 非法枚举 | Code 丢弃该字段并标记 `warnings` |
| PII 出现 | 脱敏；不写入 patch |
| 画像字段超长 | 截断并标记 |
| 输入对话超长 | 只保留最近 12 轮 + 摘要 |

### 2.9 完成条件

- 输出通过 Schema 校验；
- `profile_patch_json` 不含敏感字段/PII；
- `status` 与 `needs_user_confirmation` 一致；
- 后端只有收到用户确认后才合并画像。

---

## 3. Matching Workflow

### 3.1 基本信息

| 项目 | 内容 |
|---|---|
| 名称 | Matching Workflow |
| Dify 类型 | Workflow |
| 触发 | 画像确认后；后端已完成硬过滤 + 规则打分，传入 top 20 |
| 目标 | LLM 重排、理由、群体建议；不改硬条件 |
| 状态 | Phase 1 核心 |

### 3.2 输入变量

| 变量 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `trace_id` | text | 是 | 链路 |
| `match_run_id` | text | 是 | 匹配运行 |
| `requester_user_id` | text | 是 | 发起人 |
| `intent_json` | paragraph | 是 | 意图 |
| `requester_profile_json` | paragraph | 是 | 发起人画像摘要 |
| `candidate_summaries_json` | paragraph | 是 | 最多 20 人，脱敏 |
| `group_rules_json` | paragraph | 是 | 4–6 含局主、拉黑、重复、能量混合 |
| `route_constraints_json` | paragraph | 是 | 体力/难度/时长 |
| `rule_scores_json` | paragraph | 是 | 规则分与子分数 |

### 3.3 输出变量

| 变量 | 类型 | 说明 |
|---|---|---|
| `ranked_candidates_json` | string (JSON) | `user_id` / rank / reason / cited_attributes |
| `group_proposals_json` | string (JSON) | 主推群体 + 备选群体 |
| `warnings_json` | string (JSON) | 低置信度/组合风险 |
| `fallback_used` | boolean | 是否规则兜底 |
| `status` | string | `ok` / `no_candidate` / `error` |

### 3.4 节点列表与顺序

| 顺序 | 节点名 | 节点类型 | 功能 |
|---|---|---|---|
| 1 | 开始 | Start | 接收输入 |
| 2 | 输入校验 | Code | 解析 JSON；只接受 `eligible=true`；限制 20 人 |
| 3 | 有候选？ | If/Else | 无候选 → `no_candidate` |
| 4 | 重排与理由 | LLM | 输出排序、理由、群体建议 |
| 5 | 引用与组合校验 | Code | 理由引用 ≥2 字段；群体规则；ID 合法性 |
| 6 | 校验通过？ | If/Else | 失败 → 规则兜底 |
| 7 | 规则排序兜底 | Code | 使用后端规则分生成排序 + 模板理由 |
| 8 | 合并输出 | Variable Aggregator | 在 LLM 结果与规则结果间选择 |
| 9 | 结束 | End / Output | 返回结果 |

### 3.5 流程图

```mermaid
flowchart TD
    A[Start<br/>intent + top20 + rule_scores] --> B[Code<br/>输入校验/eligible]
    B --> C{有候选?}
    C -->|否| D[End<br/>no_candidate]
    C -->|是| E[LLM<br/>重排 + 理由 + 群体建议]
    E --> F[Code<br/>引用/群体/ID 校验]
    F --> G{校验通过?}
    G -->|是| H[Variable Aggregator<br/>使用 LLM 结果]
    G -->|否| I[Code<br/>规则排序 + 模板理由]
    I --> H
    H --> J[End<br/>ranked + groups + warnings]
```

### 3.6 数据传递

| 从 | 到 | 变量 |
|---|---|---|
| Start | Code | `candidate_summaries_json`, `group_rules_json` |
| Code | LLM | `candidates_clean_json`, `intent_json`, `requester_profile_json` |
| LLM | Code | `ranked_candidates_json`, `group_proposals_json` |
| Code | Aggregator | `validation_ok`, `fallback_payload_json` |
| Aggregator | End | `ranked_candidates_json`, `group_proposals_json`, `fallback_used` |

### 3.7 条件分支

| 分支 | 条件 | 处理 |
|---|---|---|
| 无候选 | 有效候选 = 0 | `status=no_candidate` |
| 理由无引用 | 某理由引用 <2 个属性 | 重试该条；仍失败走规则兜底 |
| 群体违规 | 含拉黑/重复/超 4–6 人 | 移除违规成员或改备选 |
| 低置信度 | 主群体置信度低 | `warnings` + 建议用户确认 |
| LLM 失败 | 超时/JSON 失败 | 全量规则兜底 |

### 3.8 异常分支

| 异常 | 处理 |
|---|---|
| 候选超过 20 | 只取规则分前 20 |
| 候选人含 PII | Code 移除并标记 |
| 非法 user_id | 丢弃该候选 |
| 群体为空 | 尝试下一组合；仍为空 → no_candidate |
| Schema 失败 | 规则兜底 |

### 3.9 完成条件

- `ranked_candidates_json` 至少 1 人，或 `status=no_candidate`；
- 每条理由引用至少 2 个属性；
- 群体符合 4–6 含局主、无拉黑/重复；
- 输出经后端再次校验后才可创建邀请。

---

## 4. Activity Workflow

### 4.1 基本信息

| 项目 | 内容 |
|---|---|
| 名称 | Activity Workflow |
| Dify 类型 | Workflow |
| 触发 | Matching 完成群体建议后，生成 S05 的 1 主 + 3 备选活动方案；用户确认后由后端创建草案 |
| 目标 | 路线选择、活动方案、群启动消息 |
| 状态 | Phase 1 核心，包含 Location 步骤 |

### 4.2 输入变量

| 变量 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `trace_id` | text | 是 | 链路 |
| `request_id` | text | 是 | 请求 ID |
| `intent_json` | paragraph | 是 | 时间、区域、难度、人数、兴趣 |
| `group_proposal_json` | paragraph | 是 | 主群体建议 |
| `weather_context_json` | paragraph | 否 | 后端提供；Phase 1 可为静态 |
| `policy_json` | paragraph | 是 | 安全/语气/禁用词 |
| `fallback_routes_json` | paragraph | 否 | Mock/离线路线候选；HTTP 失败时使用 |

### 4.3 输出变量

| 变量 | 类型 | 说明 |
|---|---|---|
| `plans_json` | string (JSON) | 1 主 + 最多 3 备选，每条含 `route_id` 与事实 |
| `group_launch_messages_json` | string (JSON) | 欢迎、集合、清单、破冰 |
| `warnings_json` | string (JSON) | 天气/路线/组合风险 |
| `status` | string | `ok` / `no_route` / `error` |

### 4.4 节点列表与顺序

| 顺序 | 节点名 | 节点类型 | 功能 |
|---|---|---|---|
| 1 | 开始 | Start | 接收输入 |
| 2 | 输入校验 | Code | 解析 intent/group；检查 4–6 人含局主 |
| 3 | 路线候选 | HTTP Request | GET 后端 `/internal/routes/candidates` |
| 4 | 路线校验与排序 | Code | 校验事实、排除关闭路线、选 1 主 + 3 备选 |
| 5 | 有路线？ | If/Else | 无路线 → no_route |
| 6 | 活动方案 | LLM | 生成 1+3 方案文案与行程说明 |
| 7 | 路线事实校验 | Code | 校验 `route_id`、集合点、里程、爬升、耗时 |
| 8 | 校验通过？ | If/Else | 失败 → 模板方案 |
| 9 | 模板方案 | Code | 用路线事实生成基础方案 |
| 10 | 群启动文案 | LLM | 欢迎语、清单、2–3 个破冰话题 |
| 11 | 输出打包 | Code | Schema 校验与合并 |
| 12 | 结束 | End / Output | 返回 `plans_json` |

### 4.5 流程图

```mermaid
flowchart TD
    A[Start<br/>intent + group] --> B[Code<br/>输入/人数校验]
    B --> C[HTTP Request<br/>GET routes/candidates]
    C --> D[Code<br/>路线校验 + 1主3备选]
    D --> E{有路线?}
    E -->|否| F[End<br/>no_route]
    E -->|是| G[LLM<br/>活动方案文案]
    G --> H[Code<br/>路线事实校验]
    H --> I{通过?}
    I -->|否| J[Code<br/>模板方案]
    I -->|是| K[LLM<br/>群启动文案]
    J --> K
    K --> L[Code<br/>输出打包]
    L --> M[End<br/>plans + messages]
```

### 4.6 数据传递

| 从 | 到 | 变量 |
|---|---|---|
| Start | Code | `intent_json`, `group_proposal_json` |
| Code | HTTP | `city`, `district`, `difficulty`, `time_window`, `commute_limit` |
| HTTP | Code | `route_api_response_json` |
| Code | LLM | `route_candidates_json`, `group_proposal_json`, `weather_context_json` |
| LLM | Code | `plans_json`, `warnings_json` |
| Code | LLM | `verified_route_facts_json`, `group_proposal_json` |
| LLM | Code | `group_launch_messages_json` |
| Code | End | 全部输出 |

### 4.7 HTTP Request 约定

- 方法：`GET`
- 路径（待实现）：`/internal/routes/candidates`
- 查询参数：
  - `city=杭州`
  - `district={{district}}`
  - `difficulty={{difficulty}}`
  - `start_time={{start_time}}`
  - `end_time={{end_time}}`
  - `commute_limit_minutes={{commute_limit_minutes}}`
- Header：
  - `Authorization: Bearer {{INTERNAL_SERVICE_TOKEN}}`（由 Dify 环境变量/凭证管理，不写死）
  - `X-Trace-Id: {{trace_id}}`
- 超时：10s；失败重试 1 次
- 失败分支：使用 `fallback_routes_json`；仍无 → `no_route`

> 阶段六会按 Dify 1.20.0 的 HTTP Request 节点实际字段给出配置；本阶段不定义真实域名和密钥。

### 4.8 条件分支

| 分支 | 条件 | 处理 |
|---|---|---|
| 人数不合法 | 人数不在 4–6 含局主 | `needs_input` / 回退 Matching |
| 无路线 | 路线候选为空 | `no_route` + 放宽建议 |
| 路线关闭 | 路线状态 closed | 排除并选备选 |
| 天气预警 | `weather_context.warning` | 保留方案 + warning + 改期建议 |
| 路线事实不匹配 | LLM 输出未知 `route_id` | 使用模板方案 |
| LLM 失败 | 超时/JSON 失败 | 模板方案 + 模板群消息 |

### 4.9 异常分支

| 异常 | 处理 |
|---|---|
| 路线 API 失败 | 重试 1 次 → fallback routes → 仍失败 `status=error` |
| 时间窗为空 | `needs_input`，不猜时间 |
| 群体 PII | 移除并标记 |
| 天气 API 不可用 | 使用静态天气或标记 unknown，不编造 |
| 方案数量不足 4 个 | 允许 1–3 个，不伪造路线 |

### 4.10 完成条件

- 至少 1 个有效方案；
- 每个方案都有 `route_id` 与路线事实；
- 群启动消息引用正确集合信息；
- 后端校验后才创建 Activity draft；
- 用户确认前不邀请任何人。

---

## 5. Feedback Workflow

### 5.1 基本信息

| 项目 | 内容 |
|---|---|
| 名称 | Feedback Workflow |
| Dify 类型 | Workflow |
| 触发 | 用户提交反馈；后端传入反馈与活动事实 |
| 目标 | 记忆卡、反馈摘要、画像更新建议 |
| 状态 | Phase 1 核心 |

### 5.2 输入变量

| 变量 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `trace_id` | text | 是 | 链路 |
| `feedback_id` | text | 是 | 反馈 ID |
| `activity_facts_json` | paragraph | 是 | 路线、时间、人数、状态 |
| `feedback_json` | paragraph | 是 | 分数、标签、是否愿意再见、匿名 |
| `current_profile_summary_json` | paragraph | 否 | 当前画像摘要 |
| `locale` | select | 否 | 默认 `zh-CN` |

### 5.3 输出变量

| 变量 | 类型 | 说明 |
|---|---|---|
| `memory_card_json` | string (JSON) | 事实型记忆卡 |
| `profile_patch_suggestions_json` | string (JSON) | 画像建议；不直接写 |
| `relationship_signals_json` | string (JSON) | 再见意愿/同场信号 |
| `next_recommendation_context_json` | string (JSON) | 下次推荐上下文 |
| `safety_flags_json` | string (JSON) | 安全/低分风险 |
| `aggregate_only` | boolean | 匿名反馈仅聚合 |
| `status` | string | `ok` / `insufficient_feedback` / `needs_human_review` / `error` |

### 5.4 节点列表与顺序

| 顺序 | 节点名 | 节点类型 | 功能 |
|---|---|---|---|
| 1 | 开始 | Start | 接收输入 |
| 2 | 输入校验 | Code | 解析、匿名标记、空反馈判断、PII 清理 |
| 3 | 反馈可用？ | If/Else | 空反馈 → 事实型模板 |
| 4 | 反馈分析 | LLM | 记忆卡 + 画像建议 + 关系信号 |
| 5 | 安全与匿名校验 | Code | 匿名清空建议；事实校验；安全标记 |
| 6 | 需要人工？ | If/Else | 安全风险 → 人工 |
| 7 | 输出打包 | Code | 合并、Schema、status |
| 8 | 事实型记忆卡 | Code | 空反馈模板 |
| 9 | 结束 | End / Output | 返回结果 |

### 5.5 流程图

```mermaid
flowchart TD
    A[Start<br/>feedback + activity facts] --> B[Code<br/>解析/匿名/空值]
    B --> C{反馈可用?}
    C -->|否| D[Code<br/>事实型记忆卡]
    C -->|是| E[LLM<br/>记忆卡 + 画像建议]
    E --> F[Code<br/>匿名/事实/安全校验]
    F --> G{安全风险?}
    G -->|是| H[End<br/>needs_human_review]
    G -->|否| I[Code<br/>输出打包]
    D --> J[End<br/>insufficient_feedback]
    I --> K[End<br/>ok]
```

### 5.6 数据传递

| 从 | 到 | 变量 |
|---|---|---|
| Start | Code | `feedback_json`, `activity_facts_json` |
| Code | LLM | `feedback_clean_json`, `activity_facts_clean_json`, `anonymous` |
| LLM | Code | `memory_card_json`, `profile_patch_suggestions_json`, `safety_flags_json` |
| Code | End | 全部输出 |

### 5.7 条件分支

| 分支 | 条件 | 处理 |
|---|---|---|
| 反馈为空 | 无评分/标签 | 生成事实型记忆卡，`status=insufficient_feedback` |
| 匿名 | `anonymous=true` | `profile_patch_suggestions={}`，`aggregate_only=true` |
| 低分/安全 | 低舒适度、骚扰标签 | 保留记忆卡 + `safety_flags`，转人工 |
| 活动取消 | 活动状态 cancelled | 记忆卡说明取消，不做成员评价 |
| 正常 | 有完整反馈 | `status=ok` |

### 5.8 异常分支

| 异常 | 处理 |
|---|---|
| LLM 超时/JSON 失败 | 模板记忆卡 + 空画像建议 |
| 活动事实缺失 | 只生成反馈摘要，不编造路线/人物 |
| 反馈含 PII | 脱敏；不写入记忆卡 |
| 反馈分数越界 | 夹紧到 1–5 并标记 |
| 安全事件 | `needs_human_review`，后端人工流程 |

### 5.9 完成条件

- `memory_card_json` 存在且只引用活动事实；
- 匿名反馈 `aggregate_only=true` 且无个人画像建议；
- 安全风险被标记并交给后端；
- 画像建议必须等待用户确认后才应用。

---

## 6. 跨 Workflow 交接

### 6.1 调用矩阵

| 调用方 | Workflow | 触发 | 同步/异步 |
|---|---|---|---|
| 后端 Orchestrator | Social Assistant | 用户消息 | 同步 |
| 后端 Orchestrator | Profile Workflow | 画像确认/编辑/反馈建议 | 同步 |
| 后端 Orchestrator | Matching Workflow | 画像确认后 | 同步 |
| 后端 Orchestrator | Activity Workflow | 匹配完成/用户选择方案 | 同步 |
| 后端 Orchestrator | Feedback Workflow | 反馈提交 | 异步可接受 |
| 后端 Orchestrator | Social Companion | Phase 2 | 异步 |

### 6.2 交接对象

```text
Social Assistant
  → intent_patch_json / missing_fields_json / last_status

Profile Workflow
  → profile_patch_json / confidence / conflicts / status

Matching Workflow
  → ranked_candidates_json / group_proposals_json / warnings / status

Activity Workflow
  → plans_json (1 主 + ≤3 备选) / group_launch_messages_json / status

Feedback Workflow
  → memory_card_json / profile_patch_suggestions_json /
    next_recommendation_context_json / status
```

### 6.3 禁止事项

- Dify Workflow 直接调用另一个 Dify Workflow
- Dify 直接写用户、活动、邀请、信用或消息表
- LLM 决定硬条件、最终成团或报名
- 没有用户确认就应用画像补丁或创建活动

---

## 7. 失败与重试策略

| 场景 | 策略 |
|---|---|
| LLM 超时 | 节点重试 1 次；仍失败走规则/模板 |
| JSON 解析失败 | Code 清洗；仍失败回退 |
| HTTP 路线 API 失败 | 重试 1 次 → fallback routes → `error` |
| 无候选 | 等待池/放宽条件，不编造用户 |
| 无路线 | 放宽区域/时间或取消，不编造路线 |
| 安全风险 | 停止 AI 流程，转后端安全/人工 |
| Dify 不可用 | 后端关闭 AI 功能，保留规则流程 |

---

## 8. 阶段六需要核实的 Dify 1.20.0 细节

1. Chatflow Conversation Variables 的创建、Variable Assigner 节点名称与读取 API。
2. Chatflow Answer 节点如何返回 `answer`，以及后端读取会话变量的实际接口。
3. Workflow End / Output 节点的输出变量类型与 API 返回结构。
4. HTTP Request 节点的鉴权、超时、重试和环境变量引用方式。
5. Code 节点的 Python/JS 运行环境、第三方库限制、执行时限。
6. LLM 节点的 JSON 模式/结构化输出支持，以及 DeepSeek 模型配置。
7. Variable Aggregator 的输入类型与分支合并行为。
8. Workflow 的单节点测试、运行历史和 DSL 导出兼容性。

在未核实前，不声称本文档中的节点名、输出类型或 YAML 可直接导入。
