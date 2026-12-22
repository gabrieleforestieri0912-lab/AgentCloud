import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 项操作待批准",
    pendingMany: "{n} 项操作待批准",
    review: "查看",
    hide: "关闭",
    approve: "批准",
    reject: "拒绝",
    approved: "已批准",
    rejected: "已拒绝",
    openAll: "打开全部审批",
    error: "你的决定未保存。请重试。",
    thisChat: "在此聊天中",
    previewLabel: "查看将要发送的内容",
    proposes: "{agent} 想要：{action}",
    listLabel: "等待批准的操作",
  },
  status: {
    runNow: "立即运行",
    running: "启动中…",
    started: "已启动：可在任务控制中心跟踪进度",
    lastRun: "上次运行",
    never: "从未运行",
    nextRun: "下次",
    noSchedule: "此智能体还没有自动化",
    createSchedule: "创建自动化",
    chooseSchedule: "要运行哪个自动化？",
    viewRun: "查看详情",
    statusSucceeded: "成功",
    statusFailed: "失败",
    statusRunning: "运行中",
    statusWaiting: "等待批准",
    statusQueued: "排队中",
    statusCancelled: "已取消",
    errorRateLimited: "过去一小时内手动运行次数过多。请稍后重试。",
    errorBusy: "此自动化正在运行。",
    errorGeneric: "未能启动。请重试。",
  },
  schedulesEmpty: {
    title: "你需要一个已激活的智能体",
    body: "自动化是智能体在你选定的时间自行完成的工作。先从市场中激活一个智能体，再回到这里为它安排。",
    cta: "选择智能体",
  },
};

export default copy;
