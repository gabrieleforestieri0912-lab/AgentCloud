import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "コストと使用状況",
  subtitle: "今月のエージェントの使用量と、プランの残りを確認できます。",
  planTitle: "プランの予算",
  noPlan: "有効なプランはありません。無料枠を利用中です。",
  tokensOf: "{used} / {limit} トークン",
  renews: "{date} に更新",
  manage: "サブスクリプションを管理",
  byAgentTitle: "エージェント別の使用状況",
  byAgentHint: "今月分。クレジットは自動実行に適用されます（1 クレジット = 1,000 トークン）。",
  agent: "エージェント",
  runs: "実行",
  tokens: "トークン",
  credits: "クレジット",
  generalAssistant: "汎用アシスタント",
  recentTitle: "最近の実行",
  date: "日付",
  trigger: "実行元",
  triggers: { chat: "チャット", manual: "チャットまたは手動", schedule: "自動化", delegation: "委任" },
  status: "ステータス",
  none: "今月の実行はありません。",
  limitsHint:
    "エージェントの使用量を制限するには、エージェントの設定で 1 回の実行あたりの予算を設定してください。",
  open: "開く",
  summaryTitle: "時間とトークン",
  summaryHint: "今月分。時間は新しい回答から計測します。以前の回答はトークンのみ集計されます。",
  messages: "チャットメッセージ",
  avgTime: "平均時間",
  avgTokens: "1メッセージあたりの平均トークン",
  workTime: "作業時間",
  duration: "所要時間",
  background: "バックグラウンドのエージェント",
};

export default copy;
