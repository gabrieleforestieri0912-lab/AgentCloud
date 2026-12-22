import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "如果 Google 显示“未经验证的应用”：点击“高级”→“转至 AgentCloud”（Advanced → Go to AgentCloud），即可安全继续。";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "连接你的店铺：智能体可读取产品、创建购物车并查询订单。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "准备好你的店铺地址：例如 your-store.myshopify.com。你必须是店铺管理员。" },
      { title: "连接", desc: "点击“连接”→ 输入域名 → 在 Shopify 上授权（一键完成）。" },
      { title: "试用", desc: "回到这里：你会看到“已连接”。向智能体提出：查找一个产品或创建购物车。" },
    ],
    needHelp: "如果出现错误，请检查域名，并确认 AgentCloud 应用已获批准。",
  },
  github: {
    provider: "github",
    whatItDoes: "连接 GitHub：智能体可读取仓库、PR 和 issue。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "你需要一个 GitHub 账户。连接前请先登录 github.com。" },
      { title: "连接", desc: "点击“连接”→ 在 GitHub 上授权 AgentCloud → 回到这里。" },
      { title: "试用", desc: "已连接。试着说：列出我的仓库，或创建一个 issue。" },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "连接 ClickUp：智能体可创建任务并整理你的项目。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "你需要一个 ClickUp 账户：Free 套餐也可以。请先登录 clickup.com。" },
      { title: "连接", desc: "点击“连接”→ 选择要授权的 Workspace → 回到这里。" },
      { title: "试用", desc: "已连接。试着说：在我的空间中创建一个测试任务。" },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "连接 Asana：智能体可创建任务并更新项目。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "你需要一个 Asana 账户。请先登录 app.asana.com。" },
      { title: "连接", desc: "点击“连接”→ 在 Asana 上授权 AgentCloud → 回到这里。" },
      { title: "试用", desc: "已连接。试着说：在我的项目中创建一个测试任务。" },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "连接你的邮箱：智能体可读取、分类邮件并起草回复。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "使用你的 Google 账户。无需复制任何密码。" },
      { title: "连接", desc: "点击“连接 Google”→ 允许访问 Gmail 和日历（Google 页面）。" },
      { title: "试用", desc: "你会看到已连接的邮箱。试着说：整理今天的邮件。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "连接你的日历：智能体可预约会议并查询空闲时间。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "与 Gmail 使用同一个 Google 账户。一个账户就够了。" },
      { title: "连接", desc: "点击“连接 Google”→ 允许访问日历。" },
      { title: "试用", desc: "已连接。试着说：添加一个明天下午 3 点的日程。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "连接你的 CRM：智能体可读取和创建联系人。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "你需要一个 HubSpot 账户（免费版即可）。请先登录。" },
      { title: "连接", desc: "点击“连接”→ 选择 HubSpot 账户 → 授权。" },
      { title: "试用", desc: "已连接。对 Lead Capture 说：创建一个测试联系人。" },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "连接你的 Notion 页面：智能体可读取、创建和更新文档。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "打开 Notion，准备好你的工作区。" },
      { title: "连接", desc: "点击“连接”→ 选择要共享的页面 → 允许。" },
      { title: "试用", desc: "已连接。试着说：在 Notion 中创建一条包含今日摘要的笔记。" },
    ],
    needHelp: "如果看不到任何页面，请在 Notion 中将页面共享给 AgentCloud 集成。",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "连接 Google Sheets：智能体可读取、写入并生成报告。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "一个 Google 账户。无需上传文件。" },
      { title: "连接", desc: "点击“连接”→ 在 Google 上允许访问 Sheets（电子表格）。" },
      { title: "试用", desc: "已连接。试着说：读取我的销售表格的最后一行。" },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "连接 Slack：智能体可向你的团队发送通知。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "你必须是管理员，或有权在 Slack 上添加应用。" },
      { title: "连接", desc: "点击“连接”→ 选择工作区 → 授权机器人。" },
      { title: "试用", desc: "已连接。试着说：在 Slack 上把新的潜在客户告诉团队。" },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "连接 Google Drive：智能体可查找你的文件并读取其内容。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "一个 Google 账户。无需上传文件。" },
      { title: "连接", desc: "点击“连接”→ 授权 Google Drive。你会看到两项：读取文件和创建文件。" },
      { title: "试用", desc: "已连接。试着说：找到我的预算文档并总结。" },
    ],
    needHelp: "如果某个文件没有显示，请确认它不在回收站中，并且智能体有读取权限。",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "连接 Airtable：智能体可读取你的数据库、表格和记录。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "一个 Airtable 账户。至少要有一个数据库共享给该集成。" },
      { title: "连接", desc: "点击“连接”→ 在 Airtable 上授权 → 选择要共享的数据库。" },
      { title: "试用", desc: "已连接。试着问：我的 CRM 数据库有多少个表格？然后说：列出 Status: Open 的记录。" },
    ],
    needHelp: "如果某个数据库没有显示，请记得必须将它共享给该集成：打开数据库 → Share → 添加该集成。",
  },
  trello: {
    provider: "trello",
    whatItDoes: "连接 Trello：智能体可读取你的看板和卡片，包括截止日期。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "一个 Trello 账户。无需任何准备：只要授权即可。" },
      { title: "连接", desc: "点击“连接”→ 在 Trello 上授权 → 允许（Allow）。连接有效期为 30 天。" },
      { title: "试用", desc: "已连接。试着问：我有哪些看板？然后说：列出本周到期的卡片。" },
    ],
    needHelp: "Trello 令牌会在 30 天后过期，且不会自动续期：当智能体提示连接已过期时，请再次点击“连接”。",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "连接 WooCommerce：智能体可读取你店铺的产品、订单和客户。",
    time: "3 分钟",
    steps: [
      {
        title: "准备",
        desc: "请先检查两项，否则无法开始。1) 设置 → 固定链接（Settings → Permalinks）：选择“朴素”（Plain）以外的任意选项，否则授权地址不存在，WooCommerce 会返回 404。2) 以店铺管理员（Administrator）或店铺经理（Shop Manager）身份批准：角色权限较低时，WooCommerce 会提示“你没有权限”，且不显示任何内容。",
      },
      {
        title: "连接",
        desc: "在下方仅粘贴你的店铺域名（https://your-store.com，不含 /wp-admin），然后点击按钮。你会转到 WooCommerce，并看到“AgentCloud 想要连接到你的店铺”以及只读权限：请确认下方显示的域名是 www.agentcloud.agency，然后点击“批准”（Approve）。你无需在这里输入任何密钥：批准后，WooCommerce 会生成凭据并发送给我们。",
      },
      { title: "试用", desc: "已连接。试着问：哪些订单正在处理中？然后说：列出缺货的产品。如果卡片一直显示“已收到授权”，请重新加载：凭据是通过单独的请求送达的。" },
    ],
    needHelp: "如果授权页面没有出现：请检查固定链接（设置 → 固定链接（Settings → Permalinks），不能是“朴素”（Plain））以及批准者的角色（需要管理员或店铺经理）。如果批准已完成但卡片仍在等待，说明凭据尚未送达：请重新加载页面。",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "连接 Mailchimp：智能体可读取你的受众、统计数据和营销活动。",
    time: "2 分钟",
    steps: [
      {
        title: "准备",
        desc: "在 Mailchimp 中打开 Account → Extras → OAuth2 → 注册一个集成。复制 API Key 和 Client Secret。",
      },
      { title: "连接", desc: "点击“连接”→ 在 Mailchimp 上授权。无需付费套餐。" },
      { title: "试用", desc: "已连接。试着问：我的受众有多少人？然后问：上一次营销活动效果如何？" },
    ],
    needHelp: "如果某个受众没有显示，说明 OAuth2 集成需要 Read-Write 权限。仅限已明确同意的联系人；安排和发送营销活动始终需要在聊天中获得批准，如果合规检查为红色则会被阻止。",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "连接 Google Docs：智能体可创建文档，并添加内容和表格。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "你需要一个 Google 账户。无需上传文件。" },
      { title: "连接", desc: "点击“连接”→ 允许访问 Docs（仅限应用创建的文件和你打开的文件）。不会访问你的整个 Drive。" },
      { title: "试用", desc: "已连接。试着说：创建一份包含今日报告的文档。你也可以在聊天中通过“保存到 Google Docs”保存文件。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "连接 Google Forms：智能体可创建线索表单、添加问题并读取回复。",
    time: "1 分钟",
    steps: [
      { title: "准备", desc: "你需要一个 Google 账户。先想好表单的标题和问题。" },
      { title: "连接", desc: "点击“连接”→ 允许访问表单和回复（回复为只读）。" },
      { title: "试用", desc: "已连接。试着说：创建一个包含姓名、电子邮件和留言的联系表单。每个表单都包含隐私声明。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "连接 Google Analytics：智能体可读取流量、热门页面和转化数据（只读）。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "你需要一个有权访问 GA4 媒体资源的 Google 账户。可打开 analytics.google.com 确认。" },
      { title: "连接", desc: "点击“连接”→ 允许读取 Analytics 数据（只读，不会更改）。" },
      { title: "试用", desc: "已连接。试着问：你能看到哪些媒体资源？然后问：过去 28 天的流量怎么样？" },
    ],
    needHelp: "如果看不到任何媒体资源，说明已连接的 Google 账户需要在 GA4 中获得该媒体资源的访问权限（管理 → 访问权限管理（Admin → Access management））。仅显示汇总数据。",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "连接 Outlook：智能体可读取邮件、起草回复并管理你的 Microsoft 日历。",
    time: "2 分钟",
    steps: [
      { title: "准备", desc: "你需要一个 Microsoft 账户（免费的 outlook.com 账户也可以）。连接前请先登录 outlook.com。" },
      { title: "连接", desc: "点击“连接”→ 使用 Microsoft 登录 → 允许访问邮件和日历（仅限这两项，不含文件）。即使你已将 Microsoft 365 用于文档，也可以连接：两者的授权相互独立。" },
      { title: "试用", desc: "已连接。试着问：我有未读邮件吗？然后说：创建一个明天下午 3 点的日程。发送邮件始终需要你在聊天中批准。" },
    ],
    needHelp: "如果出现权限错误，请从此页面连接 Microsoft Outlook（用于文件的 Microsoft 365 并不够）。如果 Microsoft 要求管理员同意，说明你的租户有此要求：请联系你的 IT 管理员。",
  },
};

export default copy;
