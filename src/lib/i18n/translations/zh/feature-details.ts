import type { FeatureDetailContent, FeatureSlug } from "../../featureDetails";

const copy: Record<FeatureSlug, FeatureDetailContent> = {
  agents: {
    metaTitle: "即用型 AI 智能体",
    metaDescription:
      "已为电商、获客、客户支持和营销配置好的 AI 智能体：价格清晰，集成全包，免费试用 14 天。",
    badge: "智能体",
    titleA: "AI 智能体",
    titleB: "开箱即用",
    subtitle:
      "不是需要你自己训练的通用模型，而是已为具体工作配置好的智能体：自带集成，价格清晰，设置全程有引导。",
    intro:
      "目录汇集了电商、获客、客户支持、营销和数据等领域的专业智能体。每个页面都写明它能做什么、用到哪些工具、每月多少钱。选一个，激活，即可开始：无需搭建任何基础设施。",
    homeLink: "返回首页",
    benefitsTitle: "为什么这样设计",
    benefits: [
      {
        title: "价格透明",
        text: "激活之前，每个页面都会列出月费、类别和真实使用场景。",
      },
      {
        title: "引导式设置",
        text: "选好智能体，连接你的工具，跟着引导完成设置，无需写代码。",
      },
      {
        title: "免费试用 14 天",
        text: "14 天内可使用全部功能，并获得 1,000 积分，无需信用卡。",
      },
      {
        title: "只为需要的付费",
        text: "按智能体订阅：用哪个就激活哪个，随时可以取消。",
      },
    ],
    stepsTitle: "如何开始",
    steps: [
      {
        title: "选择智能体",
        text: "浏览目录，打开页面查看：它能做什么、使用哪些集成、价格多少。",
      },
      {
        title: "连接你的工具",
        text: "Gmail、日历、Shopify 等工具均通过安全登录连接，无需复制任何密钥。",
      },
      {
        title: "把工作交出去",
        text: "在聊天中说出你的需求，智能体就会执行，并告诉你做了什么、哪些需要你批准。",
      },
    ],
    highlightsTitle: "要点速览",
    relatedTitle: "其他功能",
    ctaTitle: "找到适合你的智能体",
    ctaText: "目录完全公开：激活之前，你可以查看每个页面，了解价格和集成。",
    ctaLabel: "浏览智能体",
    ctaHref: "/agents",
  },
  integrations: {
    metaTitle: "点击 2 下，完成集成",
    metaDescription:
      "将 Shopify、Gmail、日历、Slack 和 HubSpot 连接到你的 AgentCloud 智能体：OAuth 授权，令牌加密，无需粘贴密钥。",
    badge: "集成",
    titleA: "你的工具",
    titleB: "点击 2 下即可连接",
    subtitle:
      "Shopify、Gmail、日历、Slack、HubSpot 等等：智能体直接在你的工具中工作，访问安全，无需粘贴密钥。",
    intro:
      "只会待在聊天里的智能体用处不大。集成让它有了双手：读取订单、安排预约、发送邮件、更新联系人。连接就是一次普通的授权流程：授权一次即可，随时可以撤销。",
    homeLink: "返回首页",
    benefitsTitle: "集成如何运作",
    benefits: [
      {
        title: "点击 2 下即可连接",
        text: "无需复制 API 密钥：在服务商页面完成授权，就能继续工作。",
      },
      {
        title: "凭据受到保护",
        text: "令牌始终加密，智能体只能看到执行所请求操作所需的内容。",
      },
      {
        title: "状态一目了然",
        text: "在控制台中查看哪些工具已连接、哪些需要重新授权。",
      },
      {
        title: "目录持续扩充",
        text: "新的集成不断加入；尚未上线的都有明确标注。",
      },
    ],
    stepsTitle: "如何连接",
    steps: [
      {
        title: "选择工具",
        text: "从智能体页面或集成页面进行选择。",
      },
      {
        title: "授权",
        text: "服务商会打开自己的授权页面：我们不会获得你的任何密码。",
      },
      {
        title: "在聊天中使用",
        text: "此后，只要你开口，智能体就能在该工具中执行操作。",
      },
    ],
    highlightsTitle: "要点速览",
    relatedTitle: "其他功能",
    ctaTitle: "查看完整目录",
    ctaText: "看看哪些集成已上线、哪些即将推出，以及使用它们的智能体。",
    ctaLabel: "查看集成",
    ctaHref: "/integrations",
  },
  chat: {
    metaTitle: "真正能办事的聊天",
    metaDescription:
      "AgentCloud 聊天不止于回答：经你批准，它会查找产品、生成购物车链接、安排预约、发送邮件并生成文件。",
    badge: "聊天",
    titleA: "不只会聊天",
    titleB: "更能真正办事",
    subtitle:
      "不只是回答问题：智能体会查找产品、生成购物车链接、安排预约、发送邮件并生成文件。",
    intro:
      "聊天就是你的指挥室。用平常说话的方式写下需求：智能体会规划步骤，调用已连接的工具，并把结果呈现给你。最敏感的操作只有在你确认后才会启动。",
    homeLink: "返回首页",
    benefitsTitle: "与聊天机器人有何不同",
    benefits: [
      {
        title: "真实操作",
        text: "购物车、订单、邮件、日历、生成文件：不止于文字。",
      },
      {
        title: "附件与语音",
        text: "附加图片或文件，也可以语音听写，发送前还能通读一遍。",
      },
      {
        title: "成果即拿即用",
        text: "生成的文档和文件可直接预览，需要时随时下载。",
      },
      {
        title: "人工确认",
        text: "敏感操作只有在你明确批准后才会启动。",
      },
    ],
    stepsTitle: "如何使用",
    steps: [
      {
        title: "说明目标",
        text: "用平常的话说，就像向同事交代工作一样。",
      },
      {
        title: "智能体制定计划",
        text: "它会把工作拆分成步骤，并使用可用的集成。",
      },
      {
        title: "你来检查和批准",
        text: "查看它做了什么，调整方向，并批准需要你同意的操作。",
      },
    ],
    highlightsTitle: "要点速览",
    relatedTitle: "其他功能",
    ctaTitle: "体验聊天",
    ctaText: "14 天免费试用提供 1,000 积分，所有智能体通用：足够你了解它的本领。",
    ctaLabel: "打开聊天",
    ctaHref: "/chat",
  },
  dashboard: {
    metaTitle: "控制台、报告与导出",
    metaDescription:
      "AgentCloud 控制台：智能体动态、每月用量、集成状态和订阅，报告可导出为 PDF 和 Excel。",
    badge: "控制台",
    titleA: "一个屏幕",
    titleB: "掌控全局",
    subtitle: "活跃的智能体、已完成的工作、用量和订阅：做决定所需的信息，都在控制台里。",
    intro:
      "智能体在工作，你也需要一个地方查看：它们做了什么、用了多少、连接了哪些工具。你还可以在这里管理订阅，并下载 PDF 和 Excel 报告。",
    homeLink: "返回首页",
    benefitsTitle: "你能在这里看到什么",
    benefits: [
      {
        title: "历史与动态",
        text: "每个智能体执行了什么、何时执行，一看便知，无需翻找对话。",
      },
      {
        title: "可导出的报告",
        text: "将数据导出为 PDF 和 Excel，方便分享或存档。",
      },
      {
        title: "用量与上限",
        text: "每月用量和套餐额度始终可见，达到上限前会提醒你。",
      },
      {
        title: "订阅集中管理",
        text: "在同一页面激活、暂停或取消各个智能体。",
      },
    ],
    stepsTitle: "三个分区",
    steps: [
      {
        title: "概览",
        text: "活跃的智能体、近期动态和连接状态。",
      },
      {
        title: "报告",
        text: "一段时间内的用量和结果，可导出为 PDF 和 Excel。",
      },
      {
        title: "订阅",
        text: "有效套餐、续订和付款方式，并可进入账单门户。",
      },
    ],
    highlightsTitle: "要点速览",
    relatedTitle: "其他功能",
    ctaTitle: "打开控制台",
    ctaText: "还没有账户？创建一个，几分钟内就能激活你的第一个智能体。",
    ctaLabel: "前往控制台",
    ctaHref: "/dashboard",
  },
  "agents-autonomous": {
    metaTitle: "自主智能体：你不在，工作照常进行",
    metaDescription:
      "AgentCloud 能够自主行动：你设定时间和内容，智能体在后台运行，必要时请求批准，每项操作都可逐步回放。",
    badge: "自主",
    titleA: "你不在时",
    titleB: "智能体照样工作",
    subtitle:
      "定时运行、后台执行、逐项批准、逐步回放：真正持续的委托，不再局限于一次聊天。",
    intro:
      "过去，只有你在聊天时智能体才会工作。现在，由你决定它能走多远：交给它一份计划，它就会按你选定的时间运行，按自主级别展示每项操作，凡是会产生实际影响、需由你批准的地方，都会停下来询问。万一出了问题，回放能让你一步一步重看整个执行过程。",
    homeLink: "返回首页",
    benefitsTitle: "有哪些变化",
    benefits: [
      {
        title: "按你的时间表工作",
        text: "每小时或每天：智能体按你选择的时区执行你给出的指令，夏令时也会自动处理。",
      },
      {
        title: "自主级别 L0–L3",
        text: "L0 观察，L1 提议，L2 执行并通知，L3 在预算内自主工作：每个级别都由你选择，绝不由系统决定。",
      },
      {
        title: "关键之处由你批准",
        text: "邮件、订单、发票等会产生实际影响的操作都要经过你：批准、修改或拒绝提议。",
      },
      {
        title: "完整回放",
        text: "每次运行都有记录：沿时间线逐步查看，并了解每次运行准确的 token 和积分用量。",
      },
    ],
    stepsTitle: "工作原理",
    steps: [
      {
        title: "创建定时任务",
        text: "选择智能体，写下指令，设定时间（预设或高级 cron）：接下来的 5 次运行会立即显示。",
      },
      {
        title: "设置自主级别",
        text: "默认设置：读取无需批准，写入需要批准。连续 10 次批准且未作修改后，系统会建议升级到 L2，但决定权始终在你。",
      },
      {
        title: "实时查看，事后回放",
        text: "任务控制中心实时显示运行状态，回放则带你在事后重温每一步。",
      },
    ],
    highlightsTitle: "要点速览",
    relatedTitle: "其他功能",
    ctaTitle: "体验自主智能体",
    ctaText: "激活一个智能体，创建你的第一个定时任务，并立即手动运行测试。",
    ctaLabel: "前往智能体",
    ctaHref: "/agents",
  },
};

export default copy;
