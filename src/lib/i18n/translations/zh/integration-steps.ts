import type { IntegrationStepsCopy } from "../../integration-steps";

const copy: IntegrationStepsCopy = {
  title: "你的智能体就在你已经使用的应用中工作。",
  steps: [
    { title: "你的店铺", desc: "订单、产品、库存和流量：智能体可读取并更新 Shopify 或 WooCommerce。" },
    { title: "邮件与客户", desc: "经你同意后，它们会回复客户、挽回弃单，并让 CRM 保持最新。" },
    { title: "日历与表单", desc: "它们会预约日程、收集表单请求，不会重复预约。" },
    { title: "文档与表格", desc: "报告、价目表和报价单直接出现在你工作的地方：Google、Microsoft 365、Notion、Airtable。" },
    { title: "团队与提醒", desc: "它们在 Slack 上向团队同步进展，在项目中创建任务，并在需要你做决定时提醒你。" },
  ],
  progress: "第 {n} 步，共 5 步",
};

export default copy;
