# dsh-task-board（任务面板 · DSH 插件）

![dsh-task-board 任务面板插件介绍](docs/assets/dsh-task-board-intro.png)

`dsh-task-board` 是安装在 DeepSeek Harness（DSH）本地 profile 中的任务面板插件。它把 DSH 会话映射为任务卡片，用于管理状态、优先级、截止时间、标签、备注和定时执行，并支持在面板内新建、启动、归档、重命名、URL 解析回填与分叉会话自动回填。

> **English overview:** `dsh-task-board` is a task-panel plugin for DeepSeek Harness. It organizes DSH sessions into four task columns, supports priorities, due dates, tags, notes, scheduled runs, URL metadata import, session creation, archiving, renaming, and automatic metadata inheritance for forked sessions. Card metadata is persisted in DSH storage, not inside the plugin configuration or package.

- **插件英文名 / 包名**：`dsh-task-board`
- **DSH 展示名称**：任务面板（中文）/ dsh-task-board（English）
- **支持语言**：简体中文、English
- **适用版本**：DSH `^0.4.0-rc.1`
- **当前版本**：`1.0.1`
- **入口**：DSH 左侧栏“任务面板”
- **卡片存储**：DSH 存储域 `dsh_task_board`（独立于插件配置与仓库）
- **完整功能说明**：[docs/DETAIL.md](docs/DETAIL.md)

> **标识与数据边界**：包名、profile entry id、侧边栏/主面板槽位 id 与 Client 加载器 id 统一为 `dsh-task-board`，locale namespace 为 `dshTaskBoard`。任务卡片不在插件配置或插件目录内，而由 DSH 存储服务中的 `dsh_task_board` 域独立保存。

---

## 功能总览

### 1. 四列任务状态

面板提供四列：

| 内部状态值 | 列名 | 含义 |
| --- | --- | --- |
| `todo` | 待办 | 已创建但尚未启动；可在此点击“启动” |
| `doing` | 进行中 | 用户设定的业务状态，**不随 DSH 运行状态自动变化**；使用蓝色强调色 |
| `review` | 待跟进 | 由原“待确认”和“阻塞”合并而来，用于待确认、待跟进或被阻塞的任务 |
| `done` | 完成 | 已结束或用户认为完成 |

规则：

- “进行中”只代表业务状态；DSH 会话是否正在运行由独立的绿色“运行中”标识表示，两者互不自动转换。
- 没有面板元数据的历史会话默认进入“完成”列，由用户拖到实际业务状态。
- 通过面板新建的会话一律进入“待办”，创建时不发送消息、不调用模型。
- 历史 `blocked` 数据自动映射为 `review`；状态下拉和拖拽目标中只有上述四个状态。
- 支持卡片拖拽到列，也支持卡片右上角状态下拉框切换。
- 状态移动成功后，统计行右侧显示 `已移到“…” · 5 秒后消失`，带“撤销”按钮；撤销恢复移动前的状态。5 秒后自动消失。

### 2. 卡片属性与操作

卡片展示会话标题、工作区、更新时间、运行状态/活动摘要、优先级、截止时间、标签、备注、来源链接等信息。

| 操作 | 说明 |
| --- | --- |
| 启动 | 仅“待办”且未归档卡片显示；发送启动指令/URL 解析指令，移到“进行中”并打开会话 |
| 打开 | 调用 DSH 打开对应会话 |
| 重命名 | 独立弹窗修改 DSH 会话标题；卡片标题始终跟随 DSH 会话标题 |
| 编辑 | 修改状态、优先级、截止时间、标签、备注、来源 URL、启动指令；在此创建和管理定时任务 |
| 归档 / 取消归档 | 调用 DSH 工作区归档能力；归档或取消归档提示带 5 秒倒计时和“撤销” |

其他交互：

- **优先级**：无优先级、低、中、高；同列内高优先级和更早截止时间优先排序。
- **截止时间**：精确到本地日期时间；过期且未完成的卡片显示“已逾期”。
- **标签**：逗号分隔，最多保留 20 个；卡片显示前几个并提供 `+N` 汇总。
- **备注**：卡片最多显示两行，悬停可看全文；点击备注或“编辑”打开编辑弹窗，在备注文本框中查看和修改完整内容。
- **来源 URL**：仅允许 `http` / `https`，卡片显示外链，点击新窗口打开。
- **搜索与筛选**：按标题、标签、备注或工作区搜索；支持状态筛选和“含已归档”。
- **启动按钮**与其他卡片操作保持相同的 ghost 按钮样式。

