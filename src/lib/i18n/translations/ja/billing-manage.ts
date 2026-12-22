import type { BillingManageCopy } from "../../billing-manage";

const copy: BillingManageCopy = {
  cancel: "期間終了時に解約",
  cancelConfirmHint: "支払い済みの期間が終わるまで有効で、その後は更新されません。",
  resume: "自動更新を再開",
  endsOn: "解約済み：{date} まで有効",
  renewsOn: "{date} に更新",
  expired: "期限切れ",
  expiredOn: "{date} に期限切れ、更新は未確認",
  notices: {
    portal_unavailable:
      "現在、お使いのアカウントでは支払いポータルを利用できません。解約は下から行えます。エージェントは支払い済みの期間が終わるまで有効です。",
    cancelled:
      "解約を受け付けました。エージェントは支払い済みの期間が終わるまで有効で、更新されません。",
    resumed: "自動更新を再開しました。サブスクリプションはこれまでどおり継続します。",
    cancel_error:
      "解約できませんでした。数分後に再試行するか、サポートにお問い合わせください。",
    cancel_unsupported: "このサブスクリプションは PayPal アカウントで管理されています。",
    has_plan:
      "すでに有効なプランがあります。二重に支払うことのないよう、下のボタンでプランを変更してください。",
    plan_changed: "プランを更新しました。含まれるエージェントはすでに有効です。",
  },
};

export default copy;
