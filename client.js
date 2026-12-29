window.__ModuleLoader__.load({
  id: 'dsh-task-board',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useRef, useState, useCallback } = React

    const NS = 'dshTaskBoard'
    const BOARD_API_ROUTE = 'api/dsh-task-board/board'
    const STATUSES = ['todo', 'doing', 'review', 'done']
    const PRIORITIES = ['none', 'low', 'medium', 'high']
    const STATUS_SET = new Set(STATUSES)
    const PRIORITY_SET = new Set(PRIORITIES)
    const PRIORITY_WEIGHT = { none: 0, low: 1, medium: 2, high: 3 }
    const URL_META_VERSION = 4

    const ZH = {
      'nav.label': '任务面板',
      'board.title': '任务面板',
      'board.subtitle': '把正在推进的会话放到同一张任务面板上：定状态、排优先级、设截止时间，也可以直接新建会话和安排定时执行。',
      'board.count': '显示 {shown} / {total} 个会话',
      'board.saving': '正在保存…',
      'board.saved': '已同步',
      'board.saveError': '保存失败',
      'board.loading': '正在读取任务面板…',
      'board.loadError': '任务面板数据读取失败：{message}',
      'board.conflict': '任务面板已在其他窗口更新，已加载最新内容，请重新编辑',
      'board.invalidResponse': '任务面板存储返回了无效数据',
      'board.retry': '重试',
      'board.retrySave': '重试保存',
      'board.emptyTitle': '还没有可展示的会话',
      'board.emptyHint': '点击右上角“新建会话”，或者先到侧边栏新建会话。',
      'board.emptyAction': '新建第一个会话',
      'board.emptyFiltered': '没有匹配当前搜索或筛选条件的会话。',
      'board.clearFilters': '清除筛选',
      'action.new': '新建会话',
      'action.start': '启动',
      'action.starting': '启动中…',
      'action.refresh': '刷新',
      'action.close': '关闭',
      'action.cancel': '取消',
      'action.save': '保存',
      'action.saving': '保存中…',
      'action.create': '创建会话',
      'action.creating': '创建中…',
      'action.open': '打开',
      'action.rename': '重命名',
      'action.archive': '归档',
      'action.unarchive': '取消归档',
      'action.edit': '编辑',
      'action.delete': '删除',
      'action.confirmDelete': '确认删除',
      'action.add': '添加',
      'action.retry': '重试',
      'action.undo': '撤销',
      'filters.searchLabel': '搜索会话',
      'filters.searchPlaceholder': '搜索标题、标签、备注或工作区…',
      'filters.all': '全部',
      'filters.includeArchived': '含已归档',
      'status.label': '状态',
      'status.labelFor': '更改“{title}”的状态',
      'status.todo': '待办',
      'status.doing': '进行中',
      'status.review': '待跟进',
      'status.done': '完成',
      'priority.label': '优先级',
      'priority.none': '无优先级',
      'priority.low': '低',
      'priority.medium': '中',
      'priority.high': '高',
      'card.dragHint': '拖动卡片可更改状态',
      'card.running': '运行中',
      'card.runningHint': 'DSH 会话正在运行，任务卡片会自动进入“进行中”',
      'card.due': '截止 {time}',
      'card.overdue': '已逾期 {time}',
      'card.scheduled': '定时 {count}',
      'card.tags': '标签',
      'card.notes': '备注',
      'card.source': '来源',
      'card.viewNotes': '查看或编辑备注',
      'card.archived': '已归档',
      'activity.read': '已读取文件',
      'activity.readImage': '已读取图片',
      'activity.write': '已写入文件',
      'activity.search': '已搜索代码',
      'activity.edit': '修改了文件',
      'activity.commands': '执行了命令',
      'activity.code': '运行了代码',
      'activity.webSearch': '已搜索网页',
      'activity.webFetch': '已访问网页',
      'activity.subagents': '已协调子智能体',
      'activity.plan': '更新了计划',
      'activity.questions': '向用户提出了问题',
      'activity.tools': '已调用工具',
      'activity.thinking': '正在分析请求',
      'activity.reasoningPrefix': '思考',
      'activity.aria': '当前活动：{text}',
      'column.empty': '把会话拖到这里',
      'workspace.ungrouped': '未分组',
      'modal.newTitle': '新建会话',
      'modal.newSubtitle': '会话创建后进入待办；点击卡片上的“启动”才会发送启动指令并正式调用模型。',
      'modal.renameTitle': '重命名会话',
      'modal.renameSubtitle': '新标题会写回 DSH 会话，并同步到任务卡片。',
      'modal.editTitle': '会话详情',
      'modal.editSubtitle': '这些属性只保存在任务面板中；会话内容与运行状态仍由 DSH 管理。',
      'form.title': '会话标题',
      'form.titlePlaceholder': '可选，例如：接入支付回调',
      'form.titleRequired': '标题不能为空',
      'form.workspace': '工作区',
      'form.workspaceHint': '会话将在该工作区的目录中运行。',
      'form.noWorkspace': '还没有工作区，请先在侧边栏添加工作区。',
      'form.workspaceRequired': '请选择一个工作区',
      'form.model': '模型',
      'form.modelDefault': '跟随默认模型',
      'form.modelLoading': '正在读取模型列表…',
      'form.modelError': '模型列表读取失败：{message}',
      'form.modelEmpty': '当前没有可用模型，将使用 DSH 默认模型。',
      'form.effort': '推理强度',
      'form.effortDefault': '默认',
      'form.url': '来源 URL',
      'form.urlPlaceholder': '可选，例如：https://example.com/article',
      'form.urlHint': '创建时不会解析；点击“启动”后由所选模型读取并解析该链接内容，作为首轮上下文。',
      'form.urlInvalid': '请输入有效的 http 或 https 链接',
      'form.urlPrompt': '请读取并解析以下链接的内容，作为本次会话的背景资料：\n{url}\n\n要求：\n1. 优先使用网页读取工具；如果该站点有对应的官方只读 API、专用技能或公开数据接口，网页读取失败时可改用一次。\n2. 不要探测或读取本机浏览器、Cookie、调试端口、账号凭据等敏感信息。\n3. 若页面需要登录、无法抓取或内容为空，直接说明原因并停止，不要围绕同一链接反复尝试无关工具。\n4. 完成后给出简洁摘要，然后等待我的下一步指令。\n5. 读取成功后必须把结果写回任务面板：在回复最后单独一行输出任务面板元数据（必须是合法单行 JSON，放在 HTML 注释中）：\n<!-- DSH_BOARD_META {"title":"不超过24个字的简洁标题","summary":"不超过90个字的摘要","priority":"none|low|medium|high","tags":["标签1","标签2"],"dueAt":"YYYY-MM-DD"} -->\n- title 必填，用于强制重命名当前会话：填写解析到的需求、问题、缺陷、任务、帖子或文章等内容的真实标题；如果原题太长，精简到不超过 24 个字；不要加任何表示来源或动作的前缀、后缀（如“读取…”“解析…”“链接解析”“解析结果”等），也不要用【】包装。\n- summary 必填，不超过 90 字；priority 可选，按内容映射为 none/low/medium/high 之一；tags 可选，最多 5 个短标签；dueAt 可选，仅在页面有明确截止日期时填写 YYYY-MM-DD。',
      'form.urlDefaultTitle': '链接解析 · {host}',
      'form.prompt': '启动指令',
      'form.promptPlaceholder': '可选。填写后保存为待启动内容，启动会话时发送。',
      'form.promptSendHint': '创建时不会发送；点击“启动”时才发送给模型。',
      'form.startPromptHint': '仅在待办中点击“启动”时发送；启动后自动清空。',
      'form.status': '状态',
      'form.priority': '优先级',
      'form.due': '截止时间',
      'form.dueHint': '留空表示不设置截止时间。',
      'form.tags': '标签',
      'form.tagsPlaceholder': '用逗号分隔，例如：客户、紧急',
      'form.notes': '备注',
      'form.notesPlaceholder': '写下下一步、上下文或需要确认的事项…',
      'form.scheduleAfterCreate': '创建后添加定时执行',
      'form.createError': '创建会话失败：{message}',
      'schedule.sectionTitle': '定时执行',
      'schedule.sectionHint': '在指定日期时间向当前会话发送一次下面的指令。',
      'schedule.empty': '还没有为这个会话创建定时任务。',
      'schedule.add': '添加定时任务',
      'schedule.formTitle': '新定时任务',
      'schedule.prompt': '定时指令',
      'schedule.promptPlaceholder': '例如：检查当前进展并继续推进未完成的工作。',
      'schedule.promptDefault': '请检查当前进展并继续推进未完成的工作。',
      'schedule.atDate': '执行日期',
      'schedule.atTime': '执行时间',
      'schedule.timezone': '时区',
      'schedule.submit': '添加定时任务',
      'schedule.cancel': '取消',
      'schedule.requiredPrompt': '请填写定时发送的指令',
      'schedule.invalidDate': '请选择一个未来的日期和时间',
      'schedule.status.active': '运行中',
      'schedule.status.paused': '已暂停',
      'schedule.status.ended': '已结束',
      'schedule.pause': '暂停',
      'schedule.resume': '恢复',
      'schedule.runNow': '立即执行',
      'schedule.delete': '删除',
      'schedule.confirmDelete': '确认删除',
      'schedule.nextRun': '下次：{time}',
      'schedule.nextRunUnknown': '下次执行时间待定',
      'schedule.lastDelivery': '上次送达：{time}',
      'schedule.frequency.once': '一次性',
      'schedule.frequency.after': '一次性',
      'schedule.frequency.at': '指定时间',
      'schedule.frequency.atTime': '指定时间：{time}',
      'schedule.frequency.every': '每 {amount}',
      'schedule.frequency.daily': '每天 {time}',
      'schedule.frequency.weekly': '每周',
      'schedule.frequency.cron': 'Cron {expression}',
      'schedule.frequency.rrule': '重复规则',
      'schedule.suffix': '定时',
      'schedule.manageHint': '更完整的定时任务管理仍可在“定时任务”面板中进行。',
      'schedule.loadError': '读取定时任务失败：{message}',
      'notice.sessionCreated': '会话已创建并加入待办',
      'notice.sessionStarted': '会话已启动',
      'notice.partial': '会话已创建并加入待办，但部分步骤未完成：{details}',
      'notice.startFailed': '启动会话失败：{message}',
      'notice.startPartial': '会话已启动，但任务面板状态未保存：{message}',
      'notice.scheduleCreated': '定时任务已创建',
      'notice.schedulePaused': '定时任务已暂停',
      'notice.scheduleResumed': '定时任务已恢复',
      'notice.scheduleRun': '已触发一次执行',
      'notice.schedulePending': '定时任务正在执行中，请稍后再试',
      'notice.scheduleDeleted': '定时任务已删除',
      'notice.scheduleCreateFailed': '创建定时任务失败：{message}',
      'notice.scheduleActionFailed': '定时任务操作失败：{message}',
      'notice.scheduleConflict': '定时任务已在别处被修改，请重试',
      'notice.scheduleNotFound': '定时任务已不存在',
      'notice.statusMoved': '已移到“{status}”',
      'notice.statusUndone': '已恢复到“{status}”',
      'notice.undoFailed': '撤销失败：{message}',
      'notice.countdown': '{seconds} 秒后消失',
      'notice.metadataSaved': '会话属性已保存',
      'notice.renamed': '会话已重命名',
      'notice.archived': '会话已归档',
      'notice.unarchived': '会话已取消归档',
      'notice.archiveFailed': '归档失败：{message}',
      'notice.unarchiveFailed': '取消归档失败：{message}',
      'warning.modelFailed': '模型未生效：{message}',
      'warning.titleFailed': '标题未设置：{message}',
      'warning.promptFailed': '初始消息未发送：{message}',
      'warning.scheduleFailed': '定时任务未创建：{message}',
      'warning.metadataFailed': '任务面板属性未保存：{message}',
      'time.justNow': '刚刚',
      'time.minutesAgo': '{count} 分钟前',
      'time.hoursAgo': '{count} 小时前',
      'time.daysAgo': '{count} 天前',
    }

    const EN = {
      'nav.label': 'dsh-task-board',
      'board.title': 'dsh-task-board',
      'board.subtitle': 'Keep active sessions on one task panel: set status, priority, and due dates, or create a session and schedule it without leaving the panel.',
      'board.count': 'Showing {shown} of {total} sessions',
      'board.saving': 'Saving…',
      'board.saved': 'Synced',
      'board.saveError': 'Save failed',
      'board.loading': 'Loading task panel…',
      'board.loadError': 'Could not load task panel data: {message}',
      'board.conflict': 'The task panel changed in another window; the latest content was loaded. Please edit again.',
      'board.invalidResponse': 'Task board storage returned an invalid response',
      'board.retry': 'Retry',
      'board.retrySave': 'Retry save',
      'board.emptyTitle': 'No sessions to show yet',
      'board.emptyHint': 'Use New session at the top right, or start one from the sidebar first.',
      'board.emptyAction': 'Create your first session',
      'board.emptyFiltered': 'No sessions match the current search or filters.',
      'board.clearFilters': 'Clear filters',
      'action.new': 'New session',
      'action.start': 'Start',
      'action.starting': 'Starting…',
      'action.refresh': 'Refresh',
      'action.close': 'Close',
      'action.cancel': 'Cancel',
      'action.save': 'Save',
      'action.saving': 'Saving…',
      'action.create': 'Create session',
      'action.creating': 'Creating…',
      'action.open': 'Open',
      'action.rename': 'Rename',
      'action.archive': 'Archive',
      'action.unarchive': 'Unarchive',
      'action.edit': 'Edit',
      'action.delete': 'Delete',
      'action.confirmDelete': 'Confirm delete',
      'action.add': 'Add',
      'action.retry': 'Retry',
      'action.undo': 'Undo',
      'filters.searchLabel': 'Search sessions',
      'filters.searchPlaceholder': 'Search title, tags, notes, or workspace…',
      'filters.all': 'All',
      'filters.includeArchived': 'Include archived',
      'status.label': 'Status',
      'status.labelFor': 'Change status for {title}',
      'status.todo': 'To do',
      'status.doing': 'In progress',
      'status.review': 'Follow up',
      'status.done': 'Done',
      'priority.label': 'Priority',
      'priority.none': 'No priority',
      'priority.low': 'Low',
      'priority.medium': 'Medium',
      'priority.high': 'High',
      'card.dragHint': 'Drag the card to change its status',
      'card.running': 'Running',
      'card.runningHint': 'The DSH session is running; its card automatically moves to In progress',
      'card.due': 'Due {time}',
      'card.overdue': 'Overdue {time}',
      'card.scheduled': 'Scheduled {count}',
      'card.tags': 'Tags',
      'card.notes': 'Notes',
      'card.source': 'Source',
      'card.viewNotes': 'View or edit notes',
      'card.archived': 'Archived',
      'activity.read': 'Read files',
      'activity.readImage': 'Read images',
      'activity.write': 'Wrote files',
      'activity.search': 'Searched code',
      'activity.edit': 'Edited files',
      'activity.commands': 'Ran commands',
      'activity.code': 'Ran code',
      'activity.webSearch': 'Searched the web',
      'activity.webFetch': 'Visited web pages',
      'activity.subagents': 'Coordinated subagents',
      'activity.plan': 'Updated the plan',
      'activity.questions': 'Asked questions',
      'activity.tools': 'Called tools',
      'activity.thinking': 'Analyzing request',
      'activity.reasoningPrefix': 'Thinking',
      'activity.aria': 'Current activity: {text}',
      'column.empty': 'Drop a session here',
      'workspace.ungrouped': 'Ungrouped',
      'modal.newTitle': 'New session',
      'modal.newSubtitle': 'New sessions land in To do; use Start on the card to send the saved instruction and invoke the model.',
      'modal.renameTitle': 'Rename session',
      'modal.renameSubtitle': 'The new title is written back to the DSH session and shown on the task card.',
      'modal.editTitle': 'Session details',
      'modal.editSubtitle': 'These attributes live only in the task panel; DSH continues to own conversation content and run state.',
      'form.title': 'Session title',
      'form.titlePlaceholder': 'Optional, for example: Payment callback integration',
      'form.titleRequired': 'Title cannot be empty',
      'form.workspace': 'Workspace',
      'form.workspaceHint': 'The session runs in this workspace directory.',
      'form.noWorkspace': 'No workspace yet. Add one from the sidebar first.',
      'form.workspaceRequired': 'Choose a workspace',
      'form.model': 'Model',
      'form.modelDefault': 'Use default model',
      'form.modelLoading': 'Loading models…',
      'form.modelError': 'Could not load models: {message}',
      'form.modelEmpty': 'No models are available; the DSH default model will be used.',
      'form.effort': 'Reasoning effort',
      'form.effortDefault': 'Default',
      'form.url': 'Source URL',
      'form.urlPlaceholder': 'Optional, for example: https://example.com/article',
      'form.urlHint': 'Nothing is parsed at creation. When started, the selected model reads and parses this link as the opening context.',
      'form.urlInvalid': 'Enter a valid http or https URL',
      'form.urlPrompt': 'Read and parse the content of this link and use it as background for this conversation:\n{url}\n\nRequirements:\n1. Prefer web reading tools; if the site has a matching official read-only API, dedicated skill, or public data interface, you may use it once when web reading fails.\n2. Do not probe local browsers, cookies, debugging ports, account credentials, or other sensitive local information.\n3. If the page requires login, cannot be fetched, or is empty, explain why and stop instead of trying unrelated tools repeatedly for the same link.\n4. Finish with a concise summary, then wait for my next instruction.\n5. When reading succeeds, you must write the result back to the task panel: end your reply with one standalone task panel metadata line (valid single-line JSON inside an HTML comment):\n<!-- DSH_BOARD_META {"title":"concise title up to 24 characters","summary":"short summary","priority":"none|low|medium|high","tags":["tag1","tag2"],"dueAt":"YYYY-MM-DD"} -->\n- title is required and is used to forcibly rename the current session: use the actual title of the parsed requirement, issue, bug, task, post, or article; shorten it to at most 24 characters if the original title is long; do not add any source or action prefixes or suffixes such as "read ...", "parse ...", "link digest", or "parse result", and do not wrap it in brackets.\n- summary is required, at most 90 characters; priority is optional and maps to none/low/medium/high; tags are optional, at most 5 short tags; dueAt is optional and only when the page has a clear due date (YYYY-MM-DD).',
      'form.urlDefaultTitle': 'Link digest · {host}',
      'form.prompt': 'Start instruction',
      'form.promptPlaceholder': 'Optional. Saved for later and sent when the session is started.',
      'form.promptSendHint': 'Not sent on creation; sent to the model when you click Start.',
      'form.startPromptHint': 'Only sent when started from To do; cleared after starting.',
      'form.status': 'Status',
      'form.priority': 'Priority',
      'form.due': 'Due date',
      'form.dueHint': 'Leave empty for no due date.',
      'form.tags': 'Tags',
      'form.tagsPlaceholder': 'Comma separated, for example: customer, urgent',
      'form.notes': 'Notes',
      'form.notesPlaceholder': 'Next steps, context, or items to confirm…',
      'form.scheduleAfterCreate': 'Add a scheduled run after creating',
      'form.createError': 'Could not create the session: {message}',
      'schedule.sectionTitle': 'Scheduled runs',
      'schedule.sectionHint': 'Deliver the instruction below to this session once at the selected date and time.',
      'schedule.empty': 'No scheduled runs for this session yet.',
      'schedule.add': 'Add scheduled run',
      'schedule.formTitle': 'New scheduled run',
      'schedule.prompt': 'Instruction',
      'schedule.promptPlaceholder': 'For example: Check the current progress and continue the remaining work.',
      'schedule.promptDefault': 'Check the current progress and continue the remaining work.',
      'schedule.atDate': 'Run date',
      'schedule.atTime': 'Run time',
      'schedule.timezone': 'Time zone',
      'schedule.submit': 'Add scheduled run',
      'schedule.cancel': 'Cancel',
      'schedule.requiredPrompt': 'Enter the instruction to deliver',
      'schedule.invalidDate': 'Choose a future date and time',
      'schedule.status.active': 'Active',
      'schedule.status.paused': 'Paused',
      'schedule.status.ended': 'Ended',
      'schedule.pause': 'Pause',
      'schedule.resume': 'Resume',
      'schedule.runNow': 'Run now',
      'schedule.delete': 'Delete',
      'schedule.confirmDelete': 'Confirm delete',
      'schedule.nextRun': 'Next: {time}',
      'schedule.nextRunUnknown': 'Next run time is pending',
      'schedule.lastDelivery': 'Last delivered: {time}',
      'schedule.frequency.once': 'Once',
      'schedule.frequency.after': 'Once',
      'schedule.frequency.at': 'At a specific time',
      'schedule.frequency.atTime': 'Scheduled for {time}',
      'schedule.frequency.every': 'Every {amount}',
      'schedule.frequency.daily': 'Daily at {time}',
      'schedule.frequency.weekly': 'Weekly',
      'schedule.frequency.cron': 'Cron {expression}',
      'schedule.frequency.rrule': 'Recurring rule',
      'schedule.suffix': 'scheduled',
      'schedule.manageHint': 'Full scheduled-task management is also available in the Scheduled tasks panel.',
      'schedule.loadError': 'Could not load scheduled runs: {message}',
      'notice.sessionCreated': 'Session created and added to To do',
      'notice.sessionStarted': 'Session started',
      'notice.partial': 'Session created in To do, but some steps did not finish: {details}',
      'notice.startFailed': 'Could not start the session: {message}',
      'notice.startPartial': 'Session started, but its task panel status was not saved: {message}',
      'notice.scheduleCreated': 'Scheduled run created',
      'notice.schedulePaused': 'Scheduled run paused',
      'notice.scheduleResumed': 'Scheduled run resumed',
      'notice.scheduleRun': 'Run triggered',
      'notice.schedulePending': 'This task is already running; try again later',
      'notice.scheduleDeleted': 'Scheduled run deleted',
      'notice.scheduleCreateFailed': 'Could not create the scheduled run: {message}',
      'notice.scheduleActionFailed': 'Scheduled-run action failed: {message}',
      'notice.scheduleConflict': 'This scheduled run changed elsewhere; try again',
      'notice.scheduleNotFound': 'This scheduled run no longer exists',
      'notice.statusMoved': 'Moved to “{status}”',
      'notice.statusUndone': 'Restored to “{status}”',
      'notice.undoFailed': 'Undo failed: {message}',
      'notice.countdown': 'Disappears in {seconds}s',
      'notice.metadataSaved': 'Session details saved',
      'notice.renamed': 'Session renamed',
      'notice.archived': 'Session archived',
      'notice.unarchived': 'Session unarchived',
      'notice.archiveFailed': 'Could not archive the session: {message}',
      'notice.unarchiveFailed': 'Could not unarchive the session: {message}',
      'warning.modelFailed': 'Model not applied: {message}',
      'warning.titleFailed': 'Title not set: {message}',
      'warning.promptFailed': 'Initial message not sent: {message}',
      'warning.scheduleFailed': 'Scheduled run not created: {message}',
      'warning.metadataFailed': 'Task panel details not saved: {message}',
      'time.justNow': 'just now',
      'time.minutesAgo': '{count}m ago',
      'time.hoursAgo': '{count}h ago',
      'time.daysAgo': '{count}d ago',
    }

    // ---------------------------------------------------------------------
    // Small utilities
    // ---------------------------------------------------------------------

    function cx(...parts) {
      return parts.filter(Boolean).join(' ')
    }

    function errorMessage(error) {
      if (error === null || error === undefined) return 'Unknown error'
      if (typeof error === 'string') return error
      if (typeof error.message === 'string') return error.message
      try { return JSON.stringify(error) } catch (_) { return String(error) }
    }

    function browserTimeZone() {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' } catch (_) { return 'UTC' }
    }

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    function localDateString(date) {
      return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
    }

    function localTimeString(date) {
      return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
    }

    function toLocalInput(timestamp) {
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return ''
      const date = new Date(timestamp)
      if (Number.isNaN(date.getTime())) return ''
      return `${localDateString(date)}T${localTimeString(date)}`
    }

    function fromLocalInput(value) {
      if (typeof value !== 'string' || value.length === 0) return null
      const parsed = new Date(value)
      const time = parsed.getTime()
      return Number.isFinite(time) ? time : null
    }

    function formatDateTime(timestamp, withYear) {
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return ''
      const date = new Date(timestamp)
      if (Number.isNaN(date.getTime())) return ''
      const now = new Date()
      try {
        return new Intl.DateTimeFormat(undefined, {
          ...(withYear || date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(date)
      } catch (_) {
        return date.toLocaleString()
      }
    }

    function formatDateOnly(timestamp) {
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return ''
      const date = new Date(timestamp)
      try { return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date) } catch (_) { return date.toLocaleDateString() }
    }

    function relativeTime(timestamp, t) {
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return ''
      const diff = Date.now() - timestamp
      if (diff < 60_000) return t('time.justNow')
      const minutes = Math.floor(diff / 60_000)
      if (minutes < 60) return t('time.minutesAgo', { count: minutes })
      const hours = Math.floor(minutes / 60)
      if (hours < 24) return t('time.hoursAgo', { count: hours })
      const days = Math.floor(hours / 24)
      if (days < 7) return t('time.daysAgo', { count: days })
      return formatDateOnly(timestamp)
    }

    function basenameFromPath(value) {
      if (typeof value !== 'string') return ''
      const trimmed = value.replace(/[\\/]+$/, '')
      const parts = trimmed.split(/[\\/]/)
      return parts[parts.length - 1] || ''
    }

    function truncate(value, max) {
      const text = String(value || '')
      return text.length > max ? `${text.slice(0, max - 1)}…` : text
    }

    function normalizePriority(value) {
      return PRIORITY_SET.has(value) ? value : 'none'
    }

    function normalizeSourceUrl(value) {
      if (typeof value !== 'string') return ''
      const trimmed = value.trim()
      if (trimmed === '') return ''
      try {
        const parsed = new URL(trimmed)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? trimmed : ''
      } catch (_) {
        return ''
      }
    }

    function defaultUrlTitleFor(sourceUrl, t) {
      const url = normalizeSourceUrl(sourceUrl)
      if (url === '') return ''
      try {
        return t('form.urlDefaultTitle', { host: new URL(url).hostname.replace(/^www\./i, '') })
      } catch (_) {
        return ''
      }
    }

    function siteTagFromSourceUrl(sourceUrl) {
      const url = normalizeSourceUrl(sourceUrl)
      if (url === '') return ''
      try {
        const labels = new URL(url).hostname.toLowerCase().replace(/^www\./, '').split('.').filter(label => label !== '')
        const common = new Set(['com', 'cn', 'org', 'net', 'io', 'co', 'gov', 'edu', 'm', 'mobile', 'wap'])
        const candidate = labels.find(label => !common.has(label)) || labels[0] || ''
        return truncate(candidate.replace(/[^a-z0-9_-]/g, ''), 12)
      } catch (_) {
        return ''
      }
    }

    function normalizeImportPriority(value) {
      if (typeof value !== 'string') return undefined
      const text = value.trim().toLowerCase()
      if (PRIORITY_SET.has(text)) return text
      if (/^(高|high|紧急|p0|p1|4)$/.test(text)) return 'high'
      if (/^(中|medium|p2|3)$/.test(text)) return 'medium'
      if (/^(低|low|p3|p4|1|2)$/.test(text)) return 'low'
      return undefined
    }

    function parseImportDueAt(value) {
      if (typeof value !== 'string') return undefined
      const match = value.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
      if (!match) return undefined
      const year = Number(match[1])
      const month = Number(match[2])
      const day = Number(match[3])
      const date = new Date(year, month - 1, day, 23, 59, 0, 0)
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return undefined
      return date.getTime()
    }

    function cleanImportTags(value) {
      if (!Array.isArray(value)) return []
      const seen = new Set()
      const tags = []
      for (const item of value) {
        if (typeof item !== 'string') continue
        const tag = item.trim()
        if (tag === '' || seen.has(tag)) continue
        seen.add(tag)
        tags.push(tag)
        if (tags.length >= 12) break
      }
      return tags
    }

    function mergeParsedSummaryIntoNotes(existingNotes, summary) {
      const existing = typeof existingNotes === 'string' ? existingNotes.trim() : ''
      const parsed = typeof summary === 'string' ? summary.trim() : ''
      if (parsed === '') return existing
      if (existing === '') return parsed
      if (existing.includes(parsed)) return existing
      return `${existing}\n\n${parsed}`
    }

    function normalizeStatus(value) {
      // "阻塞" was merged into "待确认"; keep old saved cards attached to the merged column.
      if (value === 'blocked') return 'review'
      return STATUS_SET.has(value) ? value : 'todo'
    }

    function normalizeCard(raw) {
      const value = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
      return {
        status: normalizeStatus(value.status),
        priority: normalizePriority(value.priority),
        dueAt: typeof value.dueAt === 'number' && Number.isFinite(value.dueAt) ? value.dueAt : null,
        tags: Array.isArray(value.tags) ? value.tags.filter(tag => typeof tag === 'string' && tag.trim() !== '').slice(0, 20) : [],
        notes: typeof value.notes === 'string' ? value.notes : '',
        sourceUrl: normalizeSourceUrl(value.sourceUrl),
        startPrompt: typeof value.startPrompt === 'string' ? value.startPrompt : '',
        startedAt: typeof value.startedAt === 'number' && Number.isFinite(value.startedAt) ? value.startedAt : 0,
        urlImportPending: value.urlImportPending === true,
        urlMetaVersion: typeof value.urlMetaVersion === 'number' && Number.isFinite(value.urlMetaVersion) ? value.urlMetaVersion : 0,
        forkedFrom: typeof value.forkedFrom === 'string' ? value.forkedFrom : '',
        updatedAt: typeof value.updatedAt === 'number' ? value.updatedAt : 0,
      }
    }

    function normalizeData(raw) {
      let value = raw
      if (typeof value === 'string') {
        try { value = JSON.parse(value) } catch (_) { value = null }
      }
      if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return { version: 1, cards: {} }
      }
      const cards = {}
      const source = value.cards !== null && typeof value.cards === 'object' && !Array.isArray(value.cards) ? value.cards : {}
      for (const [id, card] of Object.entries(source)) {
        if (typeof id === 'string' && id.length > 0) cards[id] = normalizeCard(card)
      }
      return { version: 1, cards }
    }

    function buildScheduleTiming(draft, t) {
      const date = draft.atDate || ''
      const time = draft.atTime || ''
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        return { error: t('schedule.invalidDate') }
      }
      const target = new Date(`${date}T${time}:00`).getTime()
      const validCalendarDate = Number.isFinite(target) && localDateString(new Date(target)) === date
      if (!validCalendarDate || target <= Date.now() + 2_000) return { error: t('schedule.invalidDate') }
      return { timing: { kind: 'at', at: { date, time: `${time}:00`, time_zone: browserTimeZone() } } }
    }

    function newScheduleDraft(t) {
      const tomorrow = new Date(Date.now() + 24 * 3600_000)
      return {
        prompt: t('schedule.promptDefault'),
        atDate: localDateString(tomorrow),
        atTime: '09:00',
      }
    }

    function formatEvery(seconds, t) {
      if (seconds % 3600 === 0) return t('schedule.frequency.every', { amount: `${seconds / 3600} ${t('schedule.unitHours')}` })
      if (seconds % 60 === 0) return t('schedule.frequency.every', { amount: `${seconds / 60} ${t('schedule.unitMinutes')}` })
      return t('schedule.frequency.every', { amount: `${seconds}s` })
    }

    function scheduleFrequency(record, t) {
      if (!record || typeof record !== 'object') return ''
      switch (record.kind) {
        case 'every': return formatEvery(record.everySeconds, t)
        case 'daily': return t('schedule.frequency.daily', { time: String(record.time || '').slice(0, 5) })
        case 'weekly': return t('schedule.frequency.weekly')
        case 'cron': return t('schedule.frequency.cron', { expression: record.expression || '' })
        case 'rrule': return t('schedule.frequency.rrule')
        case 'after': return t('schedule.frequency.after')
        case 'at': {
          const scheduled = record.scheduledAt ? new Date(record.scheduledAt).getTime() : NaN
          return Number.isFinite(scheduled)
            ? t('schedule.frequency.atTime', { time: formatDateTime(scheduled, true) })
            : t('schedule.frequency.at')
        }
        default: return String(record.kind || '')
      }
    }

    function scheduleTargetSessionId(record) {
      if (!record || typeof record !== 'object' || record.target === null || typeof record.target !== 'object') return undefined
      if (record.target.kind === 'session' || record.target.kind === 'new_once') return record.target.sessionId
      return undefined
    }

    function toolActivityKind(name) {
      if (name === 'read') return 'read'
      if (name === 'read_image') return 'readImage'
      if (name === 'grep' || name === 'glob' || name.endsWith('_inspect')) return 'search'
      if (name === 'write') return 'write'
      if (name === 'edit' || name === 'apply_patch') return 'edit'
      if (['bash', 'pwsh', 'exec_command', 'write_stdin'].includes(name) || name.startsWith('terminal_')) return 'commands'
      if (name === 'run_code' || name === 'cua_run_code') return 'code'
      if (name === 'web_search') return 'webSearch'
      if (name === 'web_fetch') return 'webFetch'
      if (name === 'subagent' || name.startsWith('subagent_')) return 'subagents'
      if (['todo_write', 'create_goal', 'update_goal', 'get_goal'].includes(name)) return 'plan'
      if (name === 'ask_user_question' || name === 'request_user_input') return 'questions'
      return 'tools'
    }

    function prepareReasoningText(text) {
      let value = typeof text === 'string' ? text : ''
      if (value.charAt(0) === '<') {
        const opening = '<signature>'
        if (opening.startsWith(value)) return ''
        if (value.startsWith(opening)) {
          const closing = '</signature>'
          const end = value.indexOf(closing, opening.length)
          if (end === -1) return ''
          let start = end + closing.length
          while (start < value.length) {
            if (value[start] === '\n') start += 1
            else if (value[start] === '\r' && value[start + 1] === '\n') start += 2
            else break
          }
          value = value.slice(start)
        }
      }
      const paragraphs = value.replace(/\r\n/g, '\n').split(/\n[\t ]*\n/)
        .map(part => part.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim())
        .filter(part => part !== '')
      const last = paragraphs[paragraphs.length - 1] || ''
      return last.length > 96 ? `${last.slice(0, 95).trimEnd()}…` : last
    }

    function applyReasoningStream(target, records) {
      if (!Array.isArray(records)) return
      for (const record of records) {
        if (!record || typeof record !== 'object') continue
        if (record.type === 'reasoning-chunks' && Array.isArray(record.texts)) {
          const index = typeof record.index === 'number' ? record.index : 0
          target.set(index, (target.get(index) || '') + record.texts.join(''))
          continue
        }
        if (record.type !== 'chunk' || !record.chunk || typeof record.chunk !== 'object') continue
        const chunk = record.chunk
        const index = typeof chunk.index === 'number' ? chunk.index : 0
        if (chunk.type === 'reasoning-delta' && typeof chunk.text === 'string') {
          target.set(index, (target.get(index) || '') + chunk.text)
        } else if (chunk.type === 'block-end' && chunk.block && chunk.block.type === 'reasoning' && typeof chunk.block.text === 'string') {
          target.set(index, chunk.block.text)
        }
      }
    }

    function latestReasoningText(reasoningByIndex) {
      let text = ''
      for (const value of reasoningByIndex.values()) {
        const prepared = prepareReasoningText(value)
        if (prepared !== '') text = prepared
      }
      return text
    }

    function toolActivityDetail(name, argumentsText) {
      if (typeof argumentsText !== 'string' || argumentsText === '') return ''
      let args
      try { args = JSON.parse(argumentsText) } catch (_) { return '' }
      if (args === null || typeof args !== 'object' || Array.isArray(args)) return ''
      const keys = ['file_path', 'path', 'command', 'cmd', 'pattern', 'query', 'url', 'description', 'title', 'question', 'prompt']
      for (const key of keys) {
        const value = args[key]
        if (typeof value === 'string' && value.trim() !== '') {
          const normalized = value.replace(/\s+/g, ' ').trim()
          return normalized.length > 56 ? `${normalized.slice(0, 55).trimEnd()}…` : normalized
        }
      }
      return name
    }

    function activityFromAssistantMessage(event) {
      if (!event || event.type !== 'assistant/message' || !event.data || typeof event.data !== 'object') return null
      const content = event.data.message && Array.isArray(event.data.message.content) ? event.data.message.content : []
      let latest = null
      for (const block of content) {
        if (block && block.type === 'reasoning') {
          const text = prepareReasoningText(block.text)
          if (text !== '') latest = { kind: 'reasoning', text }
        }
      }
      return latest
    }

    function activityFromAssistantAttempt(event) {
      if (!event || event.type !== 'assistant/attempt' || !event.data || typeof event.data !== 'object') return null
      const reasoning = new Map()
      applyReasoningStream(reasoning, event.data.stream)
      const text = latestReasoningText(reasoning)
      return text === '' ? null : { kind: 'reasoning', text }
    }

    function activityFromToolCall(event) {
      if (!event || event.type !== 'tool/call' || !event.data || typeof event.data !== 'object') return null
      const name = event.data.name
      if (typeof name !== 'string' || name === '') return null
      return { kind: 'tool', name, detail: toolActivityDetail(name, event.data.arguments) }
    }

    function latestActivityFromEvent(event) {
      if (!event || !event.data || typeof event.data !== 'object') return null
      if (event.type === 'assistant/message') return activityFromAssistantMessage(event)
      if (event.type === 'assistant/attempt') return activityFromAssistantAttempt(event)
      if (event.type === 'tool/call') return activityFromToolCall(event)
      return null
    }

    function latestActivityFromRecords(records) {
      if (!Array.isArray(records)) return null
      let latestTurn = -Infinity
      for (const entry of records) {
        const event = entry && entry.event ? entry.event : entry
        if (!event || !event.data || typeof event.data !== 'object') continue
        const turn = event.data.turn
        if (typeof turn !== 'number') continue
        if (['turn/start', 'assistant/message', 'assistant/attempt', 'tool/call'].includes(event.type) && turn > latestTurn) {
          latestTurn = turn
        }
      }
      if (!Number.isFinite(latestTurn)) return null
      let latest = null
      for (const entry of records) {
        const event = entry && entry.event ? entry.event : entry
        if (!event || !event.data || typeof event.data !== 'object' || event.data.turn !== latestTurn) continue
        const candidate = latestActivityFromEvent(event)
        if (candidate !== null) latest = candidate
      }
      return latest
    }

    function sameActivityItem(left, right) {
      if (left === right) return true
      if (!left || !right) return false
      return left.kind === right.kind && left.text === right.text && left.name === right.name && left.detail === right.detail
    }

    function sameLiveActivity(left, right) {
      if (left === right) return true
      if (!left || !right) return false
      return left.active === right.active && left.text === right.text
    }

    function sameActivityEntry(left, right) {
      return sameActivityItem(left && left.durable, right && right.durable)
        && sameLiveActivity(left && left.live, right && right.live)
    }

    function formatActivityItem(item, t) {
      if (!item) return t('activity.thinking')
      if (item.kind === 'reasoning') {
        return `${t('activity.reasoningPrefix')} · ${item.text || t('activity.thinking')}`
      }
      const label = t(`activity.${toolActivityKind(item.name)}`)
      return item.detail && item.detail !== item.name ? `${label} · ${item.detail}` : `${label} · ${item.name}`
    }

    function finalAssistantTextFromRecords(records, startedAt, allowFallback) {
      if (!Array.isArray(records)) return null
      const minTime = typeof startedAt === 'number' && startedAt > 0 ? startedAt - 5000 : 0
      const earlier = (candidate, current) => current === null
        || candidate.time < current.time
        || (candidate.time === current.time && candidate.seq < current.seq)
      let firstAny = null
      let firstAfter = null
      for (const entry of records) {
        const event = entry && entry.event ? entry.event : entry
        if (!event || event.type !== 'turn/end' || !event.data || typeof event.data.turn !== 'number') continue
        const candidate = { turn: event.data.turn, time: event.time || 0, seq: event.seq || 0 }
        if (earlier(candidate, firstAny)) firstAny = candidate
        if (candidate.time >= minTime && earlier(candidate, firstAfter)) firstAfter = candidate
      }
      const completedTurn = firstAfter || (allowFallback === true ? firstAny : null)
      if (completedTurn === null) return null
      let lastText = ''
      for (const entry of records) {
        const event = entry && entry.event ? entry.event : entry
        if (!event || event.type !== 'assistant/message' || !event.data || event.data.turn !== completedTurn.turn) continue
        const content = event.data.message && Array.isArray(event.data.message.content) ? event.data.message.content : []
        const text = content.filter(block => block && block.type === 'text' && typeof block.text === 'string')
          .map(block => block.text)
          .join('\n')
          .trim()
        if (text !== '') lastText = text
      }
      return lastText
    }

    function cleanParsedTitle(value) {
      let title = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
      if (title === '') return ''
      title = title.replace(/^【\s*(?:读取|解析|查看|分析|抓取|打开|获取)[^】]*】\s*/, '')
      const bracket = title.match(/[「【《\[（(]\s*([^」】》\]）)]+?)\s*[」】》\]）)]/)
      if (bracket && bracket[1]) title = bracket[1].trim()
      title = title.replace(/^(?:读取|解析|查看|分析|抓取|打开|获取)\s*/, '')
      title = title.replace(/^[A-Za-z][A-Za-z0-9._-]*\s*(?=(?:需求|问题|缺陷|任务|工作项|帖子|文章|页面|链接))/, '')
      title = title.replace(/^(?:需求|问题|缺陷|任务|工作项|帖子|文章|页面|链接)\s*[：:·\-]?\s*/, '')
      title = title.replace(/^[「【《\[（(]+|[」】》\]）)]+$/g, '').trim()
      title = title.replace(/[（(](?:读取|解析|摘要)[^）)]*[）)]$/, '').trim()
      if (/^(?:读取|解析)(?:[A-Za-z][A-Za-z0-9._-]*)?(?:需求|问题|缺陷|任务|帖子|文章|链接)?$/.test(title)) return ''
      return truncate(title, 24)
    }

    function parseUrlImportResult(text, sourceUrl) {
      const raw = typeof text === 'string' ? text : ''
      let title = ''
      let summary = ''
      let priority
      let tags
      let dueAt
      const metaMatch = raw.match(/<!--\s*DSH_BOARD_META\s*([\s\S]*?)-->/i)
      if (metaMatch) {
        try {
          const meta = JSON.parse(metaMatch[1].trim())
          if (meta && typeof meta === 'object') {
            if (typeof meta.title === 'string') title = meta.title.trim()
            if (typeof meta.summary === 'string') summary = meta.summary.trim()
            priority = normalizeImportPriority(meta.priority)
            tags = cleanImportTags(meta.tags)
            dueAt = parseImportDueAt(meta.dueAt)
          }
        } catch (_) { /* fall back to readable text extraction */ }
      }
      const clean = raw.replace(/<!--\s*DSH_BOARD_META\s*[\s\S]*?-->/gi, '').trim()
      if (title === '') {
        const demand = clean.match(/需求[「《"]([^」》"\n]{1,40})[」》"]/)
        if (demand) title = demand[1]
      }
      if (title === '') {
        const labelled = clean.match(/标题[：:]\s*\*{0,2}([^\n*]{1,40})\*{0,2}/)
        if (labelled) title = labelled[1].trim()
      }
      if (title === '') {
        const tableTitle = clean.match(/^\s*\|\s*标题\s*\|\s*([^|\n]+?)\s*\|/m)
        if (tableTitle) title = tableTitle[1].replace(/[*_`]/g, '').trim()
      }
      if (title === '') {
        const heading = clean.match(/^#{1,6}\s+(.+)$/m)
        if (heading) {
          const candidate = heading[1].replace(/^解析结果[:：]\s*/, '').trim()
          if (!/^(?:读取过程|读取结果|内容摘要|摘要|解析结果|总结|处理过程|分析过程|结果)$/.test(candidate)) {
            title = candidate
          }
        }
      }
      if (priority === undefined) {
        const priorityMatch = clean.match(/^\s*\|?\s*优先级\s*(?:[：:]|\|)\s*([^|\n]+?)\s*\|?\s*$/m)
        if (priorityMatch) priority = normalizeImportPriority(priorityMatch[1])
      }
      if (dueAt === undefined) {
        const dueMatch = clean.match(/^\s*\|?\s*截止日期\s*(?:[：:]|\|)\s*(\d{4}-\d{1,2}-\d{1,2})/m)
        if (dueMatch) dueAt = parseImportDueAt(dueMatch[1])
      }
      if (summary === '') {
        summary = clean
          .replace(/```[\s\S]*?```/g, ' ')
          .replace(/^\s*#{1,6}\s+.*$/gm, ' ')
          .replace(/^\s*\|.*\|\s*$/gm, ' ')
          .replace(/[*_`>#]/g, '')
          .replace(/\s+/g, ' ')
          .replace(/\s+([，。；：、！？）】」》])/g, '$1')
          .replace(/([（【「《])\s+/g, '$1')
          .trim()
      }
      const cleanTitle = cleanParsedTitle(title)
      if (tags === undefined || tags.length === 0) {
        const derived = []
        const siteTag = siteTagFromSourceUrl(sourceUrl)
        if (siteTag !== '') derived.push(siteTag)
        if (cleanTitle !== '' && cleanTitle.length <= 6 && !derived.includes(cleanTitle)) derived.push(cleanTitle)
        tags = derived
      }
      return {
        title: cleanTitle,
        summary: truncate(summary.replace(/\s+/g, ' ').trim(), 160),
        priority,
        tags,
        dueAt,
      }
    }

    function deriveCardModel(session, record, workspace) {
      const meta = record || {}
      const hasMeta = record !== undefined && record !== null
      // "进行中" is a business status; the page automatically moves a card here
      // when its DSH session starts running (see the autoDoing effect below).
      // Historical sessions without board metadata start in "完成"; the user drags
      // the ones that still need attention into their actual columns.
      const status = hasMeta ? normalizeStatus(meta.status) : 'done'
      const priority = normalizePriority(meta.priority)
      const dueAt = typeof meta.dueAt === 'number' && Number.isFinite(meta.dueAt) ? meta.dueAt : null
      const tags = Array.isArray(meta.tags) ? meta.tags : []
      const notes = typeof meta.notes === 'string' ? meta.notes : ''
      const sourceUrl = normalizeSourceUrl(meta.sourceUrl)
      const startPrompt = typeof meta.startPrompt === 'string' ? meta.startPrompt : ''
      const startedAt = typeof meta.startedAt === 'number' && Number.isFinite(meta.startedAt) ? meta.startedAt : 0
      const urlImportPending = meta.urlImportPending === true
      // The DSH session title is the single source of truth so external/manual
      // renames in DSH are always reflected on the card.
      const title = session.displayTitle || session.title || session.id
      const workspaceTitle = workspace && typeof workspace.title === 'string' && workspace.title.length > 0
        ? workspace.title
        : (basenameFromPath(session.cwd) || '')
      return {
        id: session.id,
        session,
        title,
        workspaceTitle,
        workspacePath: workspace ? workspace.path : (session.cwd || ''),
        status,
        priority,
        dueAt,
        tags,
        notes,
        sourceUrl,
        startPrompt,
        startedAt,
        urlImportPending,
        updatedAt: typeof session.updatedAt === 'number' ? session.updatedAt : 0,
        running: Boolean(session.running),
        hasMeta,
        schedules: [],
      }
    }

    // ---------------------------------------------------------------------
    // Board metadata store, persisted outside the plugin in DSH storage and
    // read through the authenticated same-origin board route
    // ---------------------------------------------------------------------

    function createBoardStore(ctx, t) {
      let snapshot = {
        loading: true,
        ready: false,
        saving: false,
        error: null,
        data: { version: 1, cards: {} },
        source: 'storage',
      }
      const listeners = new Set()
      let loadPromise = null
      let writing = false
      let pending = null
      let waiters = []
      let revision = 0

      const publish = (patch) => {
        snapshot = { ...snapshot, ...patch }
        for (const listener of listeners) listener()
      }

      function boardRouteUrl() {
        const base = typeof document !== 'undefined' && document.baseURI ? document.baseURI : undefined
        return base === undefined ? BOARD_API_ROUTE : new URL(BOARD_API_ROUTE, base).href
      }

      function pageFetch(input, init) {
        const scope = typeof window !== 'undefined' ? window : globalThis
        const transport = scope.__DSH_TRANSPORT__
        if (transport && typeof transport.fetch === 'function') return transport.fetch(input, init)
        if (typeof scope.fetch !== 'function') throw new Error(t('board.invalidResponse'))
        return scope.fetch(input, init)
      }

      async function requestBoard(method, body) {
        const init = {
          method,
          credentials: 'same-origin',
          cache: 'no-store',
          headers: { accept: 'application/json' },
        }
        if (body !== undefined) {
          init.headers['content-type'] = 'application/json'
          init.body = JSON.stringify(body)
        }
        const response = await pageFetch(boardRouteUrl(), init)
        let payload = null
        try { payload = await response.json() } catch (_) { payload = null }
        if (!response.ok) {
          const detail = payload && payload.error && typeof payload.error === 'object' ? payload.error : null
          const failure = new Error(detail && detail.message ? String(detail.message) : `HTTP ${response.status}`)
          if (detail && typeof detail.code === 'string') failure.code = detail.code
          failure.status = response.status
          throw failure
        }
        if (payload === null || typeof payload !== 'object' || payload.board === null || typeof payload.board !== 'object') {
          throw new Error(t('board.invalidResponse'))
        }
        return payload
      }

      async function writeData(data) {
        const result = await requestBoard('POST', { board: data, revision })
        if (typeof result.revision !== 'number' || !Number.isInteger(result.revision)) {
          throw new Error(t('board.invalidResponse'))
        }
        revision = result.revision
      }

      async function reloadAfterConflict() {
        const state = await requestBoard('GET')
        if (typeof state.revision === 'number' && Number.isInteger(state.revision)) revision = state.revision
        publish({ data: normalizeData(state.board), source: 'storage' })
      }

      function enqueue(next) {
        pending = next
        return new Promise((resolve, reject) => {
          waiters.push({ resolve, reject })
          if (writing) return
          writing = true
          publish({ saving: true })
          void (async () => {
            while (pending !== null) {
              const data = pending
              pending = null
              const batch = waiters
              waiters = []
              try {
                await writeData(data)
              } catch (error) {
                pending = null
                const dropped = waiters
                waiters = []
                writing = false
                let message = errorMessage(error)
                if (error && error.code === 'dsh-task-board/conflict') {
                  try { await reloadAfterConflict() } catch (_) { /* keep the conflict visible */ }
                  message = t('board.conflict')
                }
                publish({ saving: false, error: message })
                const rejection = error instanceof Error ? error : new Error(message)
                rejection.message = message
                for (const waiter of batch) waiter.reject(rejection)
                for (const waiter of dropped) waiter.reject(rejection)
                return
              }
              for (const waiter of batch) waiter.resolve(data)
              publish({ error: null })
            }
            writing = false
            publish({ saving: false })
          })()
        })
      }

      function ensureLoaded() {
        if (snapshot.ready) return Promise.resolve()
        if (loadPromise !== null) return loadPromise
        publish({ loading: true, error: null })
        loadPromise = (async () => {
          try {
            const state = await requestBoard('GET')
            revision = typeof state.revision === 'number' && Number.isInteger(state.revision) ? state.revision : 0
            publish({ loading: false, ready: true, data: normalizeData(state.board), source: 'storage', error: null })
          } catch (error) {
            publish({ loading: false, error: errorMessage(error) })
          } finally {
            loadPromise = null
          }
        })()
        return loadPromise
      }

      async function updateCard(id, patch) {
        if (!snapshot.ready) {
          await ensureLoaded()
          if (!snapshot.ready) throw new Error(snapshot.error || t('board.loadError', { message: '' }))
        }
        const previous = snapshot.data.cards[id] || normalizeCard({})
        const nextCard = { ...previous, ...patch, updatedAt: Date.now() }
        if (patch.dueAt === undefined) nextCard.dueAt = previous.dueAt
        const nextData = {
          ...snapshot.data,
          cards: { ...snapshot.data.cards, [id]: nextCard },
        }
        publish({ data: nextData, error: null })
        return enqueue(nextData)
      }

      function retrySave() {
        if (!snapshot.ready) return Promise.reject(new Error(t('board.loadError', { message: '' })))
        return enqueue(snapshot.data)
      }

      return {
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        ensureLoaded,
        retryLoad() {
          snapshot = { ...snapshot, ready: false, error: null }
          return ensureLoaded()
        },
        updateCard,
        retrySave,
      }
    }

    // ---------------------------------------------------------------------
    // Inline SVG glyphs
    // ---------------------------------------------------------------------

    function BoardIcon({ size }) {
      return h('svg', {
        width: size || 20, height: size || 20, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true,
      },
      h('rect', { x: 3, y: 4, width: 5, height: 16, rx: 1.5, stroke: 'currentColor', strokeWidth: 1.6 }),
      h('rect', { x: 9.5, y: 4, width: 5, height: 16, rx: 1.5, stroke: 'currentColor', strokeWidth: 1.6 }),
      h('rect', { x: 16, y: 4, width: 5, height: 16, rx: 1.5, stroke: 'currentColor', strokeWidth: 1.6 }),
      h('rect', { x: 4.8, y: 7, width: 1.4, height: 4, rx: 0.7, fill: 'currentColor' }),
      h('rect', { x: 11.3, y: 11, width: 1.4, height: 4, rx: 0.7, fill: 'currentColor' }),
      h('rect', { x: 17.8, y: 7, width: 1.4, height: 4, rx: 0.7, fill: 'currentColor' }))
    }

    const GLYPHS = {
      plus: [['path', { d: 'M12 5v14M5 12h14' }]],
      close: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
      refresh: [['path', { d: 'M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6' }]],
      search: [['circle', { cx: 11, cy: 11, r: 6.5 }], ['path', { d: 'M16 16l4.5 4.5' }]],
      calendar: [['rect', { x: 4, y: 5, width: 16, height: 15, rx: 2.5 }], ['path', { d: 'M8 3v4M16 3v4M4 10h16' }]],
      clock: [['circle', { cx: 12, cy: 12, r: 8 }], ['path', { d: 'M12 7.5V12l3 2' }]],
      edit: [['path', { d: 'M4 20l4.2-1 10.3-10.3-3.2-3.2L5 15.8 4 20zM13.7 7l3.3 3.3' }]],
      external: [['path', { d: 'M14 4h6v6M20 4l-9 9M10 5H5v14h14v-5' }]],
      play: [['path', { d: 'M7 4.5l12 7.5-12 7.5v-15z' }]],
      pause: [['path', { d: 'M8 5v14M16 5v14' }]],
      trash: [['path', { d: 'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5' }]],
      grip: [['circle', { cx: 9, cy: 7, r: 1 }], ['circle', { cx: 15, cy: 7, r: 1 }], ['circle', { cx: 9, cy: 12, r: 1 }], ['circle', { cx: 15, cy: 12, r: 1 }], ['circle', { cx: 9, cy: 17, r: 1 }], ['circle', { cx: 15, cy: 17, r: 1 }]],
      tag: [['path', { d: 'M3.5 11.5V4.5h7l9.5 9.5-7 7-9.5-9.5z' }], ['circle', { cx: 7.5, cy: 8.5, r: 1 }]],
      note: [['path', { d: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5' }]],
      check: [['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }]],
      alert: [['path', { d: 'M12 4l9 16H3L12 4z' }], ['path', { d: 'M12 10v4M12 17h.01' }]],
      arrow: [['path', { d: 'M5 12h14M13 6l6 6-6 6' }]],
      terminal: [['path', { d: 'M4 7l4 5-4 5M11 17h9' }]],
      rename: [['path', { d: 'M5 6h14M9 6v13M7 19h4M14 11h6M14 15h6' }]],
      archive: [['rect', { x: 3.5, y: 4, width: 17, height: 4, rx: 1 }], ['path', { d: 'M5 8v11h14V8M12 10v5M9.5 12.5L12 15l2.5-2.5' }]],
      unarchive: [['rect', { x: 3.5, y: 4, width: 17, height: 4, rx: 1 }], ['path', { d: 'M5 8v11h14V8M12 16v-5M9.5 12.5L12 10l2.5 2.5' }]],
      empty: [['rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 3 }], ['path', { d: 'M8 10h8M8 14h5' }]],
    }

    function Glyph({ name, size }) {
      const shapes = GLYPHS[name] || []
      return h('svg', {
        width: size || 16, height: size || 16, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      }, shapes.map((entry, index) => h(entry[0], { key: index, ...entry[1] })))
    }

    function Button({ variant, size, icon, children, className, ...rest }) {
      return h('button', {
        type: 'button',
        ...rest,
        className: cx('sb-btn', variant ? `sb-btn-${variant}` : '', size ? `sb-btn-${size}` : '', className),
      }, icon ? h(Glyph, { name: icon, size: size === 'sm' ? 14 : 16 }) : null, children)
    }

    function IconButton({ icon, label, tone, className, ...rest }) {
      return h('button', {
        type: 'button',
        'aria-label': label,
        title: label,
        ...rest,
        className: cx('sb-icon-btn', tone === 'danger' ? 'sb-icon-btn-danger' : '', className),
      }, h(Glyph, { name: icon, size: 16 }))
    }

    // ---------------------------------------------------------------------
    // Shared UI pieces
    // ---------------------------------------------------------------------

    function Modal({ title, subtitle, size, busy, onClose, footer, children, t }) {
      const dialogRef = useRef(null)
      const busyRef = useRef(busy)
      const closeRef = useRef(onClose)
      busyRef.current = busy
      closeRef.current = onClose
      useEffect(() => {
        const previous = document.activeElement
        const onKeyDown = (event) => {
          const dialog = dialogRef.current
          if (event.key === 'Tab' && dialog !== null) {
            const focusable = Array.from(dialog.querySelectorAll(
              'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ))
            if (focusable.length === 0) {
              event.preventDefault()
              return
            }
            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            const active = document.activeElement
            if (event.shiftKey) {
              if (active === first || !dialog.contains(active)) {
                event.preventDefault()
                last.focus()
              }
            } else if (active === last || !dialog.contains(active)) {
              event.preventDefault()
              first.focus()
            }
          }
          if (event.key === 'Escape' && !busyRef.current) {
            event.preventDefault()
            closeRef.current()
          }
        }
        document.addEventListener('keydown', onKeyDown)
        const timer = window.setTimeout(() => {
          const dialog = dialogRef.current
          if (dialog === null) return
          const body = dialog.querySelector('.sb-modal-body')
          const field = body !== null ? body.querySelector('input, textarea, select, button:not([disabled])') : null
          const focusable = field !== null ? field : dialog.querySelector('button:not([disabled])')
          if (focusable !== null && !busyRef.current) focusable.focus()
        }, 0)
        return () => {
          document.removeEventListener('keydown', onKeyDown)
          window.clearTimeout(timer)
          if (previous !== null && typeof previous.focus === 'function') previous.focus()
        }
      }, [])
      return h('div', {
        className: 'sb-overlay',
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onClose() },
      }, h('div', {
        ref: dialogRef,
        className: cx('sb-modal', size === 'wide' ? 'sb-modal-wide' : ''),
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': title,
      },
      h('header', { className: 'sb-modal-head' },
        h('div', { className: 'sb-modal-heading' },
          h('h2', null, title),
          subtitle ? h('p', null, subtitle) : null),
        h(IconButton, { icon: 'close', label: t('action.close'), onClick: () => { if (!busy) onClose() }, disabled: busy })),
      h('div', { className: 'sb-modal-body' }, children),
      footer ? h('footer', { className: 'sb-modal-foot' }, footer) : null))
    }

    function Field({ label, hint, children, error }) {
      return h('label', { className: cx('sb-field', error ? 'sb-field-error' : '') },
        h('span', { className: 'sb-field-label' }, label),
        children,
        hint ? h('span', { className: 'sb-field-hint' }, hint) : null)
    }

    function Notice({ notice, t, onDismiss, action, className }) {
      if (!notice) return null
      return h('div', {
        className: cx('sb-notice', `sb-notice-${notice.tone || 'info'}`, className),
        role: notice.tone === 'error' ? 'alert' : 'status',
      },
      h('span', { className: 'sb-notice-icon' }, h(Glyph, { name: notice.tone === 'success' ? 'check' : notice.tone === 'warn' || notice.tone === 'error' ? 'alert' : 'note', size: 15 })),
      h('span', { className: 'sb-notice-text' }, notice.text),
      action || null,
      h(IconButton, { icon: 'close', label: t('action.close'), className: 'sb-notice-close', onClick: onDismiss }))
    }

    function Checkbox({ checked, onChange, children }) {
      return h('label', { className: 'sb-checkbox' },
        h('input', { type: 'checkbox', checked, onChange: (event) => onChange(event.target.checked) }),
        h('span', null, children))
    }

    function useBoardStore(store) {
      const [snapshot, setSnapshot] = useState(() => store.getSnapshot())
      useEffect(() => {
        setSnapshot(store.getSnapshot())
        const unsubscribe = store.subscribe(() => setSnapshot(store.getSnapshot()))
        store.ensureLoaded()
        return unsubscribe
      }, [store])
      return snapshot
    }

    // ---------------------------------------------------------------------
    // Schedule editor and card schedule list
    // ---------------------------------------------------------------------

    function ScheduleFields({ draft, onChange, t }) {
      const set = (field) => (event) => onChange({ ...draft, [field]: event.target.value })
      return h('div', { className: 'sb-schedule-fields' },
        h('label', { className: 'sb-field' },
          h('span', { className: 'sb-field-label' }, t('schedule.prompt')),
          h('textarea', {
            className: 'sb-textarea',
            rows: 3,
            value: draft.prompt,
            placeholder: t('schedule.promptPlaceholder'),
            onChange: set('prompt'),
          })),
        h('div', { className: 'sb-inline-fields' },
          h('label', { className: 'sb-field' },
            h('span', { className: 'sb-field-label' }, t('schedule.atDate')),
            h('input', { className: 'sb-input', type: 'date', value: draft.atDate, onChange: set('atDate') })),
          h('label', { className: 'sb-field' },
            h('span', { className: 'sb-field-label' }, t('schedule.atTime')),
            h('input', { className: 'sb-input', type: 'time', value: draft.atTime, onChange: set('atTime') }))),
        h('p', { className: 'sb-field-hint' }, `${t('schedule.timezone')}: ${browserTimeZone()}`))
    }

    function CardScheduleList({ schedules, t, busyId, confirmId, onConfirmId, onToggle, onRun, onDelete }) {
      if (schedules.length === 0) return h('p', { className: 'sb-muted' }, t('schedule.empty'))
      return h('ul', { className: 'sb-schedule-list' },
        schedules.map((task) => {
          const active = task.status === 'active'
          const next = task.scheduledAt ? new Date(task.scheduledAt).getTime() : NaN
          const last = task.lastDelivery && task.lastDelivery.deliveredAt ? new Date(task.lastDelivery.deliveredAt).getTime() : NaN
          const busy = busyId !== null
          return h('li', { key: task.id, className: cx('sb-schedule-item', !active && 'sb-schedule-item-muted') },
            h('div', { className: 'sb-schedule-main' },
              h('div', { className: 'sb-schedule-top' },
                h('strong', null, task.title || ''),
                h('span', { className: `sb-schedule-status sb-schedule-status--${task.status}` }, t(`schedule.status.${task.status}`))),
              h('div', { className: 'sb-schedule-meta' },
                h('span', null, scheduleFrequency(task, t)),
                active
                  ? h('span', null, Number.isFinite(next) ? t('schedule.nextRun', { time: formatDateTime(next, true) }) : t('schedule.nextRunUnknown'))
                  : (Number.isFinite(last) ? h('span', null, t('schedule.lastDelivery', { time: formatDateTime(last, true) })) : null))),
            h('div', { className: 'sb-schedule-actions' },
              active
                ? h(Button, { size: 'sm', variant: 'ghost', icon: 'pause', disabled: busy, onClick: () => onToggle(task) }, t('schedule.pause'))
                : (task.status === 'paused' ? h(Button, { size: 'sm', variant: 'ghost', icon: 'play', disabled: busy, onClick: () => onToggle(task) }, t('schedule.resume')) : null),
              h(Button, { size: 'sm', variant: 'ghost', icon: 'play', disabled: busy || task.status === 'ended', onClick: () => onRun(task) }, t('schedule.runNow')),
              confirmId === task.id
                ? h(Button, { size: 'sm', variant: 'danger', disabled: busy, onClick: () => { onConfirmId(null); onDelete(task) } }, t('schedule.confirmDelete'))
                : h(Button, { size: 'sm', variant: 'ghost', icon: 'trash', disabled: busy, onClick: () => onConfirmId(task.id) }, t('schedule.delete')),
              confirmId === task.id
                ? h(Button, { size: 'sm', variant: 'ghost', disabled: busy, onClick: () => onConfirmId(null) }, t('action.cancel'))
                : null))
        }))
    }

    // ---------------------------------------------------------------------
    // New-session dialog
    // ---------------------------------------------------------------------

    function NewSessionModal({ t, workspaces, onClose, onCreate, loadModels }) {
      const [title, setTitle] = useState('')
      const [workspaceId, setWorkspaceId] = useState(() => workspaces.items[0]?.workspaceId || '')
      const [modelKey, setModelKey] = useState('')
      const [effort, setEffort] = useState('')
      const [sourceUrl, setSourceUrl] = useState('')
      const [prompt, setPrompt] = useState('')
      const [priority, setPriority] = useState('none')
      const [scheduleOn, setScheduleOn] = useState(false)
      const [scheduleDraft, setScheduleDraft] = useState(() => newScheduleDraft(t))
      const [catalogState, setCatalogState] = useState({ status: 'loading', catalog: null, error: null })
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)

      const loadCatalog = useCallback(async () => {
        setCatalogState({ status: 'loading', catalog: null, error: null })
        try {
          const catalog = await loadModels()
          setCatalogState({ status: 'ready', catalog, error: null })
        } catch (loadError) {
          setCatalogState({ status: 'error', catalog: null, error: errorMessage(loadError) })
        }
      }, [loadModels])

      useEffect(() => { void loadCatalog() }, [loadCatalog])

      useEffect(() => {
        if (!workspaceId && workspaces.items.length > 0) setWorkspaceId(workspaces.items[0].workspaceId)
      }, [workspaces.items, workspaceId])

      const models = useMemo(() => {
        const catalog = catalogState.catalog
        if (!catalog || !Array.isArray(catalog.groups)) return []
        const rows = []
        for (const group of catalog.groups) {
          for (const model of group.models || []) {
            rows.push({
              key: `${group.id}::${model.id}`,
              provider: group.id,
              providerName: group.name || group.id,
              model: model.id,
              name: model.name || model.id,
              reasoning: model.reasoning || null,
            })
          }
        }
        return rows
      }, [catalogState.catalog])

      const selectedModel = useMemo(() => models.find(item => item.key === modelKey) || null, [models, modelKey])
      const efforts = selectedModel && selectedModel.reasoning && Array.isArray(selectedModel.reasoning.efforts) ? selectedModel.reasoning.efforts : []

      async function submit() {
        if (busy) return
        setError(null)
        if (!workspaceId) {
          setError(t('form.workspaceRequired'))
          return
        }
        const urlValue = sourceUrl.trim()
        if (urlValue !== '') {
          let parsedUrl = null
          try { parsedUrl = new URL(urlValue) } catch (_) { parsedUrl = null }
          if (parsedUrl === null || (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:')) {
            setError(t('form.urlInvalid'))
            return
          }
        }
        let schedule = null
        if (scheduleOn) {
          const schedulePrompt = (scheduleDraft.prompt || '').trim()
          if (schedulePrompt === '') {
            setError(t('schedule.requiredPrompt'))
            return
          }
          const built = buildScheduleTiming(scheduleDraft, t)
          if (built.error) {
            setError(built.error)
            return
          }
          schedule = { prompt: schedulePrompt, timing: built.timing }
        }
        setBusy(true)
        try {
          const result = await onCreate({
            title: title.trim(),
            workspaceId,
            model: selectedModel
              ? { provider: selectedModel.provider, model: selectedModel.model, ...(effort ? { reasoningEffort: effort } : {}) }
              : null,
            prompt: prompt.trim(),
            sourceUrl: urlValue,
            priority,
            schedule,
          })
          if (!result.ok) {
            setError(t('form.createError', { message: result.error || 'Unknown error' }))
            setBusy(false)
            return
          }
          onClose(result)
        } catch (createError) {
          setError(t('form.createError', { message: errorMessage(createError) }))
          setBusy(false)
        }
      }

      const modelDisabled = catalogState.status === 'loading' || models.length === 0
      return h(Modal, {
        title: t('modal.newTitle'),
        subtitle: t('modal.newSubtitle'),
        size: 'wide',
        busy,
        onClose,
        t,
        footer: h(React.Fragment, null,
          h('div', { className: 'sb-foot-note' }, prompt.trim() !== '' ? t('form.promptSendHint') : ''),
          h('div', { className: 'sb-foot-actions' },
            h(Button, { variant: 'ghost', onClick: onClose, disabled: busy }, t('action.cancel')),
            h(Button, { variant: 'primary', onClick: () => { void submit() }, disabled: busy || !workspaceId }, busy ? t('action.creating') : t('action.create')))),
      },
      h('div', { className: 'sb-form-stack' },
        error ? h('div', { className: 'sb-inline-error', role: 'alert' }, error) : null,
        h('div', { className: 'sb-grid-2' },
          h(Field, { label: t('form.title') },
            h('input', { className: 'sb-input', type: 'text', value: title, maxLength: 120, placeholder: t('form.titlePlaceholder'), onChange: (event) => setTitle(event.target.value) })),
          h(Field, { label: t('form.workspace'), hint: workspaces.items.length === 0 ? t('form.noWorkspace') : t('form.workspaceHint') },
            h('select', { className: 'sb-select', value: workspaceId, disabled: workspaces.items.length === 0, onChange: (event) => setWorkspaceId(event.target.value) },
              workspaces.items.length === 0 ? h('option', { value: '' }, t('form.noWorkspace')) : null,
              workspaces.items.map((workspace) => h('option', { key: workspace.workspaceId, value: workspace.workspaceId }, workspace.title || workspace.path))))),
        h('div', { className: 'sb-grid-2' },
          h(Field, {
            label: t('form.model'),
            hint: catalogState.status === 'loading'
              ? t('form.modelLoading')
              : (catalogState.status === 'error'
                ? t('form.modelError', { message: catalogState.error })
                : (models.length === 0 ? t('form.modelEmpty') : null)),
          },
          h('select', {
            className: 'sb-select',
            value: modelKey,
            disabled: modelDisabled,
            onChange: (event) => {
              const nextKey = event.target.value
              setModelKey(nextKey)
              const next = models.find(item => item.key === nextKey)
              const catalogDefault = catalogState.catalog ? catalogState.catalog.default : null
              const explicitDefault = catalogDefault && next && catalogDefault.provider === next.provider && catalogDefault.model === next.model
                ? (catalogDefault.reasoningEffort || '')
                : ''
              const fallback = next && next.reasoning && next.reasoning.defaultEffort ? next.reasoning.defaultEffort : ''
              setEffort(explicitDefault || fallback)
            },
          },
          h('option', { value: '' }, t('form.modelDefault')),
          models.map((item) => h('option', { key: item.key, value: item.key }, `${item.providerName} · ${item.name}`)))),
          h(Field, { label: t('form.effort') },
            h('select', { className: 'sb-select', value: effort, disabled: efforts.length === 0, onChange: (event) => setEffort(event.target.value) },
              h('option', { value: '' }, t('form.effortDefault')),
              efforts.map((item) => h('option', { key: item.id, value: item.id }, item.name || item.id))))),
        catalogState.status === 'error'
          ? h('div', { className: 'sb-inline-actions' }, h(Button, { size: 'sm', variant: 'ghost', icon: 'refresh', onClick: () => { void loadCatalog() } }, t('action.retry')))
          : null,
        h(Field, { label: t('form.url'), hint: t('form.urlHint') },
          h('input', {
            className: 'sb-input',
            type: 'url',
            value: sourceUrl,
            placeholder: t('form.urlPlaceholder'),
            spellCheck: false,
            autoCapitalize: 'off',
            autoCorrect: 'off',
            onChange: (event) => setSourceUrl(event.target.value),
          })),
        h(Field, { label: t('form.prompt') },
          h('textarea', { className: 'sb-textarea', rows: 3, value: prompt, placeholder: t('form.promptPlaceholder'), onChange: (event) => setPrompt(event.target.value) })),
        h(Field, { label: t('form.priority') },
          h('select', { className: 'sb-select', value: priority, onChange: (event) => setPriority(event.target.value) },
            PRIORITIES.map((item) => h('option', { key: item, value: item }, t(`priority.${item}`))))),
        h('div', { className: 'sb-checkbox-row' },
          h(Checkbox, { checked: scheduleOn, onChange: setScheduleOn }, t('form.scheduleAfterCreate'))),
        scheduleOn
          ? h('section', { className: 'sb-section-box' },
            h('h3', null, t('schedule.formTitle')),
            h('p', { className: 'sb-muted' }, t('schedule.sectionHint')),
            h(ScheduleFields, { draft: scheduleDraft, onChange: setScheduleDraft, t }))
          : null))
    }

    // ---------------------------------------------------------------------
    // Rename dialog
    // ---------------------------------------------------------------------

    function RenameSessionModal({ t, card, onClose, onRename }) {
      const [title, setTitle] = useState(card.title)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)

      async function submit() {
        if (busy) return
        setError(null)
        const nextTitle = title.trim()
        if (nextTitle === '') {
          setError(t('form.titleRequired'))
          return
        }
        if (nextTitle === card.title) {
          onClose()
          return
        }
        setBusy(true)
        try {
          const result = await onRename(card.id, nextTitle)
          if (!result.ok) {
            setError(result.error || 'Unknown error')
            setBusy(false)
            return
          }
          onClose(result.title || nextTitle)
        } catch (renameError) {
          setError(errorMessage(renameError))
          setBusy(false)
        }
      }

      const footer = h(React.Fragment, null,
        h('div', { className: 'sb-foot-note' }, card.id),
        h('div', { className: 'sb-foot-actions' },
          h(Button, { variant: 'ghost', onClick: () => onClose(), disabled: busy }, t('action.cancel')),
          h(Button, { variant: 'primary', onClick: () => { void submit() }, disabled: busy }, busy ? t('action.saving') : t('action.save'))))

      return h(Modal, {
        title: t('modal.renameTitle'),
        subtitle: t('modal.renameSubtitle'),
        busy,
        onClose,
        t,
        footer,
      },
      h('div', { className: 'sb-form-stack' },
        error ? h('div', { className: 'sb-inline-error', role: 'alert' }, error) : null,
        h(Field, { label: t('form.title') },
          h('input', {
            className: 'sb-input',
            type: 'text',
            value: title,
            maxLength: 120,
            placeholder: t('form.titlePlaceholder'),
            onChange: (event) => setTitle(event.target.value),
            onKeyDown: (event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                void submit()
              }
            },
          }))))
    }

    // ---------------------------------------------------------------------
    // Existing-session details dialog
    // ---------------------------------------------------------------------

    function EditSessionModal({ t, card, onClose, onRename, onSave, onLoadSchedules, onCreateSchedule, onToggleSchedule, onRunSchedule, onDeleteSchedule }) {
      const initialDue = card.dueAt !== null ? toLocalInput(card.dueAt) : ''
      const [title, setTitle] = useState(card.title)
      const [status, setStatus] = useState(card.status)
      const [priority, setPriority] = useState(card.priority)
      const [dueLocal, setDueLocal] = useState(initialDue)
      const [tags, setTags] = useState(card.tags.join(', '))
      const [notes, setNotes] = useState(card.notes)
      const [sourceUrl, setSourceUrl] = useState(card.sourceUrl || '')
      const [startPrompt, setStartPrompt] = useState(card.startPrompt || '')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)
      const [schedules, setSchedules] = useState({ status: 'loading', records: [], error: null })
      const [showScheduleForm, setShowScheduleForm] = useState(false)
      const [scheduleDraft, setScheduleDraft] = useState(() => newScheduleDraft(t))
      const [scheduleBusyId, setScheduleBusyId] = useState(null)
      const [confirmId, setConfirmId] = useState(null)
      const [scheduleNotice, setScheduleNotice] = useState(null)
      const scheduleBusyRef = useRef(false)
      const mountedRef = useRef(true)
      const loadSeqRef = useRef(0)

      useEffect(() => {
        mountedRef.current = true
        return () => { mountedRef.current = false }
      }, [])

      const loadSchedules = useCallback(async () => {
        const seq = ++loadSeqRef.current
        setSchedules((previous) => ({ ...previous, status: 'loading', error: null }))
        try {
          const records = await onLoadSchedules(card.id)
          if (!mountedRef.current || seq !== loadSeqRef.current) return
          setSchedules({ status: 'ready', records, error: null })
        } catch (loadError) {
          if (!mountedRef.current || seq !== loadSeqRef.current) return
          setSchedules({ status: 'error', records: [], error: errorMessage(loadError) })
        }
      }, [card.id, onLoadSchedules])

      useEffect(() => { void loadSchedules() }, [loadSchedules])

      async function save() {
        if (busy || scheduleBusyId !== null) return
        setError(null)
        const nextTitle = title.trim()
        if (nextTitle === '') {
          setError(t('form.titleRequired'))
          return
        }
        const parsedTags = tags.split(/[,，]/).map(item => item.trim()).filter(Boolean).slice(0, 20)
        const parsedDue = dueLocal === '' ? null : fromLocalInput(dueLocal)
        if (dueLocal !== '' && parsedDue === null) {
          setError(t('schedule.invalidDate'))
          return
        }
        const nextUrl = sourceUrl.trim()
        if (nextUrl !== '') {
          let parsedUrl = null
          try { parsedUrl = new URL(nextUrl) } catch (_) { parsedUrl = null }
          if (parsedUrl === null || (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:')) {
            setError(t('form.urlInvalid'))
            return
          }
        }
        setBusy(true)
        try {
          if (nextTitle !== card.title) {
            const renamed = await onRename(card.id, nextTitle)
            if (!renamed.ok) {
              setError(renamed.error || 'Unknown error')
              setBusy(false)
              return
            }
          }
          await onSave(card.id, {
            status,
            priority,
            dueAt: parsedDue,
            tags: parsedTags,
            notes: notes.trim(),
            sourceUrl: nextUrl,
            startPrompt: startPrompt.trim(),
          })
          onClose({ saved: true })
        } catch (saveError) {
          setError(errorMessage(saveError))
          setBusy(false)
        }
      }

      async function runScheduleOperation(token, invoke, options) {
        if (scheduleBusyRef.current) return
        scheduleBusyRef.current = true
        setScheduleBusyId(token)
        try {
          let result
          try {
            result = await invoke()
          } catch (operationError) {
            result = { ok: false, error: t(options.failureKey, { message: errorMessage(operationError) }) }
          }
          if (!mountedRef.current) return
          setScheduleNotice(result.ok ? { tone: result.tone || 'success', text: result.message } : { tone: 'error', text: result.error })
          if (result.ok && options.onSuccess) options.onSuccess()
          // Refresh on failure too: a conflict or a concurrent edit leaves the
          // dialog's list stale, and retrying with old timestamps keeps failing.
          await loadSchedules()
        } finally {
          scheduleBusyRef.current = false
          if (mountedRef.current) setScheduleBusyId(null)
        }
      }

      async function createSchedule() {
        if (scheduleBusyRef.current || busy) return
        if (scheduleDraft.prompt.trim() === '') {
          setScheduleNotice({ tone: 'error', text: t('schedule.requiredPrompt') })
          return
        }
        const built = buildScheduleTiming(scheduleDraft, t)
        if (built.error) {
          setScheduleNotice({ tone: 'error', text: built.error })
          return
        }
        await runScheduleOperation('new', () => onCreateSchedule(card, scheduleDraft, built.timing), {
          failureKey: 'notice.scheduleCreateFailed',
          onSuccess: () => {
            setScheduleDraft(newScheduleDraft(t))
            setShowScheduleForm(false)
          },
        })
      }

      async function toggle(task) {
        await runScheduleOperation(task.id, () => onToggleSchedule(task, task.status !== 'active'), {
          failureKey: 'notice.scheduleActionFailed',
        })
      }

      async function run(task) {
        await runScheduleOperation(task.id, () => onRunSchedule(task), {
          failureKey: 'notice.scheduleActionFailed',
        })
      }

      async function remove(task) {
        await runScheduleOperation(task.id, () => onDeleteSchedule(task), {
          failureKey: 'notice.scheduleActionFailed',
          onSuccess: () => setConfirmId(null),
        })
      }

      const modalBusy = busy || scheduleBusyId !== null
      const footer = h(React.Fragment, null,
        h('div', { className: 'sb-foot-note' }, card.id),
        h('div', { className: 'sb-foot-actions' },
          h(Button, { variant: 'ghost', onClick: () => onClose(), disabled: modalBusy }, t('action.cancel')),
          h(Button, { variant: 'primary', onClick: () => { void save() }, disabled: modalBusy }, busy ? t('action.saving') : t('action.save'))))

      return h(Modal, {
        title: t('modal.editTitle'),
        subtitle: t('modal.editSubtitle'),
        size: 'wide',
        busy: modalBusy,
        onClose,
        t,
        footer,
      },
      h('div', { className: 'sb-form-stack' },
        error ? h('div', { className: 'sb-inline-error', role: 'alert' }, error) : null,
        h(Field, { label: t('form.title') },
          h('input', { className: 'sb-input', type: 'text', value: title, maxLength: 120, placeholder: t('form.titlePlaceholder'), onChange: (event) => setTitle(event.target.value) })),
        h('div', { className: 'sb-grid-2' },
          h(Field, { label: t('form.status') },
            h('select', { className: 'sb-select', value: status, onChange: (event) => setStatus(event.target.value) },
              STATUSES.map((item) => h('option', { key: item, value: item }, t(`status.${item}`))))),
          h(Field, { label: t('form.priority') },
            h('select', { className: 'sb-select', value: priority, onChange: (event) => setPriority(event.target.value) },
              PRIORITIES.map((item) => h('option', { key: item, value: item }, t(`priority.${item}`)))))),
        h('div', { className: 'sb-grid-2' },
          h(Field, { label: t('form.due'), hint: t('form.dueHint') },
            h('input', { className: 'sb-input', type: 'datetime-local', value: dueLocal, onChange: (event) => setDueLocal(event.target.value) })),
          h(Field, { label: t('form.tags') },
            h('input', { className: 'sb-input', type: 'text', value: tags, placeholder: t('form.tagsPlaceholder'), onChange: (event) => setTags(event.target.value) }))),
        h(Field, { label: t('form.url'), hint: t('form.urlHint') },
          h('input', {
            className: 'sb-input',
            type: 'url',
            value: sourceUrl,
            placeholder: t('form.urlPlaceholder'),
            spellCheck: false,
            autoCapitalize: 'off',
            autoCorrect: 'off',
            onChange: (event) => setSourceUrl(event.target.value),
          })),
        h(Field, { label: t('form.prompt'), hint: t('form.startPromptHint') },
          h('textarea', {
            className: 'sb-textarea',
            rows: 2,
            value: startPrompt,
            placeholder: t('form.promptPlaceholder'),
            onChange: (event) => setStartPrompt(event.target.value),
          })),
        h(Field, { label: t('form.notes') },
          h('textarea', { className: 'sb-textarea', rows: 5, value: notes, placeholder: t('form.notesPlaceholder'), onChange: (event) => setNotes(event.target.value) })),
        h('section', { className: 'sb-section-box', id: 'sb-schedule-form' },
          h('div', { className: 'sb-section-head' },
            h('div', null,
              h('h3', null, t('schedule.sectionTitle')),
              h('p', { className: 'sb-muted' }, t('schedule.sectionHint'))),
            h(Button, { size: 'sm', variant: 'outline', icon: showScheduleForm ? 'close' : 'plus', disabled: modalBusy, onClick: () => { setShowScheduleForm(!showScheduleForm); setConfirmId(null) } },
              showScheduleForm ? t('schedule.cancel') : t('schedule.add'))),
          scheduleNotice ? h('div', { className: cx('sb-inline-message', `sb-inline-message-${scheduleNotice.tone}`), role: scheduleNotice.tone === 'error' ? 'alert' : 'status' }, scheduleNotice.text) : null,
          showScheduleForm
            ? h('div', { className: 'sb-schedule-form' },
              h(ScheduleFields, { draft: scheduleDraft, onChange: setScheduleDraft, t }),
              h('div', { className: 'sb-inline-actions' },
                h(Button, { variant: 'primary', size: 'sm', onClick: () => { void createSchedule() }, disabled: modalBusy }, scheduleBusyId === 'new' ? t('action.saving') : t('schedule.submit'))))
            : null,
          schedules.status === 'loading'
            ? h('p', { className: 'sb-muted' }, t('board.loading'))
            : schedules.status === 'error'
              ? h('div', { className: 'sb-inline-error', role: 'alert' },
                h('div', { className: 'sb-schedule-load-error' },
                  h('span', null, t('schedule.loadError', { message: schedules.error || '' })),
                  h(Button, {
                    size: 'sm',
                    variant: 'ghost',
                    icon: 'refresh',
                    disabled: modalBusy,
                    onClick: () => { void loadSchedules() },
                  }, t('action.retry'))))
            : h(CardScheduleList, {
              schedules: schedules.records,
              t,
              busyId: scheduleBusyId,
              confirmId,
              onConfirmId: setConfirmId,
              onToggle: (task) => { void toggle(task) },
              onRun: (task) => { void run(task) },
              onDelete: (task) => { void remove(task) },
            }),
          h('p', { className: 'sb-muted sb-section-foot' }, t('schedule.manageHint'))))
      )
    }

    // ---------------------------------------------------------------------
    // Card and column components
    // ---------------------------------------------------------------------

    function BoardCard({ card, t, dragging, starting, archiving, onStart, onArchive, onOpen, onRename, onEdit, onChangeStatus, onDragStart, onDragEnd }) {
      const due = card.dueAt
      const overdue = due !== null && due < Date.now() && card.status !== 'done'
      const dueLabel = due !== null ? t(overdue ? 'card.overdue' : 'card.due', { time: formatDateTime(due, false) }) : ''
      const tags = card.tags.slice(0, 3)
      const moreTags = card.tags.length - tags.length
      const activityEntry = card.activityEntry
      const liveItem = activityEntry && activityEntry.live && activityEntry.live.active && activityEntry.live.text !== ''
        ? { kind: 'reasoning', text: activityEntry.live.text }
        : null
      const activityItem = liveItem || (activityEntry ? activityEntry.durable : null)
      const activityText = card.running ? formatActivityItem(activityItem, t) : ''
      const sourceText = card.sourceUrl ? card.sourceUrl.replace(/^https?:\/\//i, '') : ''
      return h('article', {
        className: cx('sb-card', dragging && 'sb-card-dragging'),
        draggable: true,
        title: t('card.dragHint'),
        onDragStart: (event) => {
          const interactive = event.target && typeof event.target.closest === 'function'
            ? event.target.closest('button, select, input, textarea, a')
            : null
          if (interactive !== null) {
            event.preventDefault()
            return
          }
          onDragStart(card.id, event)
        },
        onDragEnd,
      },
      h('div', { className: 'sb-card-head' },
        h('span', { className: 'sb-card-grip', 'aria-hidden': 'true' }, h(Glyph, { name: 'grip', size: 16 })),
        h('button', {
          type: 'button',
          className: 'sb-card-title',
          onClick: () => onOpen(card.id),
          title: card.title,
        }, card.title),
        h('select', {
          className: 'sb-status-select',
          value: card.status,
          'aria-label': t('status.labelFor', { title: card.title }),
          onChange: (event) => onChangeStatus(card.id, event.target.value),
        }, STATUSES.map((item) => h('option', { key: item, value: item }, t(`status.${item}`))))),
      h('div', { className: 'sb-card-meta' },
        h('span', { className: 'sb-card-workspace', title: card.workspacePath || card.workspaceTitle }, card.workspaceTitle || t('workspace.ungrouped')),
        h('span', { className: 'sb-card-dot' }, '·'),
        h('span', { title: formatDateTime(card.updatedAt, true) }, relativeTime(card.updatedAt, t))),
      card.running
        ? h('div', { className: 'sb-card-running-row' },
          h('span', { className: 'sb-chip sb-chip-running', title: t('card.runningHint') }, h('span', { className: 'sb-running-dot', 'aria-hidden': 'true' }), t('card.running')),
          activityText !== ''
            ? h('span', {
              className: 'sb-card-activity',
              title: activityText,
              'aria-label': t('activity.aria', { text: activityText }),
            }, h(Glyph, { name: 'terminal', size: 12 }), h('span', null, activityText))
            : null)
        : null,
      (card.priority !== 'none' || due !== null || card.scheduledCount > 0 || card.tags.length > 0 || card.notes || card.archived)
        ? h('div', { className: 'sb-card-chips' },
          card.archived ? h('span', { className: 'sb-chip sb-chip-archived' }, t('card.archived')) : null,
          card.priority !== 'none' ? h('span', { className: `sb-chip sb-chip-priority-${card.priority}` }, t(`priority.${card.priority}`)) : null,
          due !== null ? h('span', { className: cx('sb-chip', 'sb-chip-due', overdue && 'sb-chip-overdue') }, h(Glyph, { name: 'calendar', size: 12 }), dueLabel) : null,
          card.scheduledCount > 0 ? h('span', { className: 'sb-chip sb-chip-schedule' }, h(Glyph, { name: 'clock', size: 12 }), t('card.scheduled', { count: card.scheduledCount })) : null,
          tags.map((tag) => h('span', { key: tag, className: 'sb-tag' }, tag)),
          moreTags > 0 ? h('span', { className: 'sb-tag sb-tag-more' }, `+${moreTags}`) : null)
        : null,
      card.notes
        ? h('button', {
          type: 'button',
          className: 'sb-card-notes',
          title: card.notes,
          'aria-label': `${t('card.viewNotes')}：${card.notes}`,
          onClick: () => onEdit(card.id),
        }, h('span', null, card.notes))
        : null,
      card.sourceUrl
        ? h('a', {
          className: 'sb-card-source',
          href: card.sourceUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: card.sourceUrl,
          onClick: (event) => event.stopPropagation(),
        }, h(Glyph, { name: 'external', size: 12 }), h('span', null, t('card.source')), h('span', { className: 'sb-source-text' }, sourceText))
        : null,
      h('div', { className: 'sb-card-actions' },
        card.status === 'todo' && !card.archived
          ? h(Button, { size: 'sm', variant: 'ghost', icon: 'play', disabled: Boolean(starting), onClick: () => onStart(card.id) }, starting ? t('action.starting') : t('action.start'))
          : null,
        h(Button, { size: 'sm', variant: 'ghost', icon: 'external', onClick: () => onOpen(card.id) }, t('action.open')),
        h(Button, { size: 'sm', variant: 'ghost', icon: 'rename', onClick: () => onRename(card.id) }, t('action.rename')),
        h(Button, { size: 'sm', variant: 'ghost', icon: 'edit', onClick: () => onEdit(card.id) }, t('action.edit')),
        h(Button, {
          size: 'sm',
          variant: 'ghost',
          icon: card.archived ? 'unarchive' : 'archive',
          disabled: Boolean(archiving),
          onClick: () => onArchive(card.id, Boolean(card.archived)),
        }, card.archived ? t('action.unarchive') : t('action.archive'))))
    }

    // ---------------------------------------------------------------------
    // Main board page
    // ---------------------------------------------------------------------

    function TaskBoardPage(props) {
      const {
        t, store, useSessions, useWorkspaces, openSession, renameSession, createSession, promptSession, watchUrlImport,
        archiveSession, unarchiveSession,
        getSchedules, subscribeSchedules, createSchedule, editSchedule, runSchedule, loadModels, loadActivity, subscribeActivity,
      } = props
      const saved = useBoardStore(store)
      const sessions = useSessions((snapshot) => snapshot)
      const workspaces = useWorkspaces((snapshot) => snapshot)
      const sessionsReady = sessions.phase !== 'pending'
      const [query, setQuery] = useState('')
      const [statusFilter, setStatusFilter] = useState('all')
      const [includeArchived, setIncludeArchived] = useState(false)
      const [newOpen, setNewOpen] = useState(false)
      const [startingIds, setStartingIds] = useState({})
      const [archivingIds, setArchivingIds] = useState({})
      const [editId, setEditId] = useState(null)
      const [renameId, setRenameId] = useState(null)
      const [titleOverrides, setTitleOverrides] = useState({})
      const [notice, setNotice] = useState(null)
      const [noticeSeconds, setNoticeSeconds] = useState(0)
      const [draggingId, setDraggingId] = useState(null)
      const [dragOver, setDragOver] = useState(null)
      const [scheduleRecords, setScheduleRecords] = useState([])
      const [schedulesLoading, setSchedulesLoading] = useState(true)
      const [schedulesError, setSchedulesError] = useState(null)
      const [activityBySession, setActivityBySession] = useState({})
      const [activityRefresh, setActivityRefresh] = useState(0)
      const [activityTick, setActivityTick] = useState(0)
      const scheduleRequestRef = useRef(0)
      const pageMountedRef = useRef(true)
      const activityCacheRef = useRef(new Map())
      const activitySeqRef = useRef(new Map())
      const forkBackfillRef = useRef(new Set())
      const autoDoingRef = useRef(new Set())

      useEffect(() => {
        pageMountedRef.current = true
        return () => { pageMountedRef.current = false }
      }, [])

      useEffect(() => {
        if (!notice || notice.tone !== 'success') {
          setNoticeSeconds(0)
          return undefined
        }
        const total = typeof notice.duration === 'number' ? notice.duration : 5000
        if (!notice.countdown) {
          const timer = window.setTimeout(() => setNotice(null), total)
          return () => window.clearTimeout(timer)
        }
        const started = Date.now()
        setNoticeSeconds(Math.ceil(total / 1000))
        const timer = window.setInterval(() => {
          const remaining = Math.max(0, total - (Date.now() - started))
          setNoticeSeconds(Math.ceil(remaining / 1000))
          if (remaining <= 0) {
            window.clearInterval(timer)
            setNotice(null)
          }
        }, 250)
        return () => window.clearInterval(timer)
      }, [notice])

      const reloadSchedules = useCallback(async () => {
        const request = ++scheduleRequestRef.current
        try {
          const records = await getSchedules()
          if (!pageMountedRef.current || request !== scheduleRequestRef.current) return
          setScheduleRecords(records)
          setSchedulesError(null)
        } catch (loadError) {
          if (!pageMountedRef.current || request !== scheduleRequestRef.current) return
          setSchedulesError(errorMessage(loadError))
        } finally {
          if (pageMountedRef.current && request === scheduleRequestRef.current) setSchedulesLoading(false)
        }
      }, [getSchedules])

      useEffect(() => {
        let cancelled = false
        void reloadSchedules()
        let unsubscribe = () => {}
        try {
          unsubscribe = subscribeSchedules(() => { if (!cancelled) void reloadSchedules() })
        } catch (_) {
          unsubscribe = () => {}
        }
        return () => {
          cancelled = true
          try { unsubscribe() } catch (_) { /* already disposed */ }
        }
      }, [reloadSchedules, subscribeSchedules])

      const archived = useMemo(() => new Set(workspaces.archivedSessionIds || []), [workspaces.archivedSessionIds])

      const runningKey = useMemo(() => {
        const ids = []
        for (const id of sessions.ids || []) {
          const summary = sessions.byId ? sessions.byId[id] : undefined
          if (!summary || !summary.running) continue
          if (summary.origin === 'subagent' || summary.origin === 'side') continue
          if (!includeArchived && archived.has(id)) continue
          ids.push(id)
        }
        return ids.join('|')
      }, [sessions.ids, sessions.byId, includeArchived, archived])

      useEffect(() => {
        if (!saved.ready || !sessionsReady || runningKey === '') return undefined
        // Poll as a fallback for durable activity; the live stream below adds
        // streaming reasoning between those durable snapshots.
        const timer = window.setInterval(() => setActivityTick((value) => value + 1), 1500)
        return () => window.clearInterval(timer)
      }, [saved.ready, sessionsReady, runningKey])

      useEffect(() => {
        if (!saved.ready || !sessionsReady || runningKey === '') return undefined
        const controllers = runningKey.split('|').map((id) => {
          const controller = new AbortController()
          void subscribeActivity(id, controller.signal, (patch) => {
            if (!pageMountedRef.current || !patch || typeof patch !== 'object') return
            setActivityBySession((previous) => {
              const current = previous[id] || { durable: null, live: null }
              const next = {
                durable: Object.prototype.hasOwnProperty.call(patch, 'durable') ? patch.durable : current.durable,
                live: Object.prototype.hasOwnProperty.call(patch, 'live') ? patch.live : current.live,
              }
              if (sameActivityEntry(current, next)) return previous
              return { ...previous, [id]: next }
            })
          })
          return controller
        })
        return () => { for (const controller of controllers) controller.abort() }
      }, [saved.ready, sessionsReady, runningKey, subscribeActivity])

      useEffect(() => {
        if (!saved.ready || !sessionsReady || runningKey === '') return undefined
        // Wait briefly so a burst of session-list updates does not start one
        // event read per update; the cache skips sessions already read.
        const timer = window.setTimeout(() => {
          const targets = runningKey.split('|')
          let cursor = 0
          const workers = Array.from({ length: Math.min(4, targets.length) }, async () => {
            while (cursor < targets.length) {
              const id = targets[cursor++]
              const summary = sessions.byId ? sessions.byId[id] : undefined
              if (!summary) continue
              const key = `${summary.updatedAt}:${summary.running ? 1 : 0}:${activityRefresh}:${activityTick}`
              const cached = activityCacheRef.current.get(id)
              if (cached && cached.key === key) continue
              const seq = (activitySeqRef.current.get(id) || 0) + 1
              activitySeqRef.current.set(id, seq)
              try {
                const item = await loadActivity(id)
                if (!pageMountedRef.current || activitySeqRef.current.get(id) !== seq) continue
                activityCacheRef.current.set(id, { key, item })
                setActivityBySession((previous) => {
                  const current = previous[id] || { durable: null, live: null }
                  if (sameActivityItem(current.durable, item)) return previous
                  return { ...previous, [id]: { ...current, durable: item } }
                })
              } catch (_) {
                if (!pageMountedRef.current || activitySeqRef.current.get(id) !== seq) continue
                if (!activityCacheRef.current.has(id)) activityCacheRef.current.set(id, { key, item: null })
                setActivityBySession((previous) => (
                  previous[id] ? previous : { ...previous, [id]: { durable: null, live: null } }
                ))
              }
            }
          })
          void Promise.all(workers)
        }, 250)
        return () => window.clearTimeout(timer)
      }, [saved.ready, sessionsReady, runningKey, sessions.byId, activityRefresh, activityTick, loadActivity])

      useEffect(() => {
        if (!saved.ready || !sessionsReady) return
        const cards = saved.data.cards || {}
        const byTitle = new Map()
        for (const id of sessions.ids || []) {
          const summary = sessions.byId ? sessions.byId[id] : undefined
          if (!summary) continue
          if (summary.origin === 'subagent' || summary.origin === 'side') continue
          const title = summary.displayTitle || summary.title || ''
          if (title === '') continue
          const existing = byTitle.get(title)
          if (!existing || (cards[id] && !cards[existing])) byTitle.set(title, id)
        }
        for (const id of sessions.ids || []) {
          if (forkBackfillRef.current.has(id) || cards[id] !== undefined) continue
          const summary = sessions.byId ? sessions.byId[id] : undefined
          if (!summary) continue
          if (summary.origin === 'subagent' || summary.origin === 'side') continue
          const title = summary.displayTitle || summary.title || ''
          const match = title.match(/^(.*?)(?: \((\d+)\)|（(\d+)）)$/)
          if (!match) continue
          const base = match[1].trim()
          const number = Number(match[2] !== undefined ? match[2] : match[3])
          let parentId = undefined
          if (number > 1) {
            const previous = match[2] !== undefined ? `${base} (${number - 1})` : `${base}（${number - 1}）`
            const previousId = byTitle.get(previous)
            if (previousId !== undefined && cards[previousId] !== undefined) parentId = previousId
          }
          if (parentId === undefined) {
            const direct = byTitle.get(base)
            if (direct !== undefined && direct !== id && cards[direct] !== undefined) parentId = direct
          }
          if (parentId === undefined) continue
          const parentCard = cards[parentId]
          forkBackfillRef.current.add(id)
          void store.updateCard(id, {
            status: normalizeStatus(parentCard.status),
            priority: normalizePriority(parentCard.priority),
            dueAt: typeof parentCard.dueAt === 'number' && Number.isFinite(parentCard.dueAt) ? parentCard.dueAt : null,
            tags: Array.isArray(parentCard.tags) ? parentCard.tags.slice() : [],
            notes: typeof parentCard.notes === 'string' ? parentCard.notes : '',
            sourceUrl: normalizeSourceUrl(parentCard.sourceUrl),
            startPrompt: '',
            startedAt: 0,
            urlImportPending: false,
            urlMetaVersion: URL_META_VERSION,
            forkedFrom: parentId,
          }).catch(() => {
            forkBackfillRef.current.delete(id)
          })
        }
      }, [saved.ready, sessionsReady, sessions.ids, sessions.byId, saved.data.cards, store])

      useEffect(() => {
        if (!saved.ready || !sessionsReady) return
        const running = new Set()
        for (const id of sessions.ids || []) {
          const summary = sessions.byId ? sessions.byId[id] : undefined
          if (!summary || !summary.running) continue
          if (summary.origin === 'subagent' || summary.origin === 'side') continue
          if (archived.has(id)) continue
          running.add(id)
        }

        // Drop sessions that stopped running so a later run can auto-move again.
        for (const id of Array.from(autoDoingRef.current)) {
          if (!running.has(id)) autoDoingRef.current.delete(id)
        }

        for (const id of running) {
          // Only auto-move once per running span. Manual status changes during
          // the same run are respected; the next run can move the card again.
          if (autoDoingRef.current.has(id)) continue
          autoDoingRef.current.add(id)
          const record = saved.data.cards[id]
          if (record !== undefined && normalizeStatus(record.status) === 'doing') continue
          void store.updateCard(id, { status: 'doing' }).catch(() => {
            autoDoingRef.current.delete(id)
          })
        }
      }, [saved.ready, sessionsReady, sessions.ids, sessions.byId, archived, saved.data.cards, store])

      const workspaceBySession = useMemo(() => {
        const map = new Map()
        for (const workspace of workspaces.items || []) {
          for (const id of workspace.sessionIds || []) map.set(id, workspace)
        }
        return map
      }, [workspaces.items])

      const allCards = useMemo(() => {
        const result = []
        for (const id of sessions.ids || []) {
          const summary = sessions.byId ? sessions.byId[id] : undefined
          if (!summary) continue
          if (summary.origin === 'subagent' || summary.origin === 'side') continue
          if (!includeArchived && archived.has(id)) continue
          const card = deriveCardModel(summary, saved.data.cards[id], workspaceBySession.get(id))
          if (titleOverrides[id]) card.title = titleOverrides[id]
          card.archived = archived.has(id)
          card.activityEntry = activityBySession[id] || null
          card.schedules = scheduleRecords.filter((task) => scheduleTargetSessionId(task) === id)
          card.scheduledCount = card.schedules.filter((task) => task.status === 'active' || task.status === 'paused').length
          result.push(card)
        }
        return result
      }, [sessions.ids, sessions.byId, saved.data.cards, workspaceBySession, archived, includeArchived, scheduleRecords, activityBySession, titleOverrides])

      const filteredCards = useMemo(() => {
        const q = query.trim().toLowerCase()
        return allCards.filter((card) => {
          if (statusFilter !== 'all' && card.status !== statusFilter) return false
          if (q === '') return true
          const haystack = [card.title, card.workspaceTitle, card.workspacePath, card.notes, card.tags.join(' '), card.id].join(' ').toLowerCase()
          return haystack.includes(q)
        })
      }, [allCards, query, statusFilter])

      const cardsByStatus = useMemo(() => {
        const map = new Map(STATUSES.map(status => [status, []]))
        for (const card of filteredCards) map.get(card.status).push(card)
        for (const list of map.values()) {
          list.sort((left, right) => {
            const p = PRIORITY_WEIGHT[right.priority] - PRIORITY_WEIGHT[left.priority]
            if (p !== 0) return p
            const ld = left.dueAt === null ? Number.POSITIVE_INFINITY : left.dueAt
            const rd = right.dueAt === null ? Number.POSITIVE_INFINITY : right.dueAt
            if (ld !== rd) return ld - rd
            return right.updatedAt - left.updatedAt
          })
        }
        return map
      }, [filteredCards])

      const editingCard = editId === null ? null : (allCards.find(card => card.id === editId) || null)
      const renameCard = renameId === null ? null : (allCards.find(card => card.id === renameId) || null)

      function clearFilters() {
        setQuery('')
        setStatusFilter('all')
        setIncludeArchived(false)
      }

      function refreshBoard() {
        if (saved.saving) return
        for (const [id, seq] of activitySeqRef.current) activitySeqRef.current.set(id, seq + 1)
        activityCacheRef.current.clear()
        setActivityBySession({})
        setActivityRefresh((value) => value + 1)
        setTitleOverrides({})
        store.retryLoad()
        void reloadSchedules()
      }

      function setCardStatus(id, status) {
        if (!STATUS_SET.has(status)) return
        const current = allCards.find(card => card.id === id)
        const previousStatus = current ? current.status : undefined
        if (!previousStatus || previousStatus === status) return
        void store.updateCard(id, { status })
          .then(() => setNotice({
            tone: 'success',
            text: t('notice.statusMoved', { status: t(`status.${status}`) }),
            duration: 5000,
            countdown: true,
            placement: 'stats',
            undo: { kind: 'status', id, previousStatus },
          }))
          .catch(() => { /* store snapshot exposes the save error banner */ })
      }

      async function undoNoticeAction() {
        const pending = notice && notice.undo
        if (!pending) return
        setNotice(null)
        try {
          if (pending.kind === 'archive') {
            const result = pending.archived ? await archiveSession(pending.id) : await unarchiveSession(pending.id)
            if (!result || !result.ok) {
              setNotice({
                tone: 'error',
                text: t(pending.archived ? 'notice.archiveFailed' : 'notice.unarchiveFailed', {
                  message: errorMessage(result ? result.error : undefined),
                }),
              })
              return
            }
            setNotice({
              tone: 'success',
              text: t(pending.archived ? 'notice.archived' : 'notice.unarchived'),
              placement: 'stats',
            })
            return
          }
          await store.updateCard(pending.id, { status: pending.previousStatus })
          setNotice({
            tone: 'success',
            text: t('notice.statusUndone', { status: t(`status.${pending.previousStatus}`) }),
            placement: 'stats',
          })
        } catch (undoError) {
          setNotice({ tone: 'error', text: t('notice.undoFailed', { message: errorMessage(undoError) }) })
        }
      }

      function handleDrop(status, event) {
        event.preventDefault()
        const id = event.dataTransfer.getData('application/x-dsh-session-id') || event.dataTransfer.getData('text/plain')
        setDragOver(null)
        setDraggingId(null)
        if (id) {
          setCardStatus(id, status)
        }
      }

      async function handleCreateSession(input) {
        const result = await createSession(input)
        if (!result.ok) return result
        if (result.warnings && result.warnings.length > 0) {
          setNotice({ tone: 'warn', text: t('notice.partial', { details: result.warnings.join('；') }) })
        } else {
          setNotice({ tone: 'success', text: t('notice.sessionCreated'), placement: 'stats' })
        }
        return { ok: true }
      }

      async function handleStartSession(id) {
        const card = allCards.find(item => item.id === id)
        if (!card || card.status !== 'todo' || startingIds[id]) return
        setStartingIds((previous) => ({ ...previous, [id]: true }))
        try {
          const userPrompt = (card.startPrompt || '').trim()
          const sourceUrl = card.startedAt ? '' : normalizeSourceUrl(card.sourceUrl)
          const shouldImportUrl = sourceUrl !== ''
          const urlInstruction = sourceUrl === '' ? '' : t('form.urlPrompt', { url: sourceUrl })
          const prompt = urlInstruction === ''
            ? userPrompt
            : (userPrompt === '' ? urlInstruction : `${urlInstruction}\n\n${userPrompt}`)
          if (prompt !== '') {
            const prompted = await promptSession(id, prompt)
            if (!prompted.ok) {
              setNotice({ tone: 'error', text: t('notice.startFailed', { message: errorMessage(prompted.error) }) })
              return
            }
          }
          let warning = ''
          try {
            await store.updateCard(id, {
              status: 'doing',
              startPrompt: '',
              startedAt: Date.now(),
              urlImportPending: shouldImportUrl,
            })
          } catch (persistError) {
            warning = errorMessage(persistError)
          }
          if (shouldImportUrl) watchUrlImport(id)
          setNotice(warning
            ? { tone: 'warn', text: t('notice.startPartial', { message: warning }) }
            : { tone: 'success', text: t('notice.sessionStarted'), placement: 'stats' })
          openSession(id)
        } catch (startError) {
          setNotice({ tone: 'error', text: t('notice.startFailed', { message: errorMessage(startError) }) })
        } finally {
          setStartingIds((previous) => {
            if (!previous[id]) return previous
            const next = { ...previous }
            delete next[id]
            return next
          })
        }
      }

      async function handleArchiveSession(id, archived) {
        if (archivingIds[id]) return
        setArchivingIds((previous) => ({ ...previous, [id]: true }))
        try {
          const result = archived ? await unarchiveSession(id) : await archiveSession(id)
          if (!result || !result.ok) {
            setNotice({
              tone: 'error',
              text: t(archived ? 'notice.unarchiveFailed' : 'notice.archiveFailed', {
                message: errorMessage(result ? result.error : undefined),
              }),
            })
            return
          }
          setNotice({
            tone: 'success',
            text: t(archived ? 'notice.unarchived' : 'notice.archived'),
            placement: 'stats',
            duration: 5000,
            countdown: true,
            undo: { kind: 'archive', id, archived },
          })
        } catch (archiveError) {
          setNotice({
            tone: 'error',
            text: t(archived ? 'notice.unarchiveFailed' : 'notice.archiveFailed', {
              message: errorMessage(archiveError),
            }),
          })
        } finally {
          setArchivingIds((previous) => {
            if (!previous[id]) return previous
            const next = { ...previous }
            delete next[id]
            return next
          })
        }
      }

      async function handleRename(id, title) {
        const result = await renameSession(id, title)
        if (!result.ok) return { ok: false, error: errorMessage(result.error) }
        const renamedTitle = result.value && typeof result.value.title === 'string' && result.value.title !== '' ? result.value.title : title
        setTitleOverrides((previous) => ({ ...previous, [id]: renamedTitle }))
        return { ok: true, title: renamedTitle }
      }

      function scheduleMutationError(value) {
        if (value === null || typeof value !== 'object') return null
        if (value.code === 'schedule_conflict') return t('notice.scheduleConflict')
        if (value.code === 'schedule_not_found') return t('notice.scheduleNotFound')
        return null
      }

      async function handleCreateSchedule(card, draft, timing) {
        const title = `${truncate(card.title, 96)} · ${t('schedule.suffix')}`
        const result = await createSchedule({
          title,
          prompt: draft.prompt.trim(),
          timing,
          target: { kind: 'session', sessionId: card.id },
        })
        if (!result.ok) return { ok: false, error: t('notice.scheduleCreateFailed', { message: errorMessage(result.error) }) }
        void reloadSchedules()
        return { ok: true, message: t('notice.scheduleCreated') }
      }

      async function handleToggleSchedule(task, active) {
        const result = await editSchedule({
          id: task.id,
          action: 'update',
          patch: { active },
          expectedUpdatedAt: task.updatedAt ?? null,
        })
        void reloadSchedules()
        if (!result.ok) return { ok: false, error: t('notice.scheduleActionFailed', { message: errorMessage(result.error) }) }
        const mutationError = scheduleMutationError(result.value)
        if (mutationError) return { ok: false, error: mutationError }
        return { ok: true, message: t(active ? 'notice.scheduleResumed' : 'notice.schedulePaused') }
      }

      async function handleRunSchedule(task) {
        const result = await runSchedule(task.id)
        void reloadSchedules()
        if (!result.ok) return { ok: false, error: t('notice.scheduleActionFailed', { message: errorMessage(result.error) }) }
        if (result.value && result.value.code === 'schedule_execution_pending') {
          return { ok: true, tone: 'warn', message: t('notice.schedulePending') }
        }
        const mutationError = scheduleMutationError(result.value)
        if (mutationError) return { ok: false, error: mutationError }
        return { ok: true, tone: 'success', message: t('notice.scheduleRun') }
      }

      async function handleDeleteSchedule(task) {
        const result = await editSchedule({
          id: task.id,
          action: 'delete',
          expectedUpdatedAt: task.updatedAt ?? null,
        })
        void reloadSchedules()
        if (!result.ok) return { ok: false, error: t('notice.scheduleActionFailed', { message: errorMessage(result.error) }) }
        const mutationError = scheduleMutationError(result.value)
        if (mutationError) return { ok: false, error: mutationError }
        return { ok: true, message: t('notice.scheduleDeleted') }
      }

      const loadCardSchedules = useCallback(async (sessionId) => {
        const records = await getSchedules()
        if (pageMountedRef.current) {
          setScheduleRecords(records)
          setSchedulesError(null)
        }
        return records.filter((task) => scheduleTargetSessionId(task) === sessionId)
      }, [getSchedules])

      function openNew() {
        if (!saved.ready || saved.saving || !sessionsReady) return
        setNewOpen(true)
      }

      function openEdit(id) {
        setEditId(id)
      }

      function openRename(id) {
        setRenameId(id)
      }

      const total = allCards.length
      const shown = filteredCards.length
      const header = h('header', { className: 'sb-header', 'data-window-drag': '' },
        h('div', { className: 'sb-heading' },
          h('h1', null, t('board.title')),
          h('p', { className: 'sb-subtitle' }, t('board.subtitle'))),
        h('div', { className: 'sb-header-actions' },
          h('span', { className: 'sb-save-state', 'aria-live': 'polite' },
            saved.saving ? t('board.saving') : (saved.error && saved.ready ? t('board.saveError') : (saved.ready ? t('board.saved') : ''))),
          h(Button, {
            variant: 'ghost',
            icon: 'refresh',
            disabled: saved.saving,
            onClick: refreshBoard,
            'aria-label': t('action.refresh'),
          }, t('action.refresh')),
          h(Button, {
            variant: 'primary',
            icon: 'plus',
            disabled: !saved.ready || saved.saving || !sessionsReady,
            onClick: () => openNew(),
          }, t('action.new'))))

      const toolbar = h('div', { className: 'sb-toolbar' },
        h('div', { className: 'sb-search' },
          h('span', { className: 'sb-search-icon', 'aria-hidden': 'true' }, h(Glyph, { name: 'search', size: 16 })),
          h('input', {
            className: 'sb-search-input',
            type: 'search',
            value: query,
            placeholder: t('filters.searchPlaceholder'),
            'aria-label': t('filters.searchLabel'),
            onChange: (event) => setQuery(event.target.value),
          })),
        h('div', { className: 'sb-filter-tabs', role: 'group', 'aria-label': t('status.label') },
          h('button', {
            type: 'button',
            className: cx('sb-filter-tab', statusFilter === 'all' && 'sb-filter-tab-active'),
            'aria-pressed': statusFilter === 'all',
            onClick: () => setStatusFilter('all'),
          }, t('filters.all')),
          STATUSES.map((status) => h('button', {
            key: status,
            type: 'button',
            className: cx('sb-filter-tab', `sb-filter-tab-${status}`, statusFilter === status && 'sb-filter-tab-active'),
            'aria-pressed': statusFilter === status,
            onClick: () => setStatusFilter(status),
          }, t(`status.${status}`)))),
        h('div', { className: 'sb-toolbar-checks' },
          h(Checkbox, { checked: includeArchived, onChange: setIncludeArchived }, t('filters.includeArchived'))))

      const noticeView = notice
        ? (notice.countdown
          ? {
            ...notice,
            text: `${notice.text} · ${t('notice.countdown', {
              seconds: noticeSeconds > 0 ? noticeSeconds : Math.ceil((notice.duration || 5000) / 1000),
            })}`,
          }
          : notice)
        : null
      const noticeAction = notice && notice.undo
        ? h(Button, {
          size: 'sm',
          variant: 'outline',
          className: 'sb-notice-action',
          onClick: () => { void undoNoticeAction() },
        }, t('action.undo'))
        : null
      const statsNotice = noticeView && notice.placement === 'stats'
        ? h('div', { className: 'sb-stats-notice' },
          h(Notice, {
            notice: noticeView,
            t,
            onDismiss: () => setNotice(null),
            action: noticeAction,
            className: 'sb-notice-inline',
          }))
        : null

      const stats = h('div', { className: 'sb-stats' },
        h('span', null, t('board.count', { shown, total })),
        schedulesLoading ? h('span', null, t('board.loading')) : null,
        schedulesError ? h('span', { className: 'sb-text-error' }, schedulesError) : null,
        statsNotice)

      let content
      if (saved.loading && !saved.ready) {
        content = h('div', { className: 'sb-state' }, h('span', { className: 'sb-spinner', 'aria-hidden': 'true' }), t('board.loading'))
      } else if (!saved.ready) {
        content = h('div', { className: 'sb-state sb-state-error', role: 'alert' },
          h('h2', null, t('board.loadError', { message: saved.error || '' })),
          h(Button, { variant: 'primary', onClick: () => { store.retryLoad() } }, t('board.retry')))
      } else if (!sessionsReady) {
        content = h('div', { className: 'sb-state' }, h('span', { className: 'sb-spinner', 'aria-hidden': 'true' }), t('board.loading'))
      } else if (total === 0) {
        content = h('div', { className: 'sb-empty' },
          h('span', { className: 'sb-empty-icon' }, h(Glyph, { name: 'empty', size: 28 })),
          h('h2', null, t('board.emptyTitle')),
          h('p', null, t('board.emptyHint')),
          h(Button, { variant: 'primary', icon: 'plus', onClick: () => openNew() }, t('board.emptyAction')))
      } else {
        content = h(React.Fragment, null,
          shown === 0 ? h('div', { className: 'sb-filter-empty', role: 'status' },
            h('span', null, t('board.emptyFiltered')),
            h(Button, { size: 'sm', variant: 'ghost', onClick: clearFilters }, t('board.clearFilters'))) : null,
          h('div', { className: 'sb-board', role: 'list' },
            STATUSES.map((status) => {
              const list = cardsByStatus.get(status) || []
              return h('section', {
                key: status,
                className: cx('sb-column', `sb-column--${status}`, dragOver === status && 'sb-column-drag-over'),
                role: 'listitem',
                'aria-label': t(`status.${status}`),
                onDragOver: (event) => {
                  if (Array.from(event.dataTransfer.types || []).includes('application/x-dsh-session-id')) {
                    event.preventDefault()
                    event.dataTransfer.dropEffect = 'move'
                    setDragOver(status)
                  }
                },
                onDragLeave: (event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setDragOver((current) => current === status ? null : current)
                },
                onDrop: (event) => handleDrop(status, event),
              },
              h('header', { className: 'sb-column-head' },
                h('div', { className: 'sb-column-title' },
                  h('span', { className: 'sb-column-dot', 'aria-hidden': 'true' }),
                  h('h2', null, t(`status.${status}`)),
                  h('span', { className: 'sb-column-count' }, list.length))),
              h('div', { className: 'sb-column-body' },
                list.length === 0
                  ? h('div', { className: 'sb-column-empty' }, t('column.empty'))
                  : list.map((card) => h(BoardCard, {
                    key: card.id,
                    card,
                    t,
                    dragging: draggingId === card.id,
                    starting: Boolean(startingIds[card.id]),
                    archiving: Boolean(archivingIds[card.id]),
                    onStart: (id) => { void handleStartSession(id) },
                    onArchive: (id, archived) => { void handleArchiveSession(id, archived) },
                    onOpen: (id) => openSession(id),
                    onRename: (id) => openRename(id),
                    onEdit: (id) => openEdit(id),
                    onChangeStatus: setCardStatus,
                    onDragStart: (id, event) => {
                      setDraggingId(id)
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('application/x-dsh-session-id', id)
                      event.dataTransfer.setData('text/plain', id)
                    },
                    onDragEnd: () => { setDraggingId(null); setDragOver(null) },
                  }))))
            })))
      }

      const newModalOpen = newOpen && saved.ready
      const modalOpen = newModalOpen || editingCard !== null || renameCard !== null
      return h('div', { className: 'sb-page' },
        h('style', null, CSS),
        h('div', { className: 'sb-drag-strip', 'data-window-drag': '', 'aria-hidden': 'true' }),
        h('div', {
          className: 'sb-page-inner',
          'aria-hidden': modalOpen ? 'true' : undefined,
          inert: modalOpen ? true : undefined,
        },
          header,
          toolbar,
          stats,
          saved.error && saved.ready ? h('div', { className: 'sb-save-error-banner', role: 'alert' },
            h('span', null, `${t('board.saveError')}: ${saved.error}`),
            h(Button, { size: 'sm', variant: 'outline', onClick: () => { store.retrySave().catch(() => { /* snapshot exposes the error */ }) } }, t('board.retrySave'))) : null,
          noticeView && notice.placement !== 'stats' ? h(Notice, {
            notice: noticeView,
            t,
            onDismiss: () => setNotice(null),
            action: noticeAction,
          }) : null,
          content),
        newModalOpen ? h(NewSessionModal, {
          t,
          workspaces,
          loadModels,
          onClose: () => setNewOpen(false),
          onCreate: handleCreateSession,
        }) : null,
        editingCard ? h(EditSessionModal, {
          t,
          card: editingCard,
          onClose: (result) => {
            setEditId(null)
            if (result && result.saved) setNotice({ tone: 'success', text: t('notice.metadataSaved'), placement: 'stats' })
          },
          onRename: handleRename,
          onSave: (id, patch) => store.updateCard(id, patch),
          onLoadSchedules: loadCardSchedules,
          onCreateSchedule: handleCreateSchedule,
          onToggleSchedule: handleToggleSchedule,
          onRunSchedule: handleRunSchedule,
          onDeleteSchedule: handleDeleteSchedule,
        }) : null,
        renameCard ? h(RenameSessionModal, {
          t,
          card: renameCard,
          onClose: (renamedTitle) => {
            setRenameId(null)
            if (renamedTitle) setNotice({ tone: 'success', text: t('notice.renamed'), placement: 'stats' })
          },
          onRename: handleRename,
        }) : null)
    }

    // ---------------------------------------------------------------------
    // Styles (host theme tokens only)
    // ---------------------------------------------------------------------

    const CSS = `
.sb-page { --sb-doing-color: light-dark(#2563eb, #60a5fa); --sb-running-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 70%, #14532d); position: relative; width: 100%; height: 100%; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 1.5; }
.sb-drag-strip { position: absolute; top: 0; left: 0; right: 0; height: calc(28px + var(--dsh-frame-top-clearance, 0px)); z-index: 2; -webkit-app-region: drag; }
.sb-page *, .sb-overlay * { box-sizing: border-box; }
.sb-page-inner { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 0 clamp(14px, 2.5vw, 28px) 0; }
.sb-header { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px; padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px)); margin-bottom: 18px; }
.sb-heading { min-width: 0; max-width: 760px; }
.sb-heading h1 { margin: 0 0 4px; font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: 0.01em; }
.sb-subtitle { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.sb-header-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.sb-save-state { font-size: 12px; color: var(--dsw-alias-label-secondary); margin-right: 4px; min-height: 18px; }
.sb-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin-bottom: 12px; }
.sb-search { position: relative; flex: 1 1 260px; min-width: 200px; max-width: 420px; }
.sb-search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); display: inline-flex; color: var(--dsw-alias-label-secondary); pointer-events: none; }
.sb-search-input { width: 100%; height: 36px; padding: 0 12px 0 34px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; outline: none; }
.sb-search-input:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.sb-search-input::placeholder { color: var(--dsw-alias-label-secondary); }
.sb-filter-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 3px; border-radius: 12px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); }
.sb-filter-tab { height: 28px; padding: 0 10px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 20px; cursor: pointer; white-space: nowrap; }
.sb-filter-tab:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); color: var(--dsw-alias-label-primary); }
.sb-filter-tab-active { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent); font-weight: 600; }
.sb-toolbar-checks { display: flex; align-items: center; gap: 12px; margin-left: auto; }
.sb-checkbox { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--dsw-alias-label-secondary); cursor: pointer; user-select: none; white-space: nowrap; }
.sb-checkbox input { width: 15px; height: 15px; margin: 0; accent-color: var(--dsw-alias-brand-primary); }
.sb-stats { display: flex; flex-wrap: nowrap; gap: 8px 16px; align-items: center; height: 30px; min-height: 30px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); margin-bottom: 12px; overflow: hidden; }
.sb-stats-notice { margin-left: auto; min-width: 0; max-width: 72%; height: 30px; display: flex; align-items: center; justify-content: flex-end; }
.sb-stats > span { flex: none; }
.sb-stats > span.sb-text-error { min-width: 0; flex: 0 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-text-error { color: var(--dsw-alias-state-error-primary); }
.sb-board { flex: 1; min-height: 0; display: flex; align-items: stretch; gap: 10px; overflow-x: auto; overflow-y: hidden; padding: 2px 2px 24px; scrollbar-gutter: stable; }
.sb-column { --sb-status-color: var(--dsw-alias-state-idle-primary); flex: 1 1 212px; min-width: 212px; display: flex; flex-direction: column; min-height: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: 16px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 82%, var(--dsw-alias-bg-base)); overflow: hidden; transition: border-color 120ms ease, box-shadow 120ms ease; }
.sb-column--todo { --sb-status-color: var(--dsw-alias-state-idle-primary); }
.sb-column--doing { --sb-status-color: var(--sb-doing-color); }
.sb-column--review { --sb-status-color: var(--dsw-alias-state-warn-primary); }
.sb-column--done { --sb-status-color: var(--dsw-alias-state-success-primary); }
.sb-column-drag-over { border-color: var(--sb-status-color); box-shadow: 0 0 0 3px color-mix(in srgb, var(--sb-status-color) 18%, transparent); }
.sb-column-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 13px 12px 10px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.sb-column-title { display: flex; align-items: center; gap: 7px; min-width: 0; }
.sb-column-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--sb-status-color); flex: none; }
.sb-column-title h2 { margin: 0; font-size: 13px; line-height: 20px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sb-column-count { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 20px; padding: 0 6px; border-radius: 999px; background: color-mix(in srgb, var(--sb-status-color) 16%, transparent); color: var(--dsw-alias-label-primary); font-size: 11px; font-variant-numeric: tabular-nums; }
.sb-column-body { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; gap: 10px; padding: 10px; scrollbar-width: thin; }
.sb-column-empty { margin: auto 0; padding: 20px 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 12px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.sb-card { position: relative; flex: none; display: flex; flex-direction: column; gap: 8px; padding: 11px 11px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); cursor: grab; transition: border-color 120ms ease, box-shadow 120ms ease, transform 120ms ease; }
.sb-card:hover { border-color: var(--dsw-alias-border-l2); box-shadow: 0 4px 14px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); }
.sb-card:active { cursor: grabbing; }
.sb-card-dragging { opacity: 0.55; transform: rotate(0.4deg); }
.sb-card-head { display: flex; align-items: flex-start; gap: 5px; }
.sb-card-grip { display: inline-flex; align-items: center; color: var(--dsw-alias-label-secondary); opacity: 0.6; margin-top: 2px; flex: none; }
.sb-card-title { flex: 1; min-width: 0; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 14px; line-height: 20px; font-weight: 600; text-align: left; cursor: pointer; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
.sb-card-title:hover { text-decoration: underline; text-underline-offset: 3px; }
.sb-status-select { flex: none; max-width: 86px; height: 26px; padding: 0 3px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 11px; cursor: pointer; }
.sb-card-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.sb-card-workspace { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-card-dot { opacity: 0.6; }
.sb-card-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.sb-chip { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; height: 22px; padding: 0 7px; border-radius: 6px; font-size: 11px; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border: 1px solid transparent; }
.sb-chip-running { flex: none; color: var(--sb-running-color); background: color-mix(in srgb, var(--sb-running-color) 16%, transparent); }
.sb-chip-archived { color: var(--dsw-alias-label-secondary); background: transparent; border: 1px dashed var(--dsw-alias-border-l2); }
.sb-chip-priority-low { color: var(--dsw-alias-label-secondary); background: color-mix(in srgb, var(--dsw-alias-state-idle-primary) 16%, transparent); }
.sb-chip-priority-medium { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); }
.sb-chip-priority-high { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.sb-chip-due { color: var(--dsw-alias-label-secondary); background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }
.sb-chip-overdue { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.sb-chip-schedule { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }
.sb-running-dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; animation: sb-pulse 1.6s ease-in-out infinite; }
@keyframes sb-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
.sb-tag { display: inline-flex; align-items: center; height: 22px; padding: 0 7px; border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }
.sb-tag-more { background: transparent; border: 1px dashed var(--dsw-alias-border-l2); }
.sb-card-notes { display: block; width: 100%; margin: 0; padding: 0; border: 0; background: transparent; text-align: left; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; }
.sb-card-notes > span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; white-space: pre-wrap; }
.sb-card-notes:hover > span { color: var(--dsw-alias-label-primary); }
.sb-card-running-row { display: flex; flex-wrap: nowrap; align-items: center; gap: 6px; min-width: 0; overflow: hidden; }
.sb-card-activity { display: inline-flex; align-items: center; gap: 4px; flex: 1 1 auto; min-width: 0; overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; white-space: nowrap; }
.sb-card-activity svg { flex: none; opacity: 0.72; }
.sb-card-activity > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-card-source { display: flex; align-items: center; gap: 4px; min-width: 0; color: var(--dsw-alias-brand-primary); font-size: 12px; line-height: 18px; text-decoration: none; }
.sb-card-source svg { flex: none; opacity: 0.8; }
.sb-card-source > span { flex: none; }
.sb-card-source > .sb-source-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-card-source:hover > .sb-source-text { text-decoration: underline; }
.sb-card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding-top: 3px; border-top: 1px solid var(--dsw-alias-border-l1); margin-top: 1px; }
.sb-card-actions .sb-btn { height: 26px; padding: 0 6px; gap: 4px; font-size: 12px; }
.sb-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; white-space: nowrap; cursor: pointer; transition: background 120ms ease, border-color 120ms ease, opacity 120ms ease; }
.sb-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }
.sb-btn:disabled { opacity: 0.5; cursor: default; }
.sb-btn-primary { background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary-foreground); font-weight: 500; }
.sb-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 88%, var(--dsw-alias-label-primary)); }
.sb-btn-ghost { border-color: transparent; }
.sb-btn-outline { border-color: var(--dsw-alias-border-l2); }
.sb-btn-danger { color: var(--dsw-alias-state-error-primary); }
.sb-btn-sm { height: 28px; padding: 0 9px; font-size: 12px; border-radius: 8px; gap: 5px; }
.sb-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; flex: none; }
.sb-icon-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
.sb-icon-btn:disabled { opacity: 0.45; cursor: default; }
.sb-icon-btn-danger { color: var(--dsw-alias-state-error-primary); }
.sb-btn:focus-visible, .sb-icon-btn:focus-visible, .sb-card-title:focus-visible, .sb-input:focus-visible, .sb-select:focus-visible, .sb-textarea:focus-visible, .sb-search-input:focus-visible, .sb-filter-tab:focus-visible, .sb-status-select:focus-visible, .sb-checkbox input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sb-state { flex: 1; min-height: 160px; display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--dsw-alias-label-secondary); text-align: center; padding: 24px; }
.sb-state-error { flex-direction: column; color: var(--dsw-alias-state-error-primary); }
.sb-state-error h2 { margin: 0; font-size: 14px; font-weight: 500; }
.sb-spinner { width: 18px; height: 18px; border-radius: 999px; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); animation: sb-spin 0.8s linear infinite; }
@keyframes sb-spin { to { transform: rotate(360deg); } }
.sb-empty { flex: 1; min-height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; padding: 32px 20px; color: var(--dsw-alias-label-secondary); }
.sb-empty-icon { display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: 16px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-brand-primary); }
.sb-empty h2 { margin: 4px 0 0; font-size: 16px; color: var(--dsw-alias-label-primary); font-weight: 600; }
.sb-empty p { margin: 0 0 8px; max-width: 460px; font-size: 13px; line-height: 20px; }
.sb-filter-empty { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; margin-bottom: 10px; border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent); color: var(--dsw-alias-label-primary); font-size: 13px; }
.sb-save-error-banner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; margin-bottom: 10px; border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 13px; }
.sb-notice { display: flex; align-items: center; gap: 8px; padding: 8px 10px 8px 12px; margin-bottom: 10px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); font-size: 13px; }
.sb-notice-success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 38%, var(--dsw-alias-border-l1)); }
.sb-notice-success .sb-notice-icon { color: var(--dsw-alias-state-success-primary); }
.sb-notice-warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); }
.sb-notice-warn .sb-notice-icon { color: var(--dsw-alias-state-warn-primary); }
.sb-notice-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); }
.sb-notice-error .sb-notice-icon { color: var(--dsw-alias-state-error-primary); }
.sb-notice-icon { display: inline-flex; flex: none; }
.sb-notice-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.sb-notice-close { width: 24px; height: 24px; }
.sb-notice .sb-btn { height: 28px; padding: 0 8px; flex: none; }
.sb-notice-inline { margin-bottom: 0; height: 30px; padding: 5px 10px 5px 10px; gap: 6px; flex: 1; min-width: 0; border-radius: 9px; font-size: 12px; line-height: 18px; }
.sb-notice-inline .sb-btn { height: 22px; padding: 0 6px; gap: 3px; border-radius: 6px; font-size: 11px; line-height: 16px; }
.sb-notice-inline .sb-notice-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sb-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 24px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 34%, transparent); animation: sb-fade 120ms ease; }
@keyframes sb-fade { from { opacity: 0; } to { opacity: 1; } }
.sb-modal { width: min(620px, 100%); max-height: min(88vh, 920px); display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); box-shadow: 0 24px 64px color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent); }
.sb-modal-wide { width: min(760px, 100%); }
.sb-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; padding: 18px 20px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.sb-modal-heading { min-width: 0; }
.sb-modal-heading h2 { margin: 0; font-size: 17px; line-height: 24px; font-weight: 600; }
.sb-modal-heading p { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.sb-modal-body { flex: 1; min-height: 0; overflow-y: auto; padding: 18px 20px; scrollbar-width: thin; }
.sb-modal-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 20px; border-top: 1px solid var(--dsw-alias-border-l1); background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 50%, transparent); }
.sb-foot-note { flex: 1 1 160px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-foot-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.sb-form-stack { display: flex; flex-direction: column; gap: 14px; }
.sb-grid-2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; }
.sb-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; font-size: 13px; }
.sb-field-label { color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; font-weight: 500; }
.sb-field-hint { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; overflow-wrap: anywhere; }
.sb-input, .sb-select, .sb-textarea { width: 100%; min-width: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; padding: 8px 10px; outline: none; }
.sb-input, .sb-select { height: 36px; padding-top: 0; padding-bottom: 0; }
.sb-textarea { resize: vertical; min-height: 72px; }
.sb-select:disabled { opacity: 0.6; }
.sb-input::placeholder, .sb-textarea::placeholder, .sb-search-input::placeholder { color: var(--dsw-alias-label-secondary); }
.sb-input-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
.sb-input:focus, .sb-select:focus, .sb-textarea:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }
.sb-field-error .sb-input, .sb-field-error .sb-select, .sb-field-error .sb-textarea { border-color: var(--dsw-alias-state-error-primary); }
.sb-checkbox-row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
.sb-inline-fields { display: flex; align-items: flex-end; gap: 8px; min-width: 0; }
.sb-inline-fields > .sb-input { flex: 1; }
.sb-inline-fields > .sb-select { flex: 1; }
.sb-inline-fields > .sb-field { flex: 1; }
.sb-inline-error { padding: 9px 11px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 13px; line-height: 19px; overflow-wrap: anywhere; }
.sb-inline-message { padding: 8px 10px; border-radius: 9px; font-size: 12px; line-height: 18px; margin-bottom: 10px; overflow-wrap: anywhere; }
.sb-inline-message-success { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); color: var(--dsw-alias-label-primary); }
.sb-inline-message-error { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); }
.sb-inline-message-warn { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); color: var(--dsw-alias-label-primary); }
.sb-inline-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 2px; }
.sb-muted { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.sb-section-box { display: flex; flex-direction: column; gap: 10px; padding: 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 62%, transparent); }
.sb-section-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.sb-section-head > div { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.sb-section-box h3 { margin: 0; font-size: 13px; line-height: 20px; font-weight: 600; }
.sb-section-foot { font-size: 11px; line-height: 16px; }
.sb-schedule-form { display: flex; flex-direction: column; gap: 10px; }
.sb-schedule-fields { display: flex; flex-direction: column; gap: 12px; }
.sb-schedule-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.sb-schedule-item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; padding: 10px 11px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-base); }
.sb-schedule-item-muted { opacity: 0.82; }
.sb-schedule-main { flex: 1 1 240px; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.sb-schedule-top { display: flex; align-items: center; gap: 7px; min-width: 0; }
.sb-schedule-top strong { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.sb-schedule-status { flex: none; padding: 1px 6px; border-radius: 6px; font-size: 11px; line-height: 17px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-secondary); }
.sb-schedule-status--active { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); color: var(--dsw-alias-state-success-primary); }
.sb-schedule-status--paused { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); color: var(--dsw-alias-state-warn-primary); }
.sb-schedule-meta { display: flex; flex-wrap: wrap; gap: 4px 10px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 17px; }
.sb-schedule-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; }
.sb-schedule-load-error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; width: 100%; }
.sb-schedule-actions .sb-btn { height: 26px; padding: 0 7px; font-size: 12px; }
.sb-page ::-webkit-scrollbar { width: 10px; height: 10px; }
.sb-page ::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent); border-radius: 999px; border: 3px solid transparent; background-clip: padding-box; }
.sb-page ::-webkit-scrollbar-track { background: transparent; }
@media (max-width: 900px) {
  .sb-toolbar-checks { margin-left: 0; }
  .sb-column { flex-basis: 220px; min-width: 220px; }
}
@media (max-width: 767px) {
  .sb-page-inner { padding-left: 16px; padding-right: 16px; }
  .sb-header-actions .sb-btn { padding: 0 10px; }
  .sb-grid-2 { grid-template-columns: minmax(0, 1fr); }
  .sb-modal-head, .sb-modal-body, .sb-modal-foot { padding-left: 16px; padding-right: 16px; }
  .sb-overlay { padding: 12px; align-items: flex-end; }
  .sb-modal, .sb-modal-wide { width: 100%; max-height: 92vh; border-radius: 16px 16px 12px 12px; }
  .sb-foot-note { display: none; }
}
@media (pointer: coarse) {
  .sb-input, .sb-select, .sb-textarea, .sb-search-input { font-size: 16px; }
  .sb-btn { min-height: 38px; }
  .sb-icon-btn { width: 34px; height: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  .sb-running-dot, .sb-spinner { animation: none; }
  .sb-overlay { animation: none; }
}
`

    // ---------------------------------------------------------------------
    // Client entry
    // ---------------------------------------------------------------------

    return {
      inject: ['slots', 'locale', 'remote', 'remote:session', 'remote:schedule', 'remote:models', 'remote:workspace', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'dsh-task-board: dictionaries')
        const t = ctx.locale.bind(NS)
        const store = createBoardStore(ctx, t)

        // Transport failures arrive as {ok:false}, but wiring errors (missing
        // method, adapter, arity) can still reject. Treat both uniformly.
        async function settleRemote(invoke) {
          try {
            const result = await invoke()
            if (result === null || typeof result !== 'object') {
              return { ok: false, error: { message: 'Empty remote response' } }
            }
            return result
          } catch (error) {
            return { ok: false, error }
          }
        }

        async function loadSessionActivity(sessionId) {
          const cancellation = new AbortController()
          const result = await settleRemote(() => ctx.remote.session.events({
            address: { kind: 'session', sessionId },
            maxMessages: 80,
            turnWindow: { minMessages: 1, minTurns: 1 },
          }, cancellation.signal))
          if (!result.ok) throw new Error(errorMessage(result.error))
          const records = result.value && Array.isArray(result.value.records) ? result.value.records : []
          return latestActivityFromRecords(records)
        }

        async function followSessionActivity(sessionId, signal, onUpdate) {
          const send = (patch) => {
            if (signal.aborted) return
            try { onUpdate(patch) } catch (_) { /* the page is gone */ }
          }
          let live = { active: false, text: '' }
          let reasoning = new Map()
          let lastEmitted = 0
          let emitTimer = null
          const currentText = () => latestReasoningText(reasoning)
          const flushLive = () => {
            if (emitTimer !== null) { window.clearTimeout(emitTimer); emitTimer = null }
            if (signal.aborted) return
            lastEmitted = Date.now()
            send({ live: { ...live } })
          }
          const scheduleLive = () => {
            if (signal.aborted) return
            const wait = 120 - (Date.now() - lastEmitted)
            if (wait <= 0) {
              flushLive()
              return
            }
            if (emitTimer === null) {
              emitTimer = window.setTimeout(() => {
                emitTimer = null
                if (signal.aborted) return
                lastEmitted = Date.now()
                send({ live: { ...live } })
              }, wait)
            }
          }
          try {
            const stream = ctx.remote.session.follow({
              address: { kind: 'session', sessionId },
              assistantStream: true,
              maxMessages: 80,
              turnWindow: { minMessages: 1, minTurns: 1 },
            }, signal)
            for await (const frame of stream) {
              if (signal.aborted) break
              if (!frame || typeof frame !== 'object') continue
              if (frame.type === 'snapshot') {
                const attempt = frame.assistantStream && frame.assistantStream.activeAttempt
                reasoning = new Map()
                if (attempt) {
                  applyReasoningStream(reasoning, attempt.stream)
                  live = { active: true, text: currentText() }
                } else {
                  live = { active: false, text: '' }
                }
                send({ durable: latestActivityFromRecords(frame.records), live: { ...live } })
                continue
              }
              if (frame.type === 'assistant-stream') {
                const event = frame.frame
                if (!event || typeof event !== 'object') continue
                if (event.type === 'start') {
                  reasoning = new Map()
                  live = { active: true, text: '' }
                  flushLive()
                } else if (event.type === 'chunk' && event.chunk && typeof event.chunk === 'object') {
                  const chunk = event.chunk
                  const index = typeof chunk.index === 'number' ? chunk.index : 0
                  if (chunk.type === 'reasoning-delta' && typeof chunk.text === 'string') {
                    reasoning.set(index, (reasoning.get(index) || '') + chunk.text)
                    live = { active: true, text: currentText() }
                    scheduleLive()
                  } else if (chunk.type === 'block-end' && chunk.block && chunk.block.type === 'reasoning' && typeof chunk.block.text === 'string') {
                    reasoning.set(index, chunk.block.text)
                    live = { active: true, text: currentText() }
                    scheduleLive()
                  }
                } else if (event.type === 'end') {
                  live = { active: false, text: live.text }
                  flushLive()
                }
                continue
              }
              if (frame.type === 'event' && frame.event && typeof frame.event === 'object') {
                const event = frame.event
                if (event.type === 'turn/start') {
                  send({ durable: null })
                  continue
                }
                const item = latestActivityFromEvent(event)
                if (item !== null) send({ durable: item })
              }
            }
          } catch (_) {
            // Follow is best-effort; polling keeps the durable activity line working.
          } finally {
            if (emitTimer !== null) { window.clearTimeout(emitTimer); emitTimer = null }
          }
        }

        const urlWatchers = new Map()
        const urlBackfillTried = new Set()

        function waitForUrlImport(ms, signal) {
          return new Promise((resolve) => {
            if (signal.aborted) { resolve(); return }
            const timer = window.setTimeout(() => {
              signal.removeEventListener('abort', onAbort)
              resolve()
            }, ms)
            const onAbort = () => {
              window.clearTimeout(timer)
              resolve()
            }
            signal.addEventListener('abort', onAbort, { once: true })
          })
        }

        function runUrlImport(sessionId, options) {
          if (urlWatchers.has(sessionId)) return
          const controller = new AbortController()
          urlWatchers.set(sessionId, controller)
          void (async () => {
            let attempts = 0
            try {
              while (!controller.signal.aborted) {
                attempts += 1
                const result = await settleRemote(() => ctx.remote.session.events({
                  address: { kind: 'session', sessionId },
                  maxMessages: 80,
                  turnWindow: { minMessages: 1, minTurns: 1 },
                }, controller.signal))
                if (controller.signal.aborted) break
                if (result.ok) {
                  const records = result.value && Array.isArray(result.value.records) ? result.value.records : []
                  const finalText = finalAssistantTextFromRecords(records, options.startedAt || 0, !options.pending)
                  if (finalText !== null) {
                    const parsed = parseUrlImportResult(finalText, options.sourceUrl)
                    if (parsed.title !== '') {
                      await settleRemote(() => ctx.remote.session.rename({ sessionId, title: parsed.title }))
                      if (controller.signal.aborted) break
                    }
                    const current = store.getSnapshot().data.cards[sessionId] || {}
                    const patch = {
                      notes: mergeParsedSummaryIntoNotes(current.notes, parsed.summary),
                      urlImportPending: false,
                      urlMetaVersion: URL_META_VERSION,
                    }
                    if (parsed.priority !== undefined) patch.priority = parsed.priority
                    if (Array.isArray(parsed.tags) && parsed.tags.length > 0) patch.tags = parsed.tags
                    if (parsed.dueAt !== undefined) patch.dueAt = parsed.dueAt
                    await store.updateCard(sessionId, patch)
                    return
                  }
                }
                if (!options.pending || attempts >= 300) return
                await waitForUrlImport(2000, controller.signal)
              }
            } catch (_) {
              // Best-effort post-processing; the card keeps its source URL and prompt.
            } finally {
              urlWatchers.delete(sessionId)
            }
          })()
        }

        function watchUrlImport(sessionId) {
          const card = store.getSnapshot().data.cards[sessionId]
          if (!card || !card.sourceUrl) return
          runUrlImport(sessionId, { pending: true, startedAt: card.startedAt || 0, sourceUrl: card.sourceUrl })
        }

        function scanUrlImports() {
          const snapshot = store.getSnapshot()
          if (!snapshot.ready) return
          const cards = snapshot.data && snapshot.data.cards ? snapshot.data.cards : {}
          for (const [id, card] of Object.entries(cards)) {
            if (!card || !card.sourceUrl) continue
            if (card.urlImportPending === true) {
              runUrlImport(id, { pending: true, startedAt: card.startedAt || 0, sourceUrl: card.sourceUrl })
              continue
            }
            if (card.status !== 'todo' && card.urlMetaVersion !== URL_META_VERSION && !urlBackfillTried.has(id)) {
              urlBackfillTried.add(id)
              runUrlImport(id, { pending: false, startedAt: card.startedAt || 0, sourceUrl: card.sourceUrl })
            }
          }
        }

        async function sendSessionPrompt(sessionId, text) {
          let timeZone
          try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone } catch (_) { timeZone = undefined }
          return settleRemote(() => ctx.remote.session.prompt({
            requestId: crypto.randomUUID(),
            sessionId,
            mode: 'queue',
            content: [{ type: 'text', text }],
            ...(timeZone ? { clientTimeZone: timeZone } : {}),
          }))
        }

        async function createBoardSession(input) {
          const warnings = []
          const sessionId = `session-${crypto.randomUUID()}`
          const create = await settleRemote(() => ctx.remote.session.create({ workspaceId: input.workspaceId, sessionId }))
          if (!create.ok) return { ok: false, error: errorMessage(create.error) }
          const id = create.value.sessionId
          const sourceUrl = normalizeSourceUrl(input.sourceUrl)
          let title = (input.title || '').trim()
          if (title === '' && sourceUrl !== '') {
            title = defaultUrlTitleFor(sourceUrl, t)
          }

          if (input.model) {
            const selected = await settleRemote(() => ctx.remote.session.selectModel({
              sessionId: id,
              provider: input.model.provider,
              model: input.model.model,
              ...(input.model.reasoningEffort ? { reasoningEffort: input.model.reasoningEffort } : {}),
            }))
            if (!selected.ok) warnings.push(t('warning.modelFailed', { message: errorMessage(selected.error) }))
          }

          if (title) {
            const renamed = await settleRemote(() => ctx.remote.session.rename({ sessionId: id, title }))
            if (!renamed.ok) warnings.push(t('warning.titleFailed', { message: errorMessage(renamed.error) }))
            else title = (renamed.value && renamed.value.title) || title
          }

          if (input.schedule) {
            const scheduled = await settleRemote(() => ctx.remote.schedule.create({
              title: `${truncate(title || id, 96)} · ${t('schedule.suffix')}`,
              prompt: input.schedule.prompt,
              timing: input.schedule.timing,
              target: { kind: 'session', sessionId: id },
            }))
            if (!scheduled.ok) warnings.push(t('warning.scheduleFailed', { message: errorMessage(scheduled.error) }))
          }

          try {
            await store.updateCard(id, {
              status: 'todo',
              priority: normalizePriority(input.priority),
              sourceUrl,
              startPrompt: typeof input.prompt === 'string' ? input.prompt.trim() : '',
              startedAt: 0,
              urlImportPending: false,
              urlMetaVersion: 0,
            })
          } catch (persistError) {
            warnings.push(t('warning.metadataFailed', { message: errorMessage(persistError) }))
          }

          return { ok: true, sessionId: id, warnings }
        }

        const injected = {
          store,
          openSession: (id) => ctx.uiWorkspace.openSession(id),
          renameSession: (sessionId, title) => settleRemote(() => ctx.remote.session.rename({ sessionId, title })),
          createSession: createBoardSession,
          promptSession: sendSessionPrompt,
          archiveSession: (sessionId) => settleRemote(() => ctx.remote.workspace.archiveSession({ sessionId })),
          unarchiveSession: (sessionId) => settleRemote(() => ctx.remote.workspace.unarchiveSession({ sessionId })),
          loadModels: async () => {
            const result = await ctx.remote.models.catalog()
            if (!result.ok) throw new Error(errorMessage(result.error))
            return result.value
          },
          loadActivity: loadSessionActivity,
          subscribeActivity: (sessionId, signal, onUpdate) => {
            void followSessionActivity(sessionId, signal, onUpdate)
          },
          watchUrlImport,
          getSchedules: async () => {
            const result = await ctx.remote.schedule.catalog()
            if (!result.ok) throw new Error(errorMessage(result.error))
            return result.value
          },
          subscribeSchedules: (listener) => {
            const offChanged = ctx.remote.$on('schedule/changed', () => listener())
            const offReset = ctx.on('connection/reset', () => listener())
            return () => {
              try { offChanged() } catch (_) { /* already disposed */ }
              try { offReset() } catch (_) { /* already disposed */ }
            }
          },
          createSchedule: (request) => settleRemote(() => ctx.remote.schedule.create(request)),
          editSchedule: (request) => settleRemote(() => ctx.remote.schedule.edit(request)),
          runSchedule: (id) => settleRemote(() => ctx.remote.schedule.run({ id })),
        }

        ctx.effect(() => {
          const unsubscribe = store.subscribe(() => { scanUrlImports() })
          scanUrlImports()
          return () => {
            unsubscribe()
            for (const controller of urlWatchers.values()) controller.abort()
            urlWatchers.clear()
          }
        }, 'dsh-task-board: url import processing')

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'dsh-task-board',
          order: 5,
          locale: NS,
          label: () => t('nav.label'),
        }, BoardIcon))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'dsh-task-board',
          locale: NS,
          inject: () => injected,
        }, TaskBoardPage))
      },
    }
  },
})
