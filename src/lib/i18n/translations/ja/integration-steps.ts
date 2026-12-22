import type { IntegrationStepsCopy } from "../../integration-steps";

const copy: IntegrationStepsCopy = {
  title: "エージェントは、あなたがすでに使っているアプリの中で働きます。",
  steps: [
    { title: "ストア", desc: "注文、商品、在庫、トラフィック。エージェントが Shopify や WooCommerce の情報を読み取り、更新します。" },
    { title: "メールと顧客", desc: "あなたの承認のもと、顧客への返信、カゴ落ちの回復、CRM の更新を行います。" },
    { title: "カレンダーとフォーム", desc: "予約を登録し、フォームからの依頼を集めます。ダブルブッキングはありません。" },
    { title: "ドキュメントとシート", desc: "レポート、価格表、見積書が、Google、Microsoft 365、Notion、Airtable など普段の作業場所に届きます。" },
    { title: "チームと通知", desc: "Slack でチームに状況を共有し、プロジェクトにタスクを作成し、判断が必要なときにお知らせします。" },
  ],
  progress: "ステップ {n} / 5",
};

export default copy;
