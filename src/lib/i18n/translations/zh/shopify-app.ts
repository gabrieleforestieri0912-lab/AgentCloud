import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "连接你的 Shopify 店铺",
  metaDescription: "Shopify 后台中的 AgentCloud 面板：通过会话令牌验证店铺，并在模板中启用小组件。",
  badge: "Shopify 应用",
  title: "AgentCloud，为你的 Shopify 店铺而来",
  subtitle: "我们使用由 Shopify 签名的会话令牌验证店铺，因此应用可以代你操作，而你无需分享密码或令牌。",
  checking: "正在验证店铺…",
  verifiedTitle: "店铺已验证",
  verifiedText: "已通过 Shopify 为本次会话签发的会话令牌完成店铺身份验证。",
  shopLabel: "店铺",
  userLabel: "Shopify 用户",
  scopeLabel: "已授予的权限",
  errorTitle: "验证失败",
  errorText: "无法验证店铺。请从 Shopify 后台重新加载页面；如果问题仍然存在，请检查应用是否已安装。",
  notEmbeddedTitle: "此页面需在 Shopify 中打开",
  notEmbeddedText: "请从 Shopify 后台打开（模板 → 自定义 → 应用嵌入（Themes → Customize → App embeds）→ AgentCloud），查看店铺状态。",
  openSite: "前往网站",
  stepsTitle: "在模板中启用嵌入",
  steps: [
    "打开“在线商店 → 模板 → 自定义”（Online Store → Themes → Customize）",
    "在“应用嵌入”（App embeds）中选择 AgentCloud 并开启该区块",
    "保存模板：小组件随即出现在店铺中",
  ],
  ctaConnect: "连接你的 AgentCloud 账户",
  ctaDashboard: "前往控制台",
  securityNote: "应用请求携带 Shopify 会话令牌（HS256），并在服务器端验证。",
};

export default copy;
