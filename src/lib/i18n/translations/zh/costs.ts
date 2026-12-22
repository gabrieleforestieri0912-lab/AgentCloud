import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "费用与用量",
  subtitle: "查看智能体本月的用量，以及套餐还剩多少额度。",
  planTitle: "套餐额度",
  noPlan: "没有有效的套餐：你正在使用免费额度。",
  tokensOf: "{used} / {limit} token",
  renews: "{date} 续期",
  manage: "管理订阅",
  byAgentTitle: "各智能体用量",
  byAgentHint: "当前月份。积分用于自动运行（1 积分 = 1,000 token）。",
  agent: "智能体",
  runs: "运行",
  tokens: "token",
  credits: "积分",
  generalAssistant: "通用助手",
  recentTitle: "最近的运行",
  date: "日期",
  trigger: "来源",
  triggers: { chat: "聊天", manual: "聊天或手动", schedule: "自动化", delegation: "委派" },
  status: "状态",
  none: "本月没有运行。",
  limitsHint: "要限制某个智能体的支出，请在该智能体的设置中设定每次运行的预算。",
  open: "打开",
};

export default copy;
