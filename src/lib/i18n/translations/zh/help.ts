import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "帮助中心与文档",
  title: "今天有什么可以帮你？",
  subtitle: "查找快速指南和常见问题的解答，或直接联系我们的团队。",
  searchPlaceholder: "搜索主题、集成、积分...",
  clear: "清除",
  faqTitle: "常见问题",
  faqSubtitle: "最常见问题的解答",
  filteredBy: "筛选条件：{category}",
  showAll: "显示全部",
  noResults: "未找到结果",
  noResultsHint: "请换个搜索词，或浏览上方的分类。",
  contactTitle: "没有找到你需要的内容？",
  contactText: "写信给我们：无论是设置、技术问题还是商务咨询，我们都会在一个工作日内回复。",
  contactCta: "联系支持",
  plansCta: "查看套餐",
  categories: {
    "getting-started": {
      title: "快速入门",
      desc: "帮助你开始使用 AgentCloud 并设置工作区的快速指南。",
    },
    agents: {
      title: "AI 智能体",
      desc: "智能体的个性化、指令、自主级别和管理。",
    },
    integrations: {
      title: "集成",
      desc: "连接 Shopify、Google、Slack、HubSpot 及其他支持的工具。",
    },
    credits: {
      title: "套餐与积分",
      desc: "账单、升级、积分用量和订阅管理。",
    },
    api: {
      title: "API 与开发者",
      desc: "目前可用的功能，以及如何申请定制集成。",
    },
    security: {
      title: "安全与隐私",
      desc: "数据保护、GDPR、访问管理和加密。",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "AgentCloud 是什么？如何运作？",
      a: "AgentCloud 是一个即用型 AI 智能体平台，涵盖销售、客户支持、营销和运营。每个智能体专精于特定任务，并可连接你已在使用的工具，例如 Shopify、Gmail、Google Calendar、Slack 和 HubSpot。",
    },
    {
      category: "getting-started",
      q: "如何激活我的第一个智能体？",
      a: "创建账户，从目录中选择智能体，连接所需的集成，然后完成引导设置。无需写代码：约 5 分钟即可连接店铺，智能体随即开始工作。",
    },
    {
      category: "agents",
      q: "如何自定义指令和自主级别？",
      a: "你可以在智能体页面和设置中定义指令、语气和自主级别。更改数据的操作可以设为执行前需经你批准。",
    },
    {
      category: "agents",
      q: "它能分析竞争对手并帮我找到新客户吗？",
      a: "可以。Research Agent 会在网上研究你所在细分领域的竞争对手：价格、服务和评价，每个数据都附有来源。它还能寻找潜在客户，以及同一细分领域中可以合作的小型企业，并给你一份附有来源的名单。联系谁由你决定，消息也由你亲自发送。",
    },
    {
      category: "integrations",
      q: "如何连接 Shopify 或我的 Google 账户？",
      a: "前往“集成”，选择服务商，并通过 OAuth 授权访问。每个连接都经过加密，可一键撤销。最新的集成列表和状态请见“集成”页面。",
    },
    {
      category: "credits",
      q: "积分如何使用？",
      a: "付费套餐包含每月积分额度；Free 套餐为 7 天试用，提供 1,000 积分，由所有智能体共用。试用结束后，你会留在 Free 套餐，可继续使用助手，每天 5 条消息。你可以在账户菜单中查看剩余积分、升级到更高套餐或购买积分包。",
    },
    {
      category: "security",
      q: "我的数据和对话受到保护吗？",
      a: "是的：传输经过加密，每个账户只能看到自己的数据，连接可随时撤销。数据不会用于训练公共模型。详情请见隐私政策和服务条款。",
    },
    {
      category: "api",
      q: "可以通过 API 或 webhook 集成 AgentCloud 吗？",
      a: "API 访问和 webhook 尚未向所有人开放。如果你需要定制集成，请通过表单联系我们：我们会与你一起评估。",
    },
  ],
};

export default copy;
