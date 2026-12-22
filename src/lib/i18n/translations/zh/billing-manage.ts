import type { BillingManageCopy } from "../../billing-manage";

const copy: BillingManageCopy = {
  cancel: "周期结束时取消",
  cancelConfirmHint: "在已付费周期结束前保持有效，之后不再续订。",
  resume: "重新开启续订",
  endsOn: "已取消：有效期至 {date}",
  renewsOn: "{date} 续订",
  expired: "已过期",
  expiredOn: "已于 {date} 过期，续订未确认",
  notices: {
    portal_unavailable:
      "你的账户目前无法使用付款门户。你仍可在下方取消：智能体在已付费周期结束前保持有效。",
    cancelled: "取消已保存。智能体在已付费周期结束前保持有效，之后不再续订。",
    resumed: "已重新开启续订。你的订阅将照常继续。",
    cancel_error: "取消未成功。请几分钟后重试，或联系支持团队。",
    cancel_unsupported: "此订阅通过你的 PayPal 账户管理。",
    has_plan: "你已有有效的套餐：请使用下方按钮更改，避免为两个订阅付费。",
    plan_changed: "套餐已更新。所含的智能体已激活。",
  },
};

export default copy;
