import type { ConnectionsCopy } from "../../connections";

const copy: ConnectionsCopy = {
  metaTitle: "连接",
  title: "连接",
  subtitle: "你的智能体可以使用的所有应用，集中在一处。令牌只保存在服务器上，绝不会传到浏览器。",
  appsTitle: "应用与服务",
  appsSubtitle: "Shopify、Google、Microsoft、Stripe、Notion、Slack 及其他内置集成。",
  mcpTitle: "MCP 服务器",
  mcpSubtitle: "通过 MCP 服务器连接外部应用，并选择智能体可以使用哪些工具。",
  jumpApps: "应用与服务",
  jumpMcp: "MCP 服务器",
  progressNone: "从第一个开始：在下方选择一个应用，然后点击“连接”。只需 2 分钟，无需写代码。",
  progressSome: "已连接 {connected} / {total}",
  progressAll: "已全部连接：去聊天中试试你的智能体吧。",
  statusConnected: "连接成功。",
  statusDisconnected: "应用已断开连接。",
  statusPending: "已收到授权：凭据正在传送。请稍后刷新。",
  statusError: "连接未成功。",
};

export default copy;
