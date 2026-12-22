import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "成果",
  savedLead: "本月智能体为你节省了约",
  savedTail: "的工作时间。",
  hoursUnit: "小时",
  minutesUnit: "分钟",
  savedNone: "本月智能体还没有为你工作。从聊天中的一个请求或一项自动化开始吧。",
  actionsLine: "在 {runs} 个请求中完成了 {actions} 项操作",
  estimateNote: "估算：每个完成的请求计 {perRun} 分钟，每项执行的操作计 {perAction} 分钟。",
  cartsLine: "本月发送 {sent} 封挽回邮件，挽回了 {recovered} 个购物车",
  cartsLineOne: "本月发送 {sent} 封挽回邮件，挽回了 1 个购物车",
  nextTitle: "接下来的运行",
  nextEmpty: "没有已安排的自动化。",
  nextEmptyCta: "创建自动化",
  allSchedules: "全部自动化",
  fixTitle: "需要处理",
  fixNone: "一切正常：自动化正在运行，连接响应正常。",
  fixApprovalsOne: "1 项操作正在等待你的批准",
  fixApprovalsMany: "{n} 项操作正在等待你的批准",
  fixApprovalsCta: "查看",
  fixScheduleLine: "“{name}”已连续 {n} 次运行失败",
  fixScheduleCta: "检查",
  fixIntegrationLine: "{provider} 连接没有响应",
  fixIntegrationCta: "重新连接",
  fixRunLineOne: "{agent}：1 次运行失败",
  fixRunLineMany: "{agent}：{n} 次运行失败",
  fixRunCta: "查看错误",
};

export default copy;