### 3. 新建会话与启动会话

**新建会话只创建，不启动模型。**

新建弹窗字段：

- 工作区
- 模型（默认“跟随默认模型”；只有显式选择模型或推理强度时才调用 `session.selectModel`）
- 推理强度
- 会话标题
- 来源 URL（可选）
- 启动指令（可选）
- 优先级
- 是否同时创建一次性定时任务

创建流程：

1. 在工作区创建 DSH 会话（`session.create`）。
2. 如显式选择了模型，调用 `session.selectModel`。
3. 如有标题，调用 `session.rename`；如果未填标题但填写了 URL，默认命名为 `链接解析 · 域名`。
4. 如勾选定时任务，创建 `schedule.create`。
5. 把卡片写入任务面板：`status: "todo"`、`priority`、`sourceUrl`、`startPrompt`（保存而不发送）、`startedAt: 0`、`urlImportPending: false`、`urlMetaVersion: 0`。
6. 不发送 `session.prompt`，不自动打开会话，不调用模型。

**点击“启动”后才正式调用模型：**

- 如果卡片有启动指令或尚未解析的来源 URL，把两者组成首轮消息发送：`URL 解析指令\n\n启动指令`。
- 发送成功后把卡片移到“进行中”、清空 `startPrompt`、记录 `startedAt`，并打开会话。
- 如果没有任何启动内容，只移动状态并打开会话，不额外发送消息。
- 发送失败时停留在待办并提示“启动会话失败：…”。
- 启动涉及 URL 导入时，会把 `urlImportPending` 置为 `true`，并由后台监听后续解析轮次。
- 配置写失败时仍会打开会话，并提示“会话已启动，但任务面板状态未保存：…”。

### 4. URL 导入、解析与卡片回写

#### 4.1 启动时的解析指令

点击“启动”且卡片有来源 URL 时，发送给模型的提示词不写死具体站点：

- 优先使用网页读取工具。
- 网页读取失败时，可改用该站点对应的官方只读 API、专用技能或公开数据接口一次。
- 禁止探测本机浏览器、Cookie、调试端口、账号凭据等敏感信息。
- 页面需要登录、抓取失败或内容为空时，说明原因并停止，不反复尝试无关工具。
- 读取成功后必须输出任务面板元数据并写回任务面板。

要求模型在回复最后单独一行输出：

