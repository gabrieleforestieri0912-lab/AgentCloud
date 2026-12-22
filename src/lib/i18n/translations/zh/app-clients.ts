import type { ClientPageContent, DocumentedClientSlug } from "../../appClients";

const copy: Record<DocumentedClientSlug, ClientPageContent> = {
  cli: {
    metaTitle: "AgentCloud CLI：即将推出",
    metaDescription:
      "AgentCloud CLI 即将到来：在脚本、cron 和 CI/CD 流水线中使用智能体，支持浏览器登录和可恢复的会话。看看它将如何工作。",
    badge: "终端",
    titleA: "AI 智能体，",
    titleB: "就在你的终端里",
    subtitle: "一个程序，用上你的所有智能体：在全屏 TUI 中聊天，从脚本运行任务，接着昨天的会话继续。",
    available: false,
    statusLabel: "即将推出",
    statusNote: "尚未在 npm 上发布，正在准备中。下面介绍它将如何工作，目前还没有可下载的内容。",
    backLabel: "应用与扩展",
    installTitle: "届时如何安装",
    installNote: "通过 npm 或脚本安装：两种方式安装的都是同一个 agentcloud 命令，支持浏览器登录和可恢复的会话。",
    installSteps: [
      { label: "通过 npm 或脚本安装" },
      { label: "在浏览器中登录，无需输入密码" },
      { label: "打开聊天并选择智能体" },
    ],
    featuresTitle: "它将能做什么",
    features: [
      {
        title: "流式回答",
        text: "对话内容实时呈现，支持 markdown，并显示智能体所改每个文件的 diff。",
      },
      {
        title: "全屏 TUI",
        text: "聊天界面配有侧边栏、会话历史和命令菜单：像编辑器一样顺手。",
      },
      {
        title: "可恢复的会话",
        text: "使用 --resume <id> 参数，即可从上次离开的地方继续对话。",
      },
      {
        title: "为 CI 而生",
        text: "在非交互式终端中，颜色会自动关闭；使用 act_ API 令牌即可完成身份验证，无需浏览器。",
      },
    ],
    ctaTitle: "想在发布时收到通知？",
    ctaText: "在此期间，你可以在网站上使用同一批智能体：同一账户，同样的集成。",
    ctaLabel: "联系我们",
  },
  extension: {
    metaTitle: "AgentCloud 浏览器扩展：即将推出",
    metaDescription:
      "AgentCloud 浏览器扩展即将登陆 Chrome Web Store：一个在当前标签页上工作的侧边面板，使用同一批智能体。",
    badge: "浏览器",
    titleA: "每个标签页，",
    titleB: "都有一位副驾驶",
    subtitle: "侧边面板能看到你正在浏览的页面，并使用同一批智能体：总结内容、提取数据，根据你眼前的上下文作答。",
    available: false,
    statusLabel: "即将推出",
    statusNote: "尚未发布，即将登陆 Chrome Web Store。下面介绍它将如何工作，无需手动加载安装包。",
    backLabel: "应用与扩展",
    installTitle: "届时如何安装",
    installNote: "仅通过官方商店安装，自动更新：无需在开发者模式下加载安装包。",
    installSteps: [
      { label: "从 Chrome Web Store 安装" },
      { label: "在你正在使用的标签页上打开侧边面板" },
      { label: "使用与网站相同的账户登录" },
    ],
    featuresTitle: "它将能做什么",
    features: [
      {
        title: "读取当前标签页",
        text: "直接从你眼前的文本、表格或表单入手，无需复制粘贴。",
      },
      {
        title: "侧边面板",
        text: "它就在页面旁边，正在阅读的内容始终在你眼前。",
      },
      {
        title: "与网站共用会话",
        text: "使用你已登录的账户：无需粘贴令牌。",
      },
      {
        title: "Chromium 浏览器",
        text: "适用于 Chrome、Edge、Brave 和 Opera。智能体和集成与平台完全一致。",
      },
    ],
    ctaTitle: "想在发布时收到通知？",
    ctaText: "在此期间，你可以在网站或 CLI 中使用同一批智能体：同一账户，同样的集成。",
    ctaLabel: "联系我们",
  },
  desktop: {
    metaTitle: "AgentCloud 桌面应用：为什么值得下载",
    metaDescription:
      "有了 AgentCloud 桌面应用，智能体也能在你的电脑上工作：使用你的文件夹和终端、独立的浏览器、本地 MCP 服务器和加密密钥。即将登陆 macOS、Windows 和 Linux。",
    badge: "桌面版",
    titleA: "你的 AI 团队，",
    titleB: "住进你的电脑",
    subtitle:
      "在网站上，智能体在云端处理你上传的文件。有了桌面应用，它还能在你的电脑上工作：打开文件夹、使用终端、替你浏览网页，并先征得你的许可。",
    available: false,
    statusLabel: "即将推出",
    statusNote: "发布后，下载链接会立即出现在这里。在此期间，你可以用同一账户在网站上使用其他所有功能。",
    backLabel: "应用与扩展",
    release: {
      statusLabel: "现已可用",
      statusNote: "版本 {version}。",
      signedNote: "macOS 和 Windows 版本已签名，系统会将其识别为安全的应用。",
      downloadTitle: "下载应用",
      downloadNote: "选择适合你系统的文件，安装后使用你的 AgentCloud 账户登录。",
      labels: {
        "mac-arm64": "macOS（Apple 芯片，M1 及更新机型）",
        "mac-x64": "macOS（Intel）",
        "mac-universal": "macOS",
        "win-x64": "Windows 10 和 11",
        "linux-AppImage": "Linux（.AppImage）",
        "linux-deb": "Linux（.deb，Ubuntu 和 Debian）",
      },
      unsignedWinTitle: "如果 Windows 显示“Windows 已保护你的电脑”",
      unsignedWinText:
        "应用尚未使用证书签名，因此首次打开时 Windows 会发出警告。点击“更多信息”（More info），再点击“仍要运行”（Run anyway）：只会出现这一次。",
      allFiles: "在 GitHub 上查看所有版本",
      ctaLabel: "创建账户",
    },
    comparison: {
      title: "网站还是桌面应用：有什么不同",
      subtitle: "同一账户，同一批智能体，同样的历史记录。不同的是智能体可以在哪里工作。",
      webLabel: "在网站上",
      clientLabel: "在桌面应用中",
      rows: [
        {
          topic: "文件与电脑",
          web: "你手动将文件上传到聊天。订阅套餐后，命令会在云端的 Linux 机器上运行。",
          client: "你关联电脑上的文件夹：智能体可读取、搜索和编辑其中的文件，每次更改都等你确认。终端就是你电脑自己的终端。",
        },
        {
          topic: "智能体的工作方式",
          web: "聊天、生成文件和网站、项目以及定时自动化。",
          client: "它还能在你的电脑上工作，并提供三种自主级别：事事询问、自行编辑文件，或全部自动完成。在 git 文件夹中，它会使用单独的副本，由你决定应用或放弃。",
        },
        {
          topic: "已连接的工具",
          web: "Gmail、Shopify、Notion 等在线连接器，以及技能和插件。",
          client: "还包括在你电脑上运行的 MCP 服务器和你的 API 密钥，密钥加密保存在系统钥匙串中，绝不会向 AI 展示。",
        },
        {
          topic: "浏览网页",
          web: "智能体从服务器搜索并读取网页，但不会替你打开网站。",
          client: "内置浏览器，与你自己的浏览器分开：智能体可打开网站、填写页面，遇到新网站、银行和重要操作时会先征求许可。",
        },
        {
          topic: "什么时候更适合用网站",
          web: "无需安装，任何电脑都能用，还可以分享聊天链接。即使你的电脑关机，定时自动化也会在云端运行。",
          client: "智能体专属的窗口，并保持登录状态。关闭应用后，电脑上的工作会停止。",
        },
      ],
      note: "你不必二选一：网站和应用使用同一账户，协同工作。",
    },
    installTitle: "届时如何安装",
    installNote: "从本页面进行官方下载。",
    installSteps: [
      { label: "下载适合你系统的安装包", code: "macOS — .dmg" },
      { label: "Windows", code: "Windows — .exe" },
      { label: "Linux", code: "Linux — .AppImage, .deb" },
      { label: "使用同一账户登录，你的智能体都在这里" },
    ],
    featuresTitle: "应用能做什么",
    features: [
      {
        title: "你电脑上的文件夹",
        text: "无需上传，智能体即可处理你的文件。.env 和私钥等敏感文件始终禁止访问。",
      },
      {
        title: "你电脑上的终端",
        text: "最多 8 个真实终端，由你和智能体共同使用。",
      },
      {
        title: "清晰的权限",
        text: "逐一批准重要操作，或由你决定哪些事智能体可以自行完成、哪些绝对不行。",
      },
      {
        title: "同一平台",
        text: "与网站上相同的智能体、相同的集成、相同的历史记录。",
      },
    ],
    ctaTitle: "想成为首批用户？",
    ctaText: "在此期间，你可以用同一账户在网站上与同一批智能体协作。",
    ctaLabel: "联系我们",
  },
};

export default copy;