```html
<!-- DSH_BOARD_META {"title":"不超过24个字的简洁标题","summary":"不超过90个字的摘要","priority":"none|low|medium|high","tags":["标签1","标签2"],"dueAt":"YYYY-MM-DD"} -->
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 解析到的需求、问题、缺陷、任务、帖子或文章的真实标题；过长时精简到最多 24 字；不得添加动作/来源前缀、后缀或 `【】` 包装 |
| `summary` | 是 | 简洁摘要，建议不超过 90 字，最终落盘限制 160 字符 |
| `priority` | 否 | 映射为 `none` / `low` / `medium` / `high` |
| `tags` | 否 | 最多取 5 个短标签（解析最多保留 12 个）；为空时根据来源域名与短标题推导站点标签 |
| `dueAt` | 否 | 明确截止日期 `YYYY-MM-DD`，按本地当天 23:59 写入 `dueAt` 时间戳 |

#### 4.2 解析完成后的自动回写

后台监听会在 URL 导入轮次完成后：

1. 从会话事件中确认**最早已完成轮次**（不是以后追加的用户消息轮次），提取该轮最后一条助手消息文本。
2. 解析 `DSH_BOARD_META` JSON。没有元数据块时从回复文本兜底提取：
   - 标题：`需求「…」`、`标题：…`、Markdown 表格 `| 标题 | … |`、非泛化的 Markdown 标题；
   - 优先级：`优先级` 行或表格，支持 `High`、`高`、`4` → `high` 等映射；
   - 截止日期：`截止日期` 行或表格；
   - 摘要：清理 Markdown、标题与表格行后的正文片段。
3. 标题清除前缀、后缀和包装（例如“读取…”“解析…”“链接解析”“解析结果”以及 `【】`），截断到最多 24 字；跳过“读取过程”“内容摘要”“解析结果”等泛化标题。
4. **强制重命名当前 DSH 会话**为解析出的标题；卡片标题始终取自 DSH 会话标题，因此后续在 DSH 里手动重命名也会同步。
5. 把摘要写入卡片 `notes`：
   - 原备注为空时直接写入；
   - 原备注非空时保留原备注，并用空行分隔追加摘要；
   - 不会重复追加相同摘要。
6. 如解析到优先级、标签、截止日期，则同步写入卡片的 `priority`、`tags`、`dueAt`。
7. 将 `urlImportPending` 置为 `false`，`urlMetaVersion` 写入当前版本（`4`）。

#### 4.3 历史 URL 卡片修复

- `urlMetaVersion` 低于当前版本（`< 4`）且不在“待办”的 URL 卡片，会在任务面板加载后一次性重跑回写，用于修复旧版本遗留的标题、摘要、备注、优先级、标签或截止日期为空的问题。
- 旧会话 `startedAt` 晚于导入轮次时，非运行态回填允许回退到最早的已完成轮次。
- 历史卡片的旧 `urlSummary` 字段在更新时移除，摘要统一迁入 `notes`。
- `urlImportPending` 为 `true` 的卡片（页面重载或插件重载后尚未完成）会自动恢复监听，等待本轮结束后继续回写。
- 解析失败或读取为空时，卡片仍保留来源 URL；若模型返回失败说明，摘要会按兜底文本写入备注，标题可能保持原有默认域名标题。

#### 4.4 限制

- 插件不直接抓取 URL；解析由所选模型及站点可用的网页工具/API 完成。登录墙、反爬、API 余额不足、模型无网页工具等都会导致解析失败，由会话说明原因。
- 活动/回写监听读取最近 80 条消息的窗口；超长单轮或极端历史可能只覆盖窗口内内容。
- 标题清理和元数据兜底基于文本规则，不保证覆盖所有非标准格式。

### 5. 分叉会话自动回填

DSH 普通分叉会话通常有以下特征：

- 标题为父会话标题加数字后缀，例如 `任务面板应用开发 (1)`、`任务面板（2）`；
- 尚无任务卡片（`cards[id]` 不存在）。

任务面板检测到此类会话时：

1. 按标题后缀推导候选父标题：多级分叉优先匹配 `(n-1)`，再匹配基础标题。
2. 找到已有卡片的父会话后，把父卡片以下字段复制到分叉卡片：
   - `status`
   - `priority`
   - `dueAt`
   - `tags`
   - `notes`
   - `sourceUrl`
3. 同时：
   - 清空 `startPrompt`、`startedAt`；
   - 记录 `forkedFrom: 父会话 id`；
   - `urlImportPending: false`、`urlMetaVersion: 4`，避免对已随父会话继承的 URL 内容重复解析。
4. 已有卡片的会话不会被覆盖；分叉卡片后续可独立编辑。
5. 找不到匹配父卡片或标题不等于 `(n)` 形式时，不强行回填，会话按普通新会话处理。

限制：分叉识别依赖 DSH 的有序标题后缀约定；手动改名后的分叉、或未递增标题的程序化分叉不会自动匹配父卡片。

### 6. 定时执行

- “编辑”弹窗和“新建会话”弹窗中的定时区域均可直接选择**执行日期与时间**，创建一次性 `at` 规则。
- 生成 payload 示例：

```json
{
  "kind": "at",
  "at": {
    "date": "2026-12-30",
    "time": "09:00:00",
    "time_zone": "Asia/Shanghai"
  }
}
```

- 校验：日期必须真实存在且晚于当前时间；时间按本机时区提交。
- 已创建的定时任务列表：
  - 展示频率、下一次运行时间、上次送达时间与状态；
  - 支持暂停、恢复、立即执行、两步确认删除；
  - 失败、冲突（`schedule_conflict`）、任务不存在（`schedule_not_found`）都会回到列表刷新并提示。
- 已有 DSH 定时任务如果是间隔、每日、Cron 等规则，仍正常展示和管理；本插件创建表单仅提供直接日期时间。
- 定时任务由 DSH `schedule` 服务执行，最终由该服务校验和调度。

### 7. 运行中活动摘要

仅当会话正在运行（`card.running`）时，卡片会在绿色“运行中”标识后显示最新活动摘要：

- 展示**最近一轮最底部的最新一项**：
  - 思考内容：`思考 · …`
  - 工具调用：类别 + 参数摘要（例如 `执行了命令 · npm test`、`修改了文件 · client.js`）
- 数据来源：
  - 优先通过 `session.follow(..., assistantStream: true)` 实时接收思考片段；
  - 以 `session.events` 每 1.5 秒轮询作为持久化兜底；
  - 还没有任何内容时显示“正在分析请求”。
- 摘要最多 96 字符，CSS 单行截断，不换行、不超过“运行中”所在行。
- “运行中”使用加深绿色：`color-mix(in srgb, var(--dsw-alias-state-success-primary) 70%, #14532d)`。
- “进行中”列使用蓝色：`light-dark(#2563eb, #60a5fa)`。
- 非运行中卡片不读取、不显示活动摘要。

### 8. 归档、撤销与窗口交互

- **归档**：调用 `workspace.archiveSession`；如会话仍有运行中任务，DSH 会拒绝，面板显示失败原因，不强制中止运行。
- **取消归档**：在“含已归档”视图中对已归档卡片显示；调用 `workspace.unarchiveSession`。
- **撤销**：
  - 状态移动提示：撤销恢复原状态；
  - 归档提示：撤销恢复未归档；
  - 取消归档提示：撤销重新归档；
  - 提示带 5 秒倒计时并自动消失。
- **提示位置**：状态、归档、重命名、新建成功等短提示显示在“显示 X / Y 个会话”右侧的统计行内，不额外占行；统计行和内联提示均固定 30px 高，避免面板位移。
- **窗口拖动**：面板顶部留白与标题行标记原生 `data-window-drag`，macOS 桌面端按住顶部空白或标题区域可拖动窗体；标题行内的按钮等控件由 DSH 全局规则自动排除拖动。
- **模态框**：焦点陷阱、初始聚焦表单字段、Escape 关闭、背景 `inert`/`aria-hidden`，保存或排期操作进行中禁止关闭。

---

## 数据与持久化

### 数据归属

- 会话内容、模型调用、运行状态、会话归档：由 DSH 管理。
- 定时任务：由 DSH 的 `schedule` 服务管理。
- 任务卡片元数据：由 DSH 存储服务独立持久化，**不保存在插件配置、插件目录或 Git 仓库内**；插件只负责读写，不改写会话日志。

### 任务卡片存储

- Host 在 [index.js](index.js) 中通过 `ctx.storageDomain.open()` 打开 DSH 存储域 `dsh_task_board`。
- 当前 profile 使用 DSH 的 JSON 存储后端时，卡片数据文件位于：
  `~/.dsh/storages/dsh_task_board.json`（实际位置取决于 profile 使用的存储后端配置）。
- 数据文件独立于插件：停用、升级、重新安装或移除插件不会删除已有卡片；只有手动删除该存储记录或清空 DSH 数据才会清空。
- 插件 entry 的 `config` 仅为 `{}`，不包含任何任务卡片数据。
- DSH JSON 后端下的数据文件结构示例：

```json
{
  "unit": { "name": "dsh_task_board", "version": 1 },
  "global": {
    "revision": 1,
    "board": {
      "version": 1,
      "cards": {
        "session-xxxx": {
          "status": "doing",
          "priority": "high",
          "dueAt": 1806508740000,
          "tags": ["type", "iphone"],
          "notes": "已有备注\n\n解析摘要…",
          "sourceUrl": "https://example.com/article",
          "startPrompt": "",
          "startedAt": 1798515195276,
          "urlImportPending": false,
          "urlMetaVersion": 4,
          "forkedFrom": "",
          "updatedAt": 1798515195276
        }
      }
    }
  },
  "tables": {}
}
```

### 读写通道

- Host 通过 DSH `ctx.connection.fetch.register()` 注册受鉴权的同源路由：
  - `GET /api/dsh-task-board/board`：返回 `{ "board": { "version": 1, "cards": {...} }, "revision": 1 }`
  - `POST /api/dsh-task-board/board`：请求体为 `{ "board": {...}, "revision": 1 }`，成功返回新 `revision`
- Client 通过 `api/dsh-task-board/board` 访问该路由；卡片数据不再经过 `remote.settings`，也不写入浏览器 `localStorage`。
- 每次提交都携带读取时的 `revision`。其他窗口或外部写入先增加了 revision 时，Host 返回 HTTP 409 与错误码 `dsh-task-board/conflict`；Client 重新读取最新数据并提示“任务面板已在其他窗口更新，已加载最新内容，请重新编辑”，避免静默覆盖。
- 加载失败或路由不可用时，页面显示错误并拒绝写入；加载成功后才允许编辑或新建卡片。

### 卡片字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `status` | string | `todo` / `doing` / `review` / `done`；旧 `blocked` 自动归为 `review` |
| `priority` | string | `none` / `low` / `medium` / `high` |
| `dueAt` | number \| null | 截止时间毫秒时间戳 |
| `tags` | string[] | 最多 20 个非空标签 |
| `notes` | string | 用户备注 + 解析摘要（追加） |
| `sourceUrl` | string | `http`/`https` 来源链接，其他协议被清空 |
| `startPrompt` | string | 待启动指令；启动成功后清空 |
| `startedAt` | number | 最近一次启动时间；`0` 表示未启动 |
| `urlImportPending` | boolean | 是否仍在等待 URL 导入轮次完成 |
| `urlMetaVersion` | number | URL 元数据解析版本，当前为 `4` |
| `forkedFrom` | string | 自动回填来源父会话 id（仅分叉回填时写入） |
| `updatedAt` | number | 最近更新时间 |

### 并发与安全

- **存储访问**：卡片路由通过 DSH Connection 注册，只有已认证的 owner Peer 可访问；POST 请求使用 JSON 请求体。
- **版本冲突**：写入携带读取时的 `revision`；其他窗口先修改时，本次写入被拒绝并重新加载最新内容，避免覆盖数据。
- **加载保护**：任务面板尚未成功加载时，`updateCard` 会先等待加载；加载失败则拒绝写入，界面上禁用“新建会话”。
- **串行写入队列**：多次卡片更新在内存中合并并串行写入；Host 侧也按顺序写入存储域，写入失败会 reject 给调用方并显示保存错误。
- **远程异常**：DSH Remote 的传输失败与装配期 reject 统一转为失败对象；创建会话后续步骤失败时保留已创建会话的卡片并显示不自动消失的警告。
- **URL 与 XSS**：来源 URL 只允许 `http/https`；所有用户输入通过 React 文本节点渲染，不使用 `dangerouslySetInnerHTML`；外链带 `noopener noreferrer`。
- **卸载/异步保护**：活动/排期加载使用请求序号和卸载标记，避免旧响应覆盖新状态；弹窗 busy 期间禁止关闭和重复提交。

---

## 实现结构

### Host 与 Client 分工

- **Host**：[index.js](index.js) 打开 DSH 存储域 `dsh_task_board`，并注册受鉴权的 `GET`/`POST /api/dsh-task-board/board` 路由；插件配置不包含卡片数据。
- **Client**：[client.js](client.js) 内联全部 React 组件、文案和 CSS（无需构建步骤），入口通过 DSH 模块加载器注册：
  - `sidebar.panellist`：侧边栏入口 `dsh-task-board`（中文展示“任务面板”）
  - `main`：主面板 `dsh-task-board`
- 使用的 DSH 能力：
  - `remote.session`：`list`（由 `useSessions` 提供）、`create`、`selectModel`、`rename`、`prompt`、`events`、`follow`
  - `remote.schedule`：`catalog`、`create`、`edit`、`run`、`$on('schedule/changed')`
  - `remote.models`：`catalog`
  - `remote.workspace`：`archiveSession`、`unarchiveSession`
  - `uiWorkspace.openSession`
  - Host 侧：`ctx.storageDomain.open()`、`ctx.connection.fetch.register()`
  - `locale`、`slots`、`useSessions`、`useWorkspaces`

### 数据流简述

```text
DSH 会话列表 + 存储域 dsh_task_board ──> 任务卡片
     │
     ├─ 状态/属性/归档 ──> fetch(api/dsh-task-board/board, revision)
     │                        └─> Host 鉴权路由 ──> DSH storageDomain
     │                             └─ revision 冲突 ──> 409 + 重新加载
     │
     ├─ 新建 ──> session.create → selectModel → rename → (schedule.create)
     │              └─ 写入待办卡片（不 prompt、不打开）
     │
     ├─ 启动 ──> session.prompt(URL解析 + 启动指令)
     │              ├─ 状态改 doing、清空 startPrompt、打开会话
     │              └─ 如含 URL：后台监听 session.follow/events
     │                       └─ 解析 DSH_BOARD_META / 兜底文本
     │                          → session.rename(精简标题)
     │                          → 更新 notes/priority/tags/dueAt/urlMetaVersion
     │
     ├─ 分叉出现 ──> 标题 "(n)" 匹配父卡片
     │              └─ 复制父卡片元数据到分叉卡片（forkedFrom）
     │
     └─ 运行中 ──> session.follow(assistantStream) + 1.5s events 轮询
                    └─ 更新“运行中”后的最新活动摘要（单行，最多 96 字）
```

### 文件说明

```text
dsh-task-board/
├── package.json          # 插件包 dsh-task-board、DSH bundle/client 入口声明
├── cordis.patch.yml      # 向 profile 插入 id 为 dsh-task-board 的插件 entry（config 为空）
├── index.js              # Host 侧存储域挂载、鉴权数据路由与 revision 控制
├── client.js             # 全部 UI：状态/卡片/弹窗/URL 回写/活动/样式/文案
├── icon.svg              # 侧边栏与插件详情图标
├── locale/
│   ├── zh.json           # 插件元数据中文标题与描述（任务面板）
│   └── en.json           # 插件元数据英文标题与描述（dsh-task-board）
├── docs/
│   ├── assets/
│   │   └── dsh-task-board-intro.png # README 介绍图
│   └── DETAIL.md         # 功能细节与使用说明
├── scripts/
│   └── release-check.mjs # 发布前元数据、标识一致性与文案校验
├── .github/
│   └── workflows/
│       └── check.yml     # GitHub Actions 自动检查
├── CHANGELOG.md          # 版本变更记录
├── .gitignore            # 本地依赖、临时文件与系统文件忽略规则
├── .gitattributes        # 文本文件换行归一化
└── README.md             # 本文件
```

---

## 安装与启用

### 从 GitHub 安装

将下面的 `<owner>` 替换为仓库所属的 GitHub 用户或组织名。

#### 方式一：克隆后添加本地插件（推荐）

```bash
git clone https://github.com/<owner>/dsh-task-board.git
```

克隆完成后，在 DSH 的“插件”页面选择“添加本地插件”，指向克隆得到的目录，安装并启用 **dsh-task-board**。

如果所用 DSH 版本支持从 Git 地址安装，也可以直接使用以下安装目标：

```text
github:<owner>/dsh-task-board
```

或使用 HTTPS 地址：

```text
https://github.com/<owner>/dsh-task-board.git
```

#### 方式二：通过本地绝对路径安装

克隆本仓库后，将本目录的绝对路径作为 `plugin_manager` 的 `install_bundle` 目标；本地目录会以链接方式安装，修改源码后在插件页重新启用即可重新加载。也可以直接使用“插件”页面的“添加本地插件”。

启用成功后刷新 DSH 页面，左侧栏会出现 **任务面板** 入口；插件会从 DSH 存储域 `dsh_task_board` 读取卡片数据。

### 从旧版本升级

本版本使用独立的存储域保存卡片，不读取旧版本写在插件配置中的卡片数据。如果本机曾安装旧版本并需要保留已有卡片，请在升级前按以下步骤操作：

1. 备份当前 profile 配置（通常为 `~/.dsh/profiles/<profile>/cordis.patch.yml`），并导出旧插件配置中的 `board` JSON。
2. 停用并移除旧插件，确认 profile 配置中不再保留带有旧 `board` 数据的 entry。
3. 按“数据与持久化”一节的格式，准备 `dsh_task_board` 存储记录：`unit.name` 为 `dsh_task_board`、`unit.version` 为 `1`，`global.board` 使用导出的 `board` JSON，`global.revision` 为 `1`，`tables` 为 `{}`。在当前 JSON 存储后端下保存为 `~/.dsh/storages/dsh_task_board.json`。
4. 按上面的“从 GitHub 安装”步骤安装并启用 `dsh-task-board`。如果插件已处于运行状态后才修改存储文件，请重启 DSH 或重新启用插件以重新读取存储域。

全新安装无需执行升级步骤。也可以参考“数据与持久化”中的结构，自行为已有卡片生成存储记录。

---

## 开发与验证

本项目是纯 JavaScript 的本地插件，无需编译或打包；JSX 通过 `React.createElement` 直接编写在 `client.js` 中。发布前在仓库根目录执行：

```bash
node scripts/release-check.mjs
node --check index.js
node --check client.js
npm pack --dry-run
```

`release-check.mjs` 会校验包名、bundle/client 入口、`dsh-task-board` entry/槽位、外部存储路由与存储域、locale 文件与中英文字典键一致性，并确认仓库中不含旧标识或本机绝对路径。GitHub Actions 在 push 和 pull request 时会执行同样的检查（见 [.github/workflows/check.yml](.github/workflows/check.yml)）。

发布前验证覆盖：

- React 19 SSR 渲染任务面板页面与主要组件。
- jsdom 交互测试：状态流转、撤销/倒计时、归档/撤销、重命名、编辑、排期创建/暂停/恢复/立即执行/删除、新建会话、模型选择、启动流程、URL 解析元数据回写、摘要迁入备注、分叉自动回填、活动摘要实时刷新等。
- 任务面板 Store 测试：通过外部存储路由加载与保存、未加载时写保护、加载失败拒绝写入、revision 冲突重载。
- Host 路由测试：GET/POST、输入校验、写入串行化、409 冲突返回最新状态、受鉴权的 `connection.fetch` 路由注册。
- 使用真实历史会话日志验证 URL 回填、轮次选择和标题/摘要/备注/优先级联动。
- `plugin_manager` 启用与 `cordis_inspect` 槽位/配置检查。

人工验收建议：

1. 刷新 DSH 后确认左侧“任务面板”入口与页面标题。
2. 新建会话后确认进入“待办”且未发送消息；点击“启动”确认移动至“进行中”并打开会话。
3. 验证顶部留白区域可拖动窗体。
4. 验证运行中卡片的绿色标识、活动摘要及长度截断。
5. 分别测试状态移动、归档/取消归档后的 5 秒倒计时与撤销。
6. 使用一个公开网页 URL 验证解析、强制重命名、备注摘要、优先级/标签/截止日期回写；必要时在刷新任务面板后观察历史 URL 卡片补全。
7. 分叉一个已有卡片的会话，确认新分叉卡片自动继承父卡片信息。

## 已知限制

- URL 解析依赖所选模型及其网页读取能力/站点 API，插件自身不直接抓取网页。
- URL 元数据回写主要依赖模型输出的 `DSH_BOARD_META` 与文本兜底规则；非标准格式可能无法提取。
- 分叉自动回填依赖 DSH 的标题递增后缀 `(n)` 以及父会话已有卡片；不满足时不会自动复制。
- 定时任务创建表单只生成一次性日期时间规则；其他类型的已有定时规则仅做展示与管理。
- 归档不会强制停止运行中的任务；如需停止请先处理会话。
- 运行中活动流的实时思考优先通过 `session.follow` 获取，流不可用时只剩 1.5 秒轮询的持久化摘要兜底。
- 真实桌面视觉、拖动、窗口系统交互需在 DSH 桌面端人工确认；自动化测试覆盖的是组件逻辑、样式定义与数据流。

## 许可证

本仓库尚未指定开源许可证；如无另行补充的 `LICENSE` 文件，默认保留所有权利。发布者可在确定许可证后补充对应文件及 `package.json` 的 `license` 字段。
