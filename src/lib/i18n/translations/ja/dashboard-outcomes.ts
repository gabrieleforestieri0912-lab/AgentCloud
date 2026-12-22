import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "成果",
  savedLead: "今月、エージェントが節約した作業時間はおよそ",
  savedTail: "です。",
  hoursUnit: "時間",
  minutesUnit: "分",
  savedNone:
    "今月はまだエージェントが作業していません。チャットでの依頼か自動化から始めましょう。",
  actionsLine: "{runs} 件の依頼で {actions} 件の操作を完了",
  estimateNote: "推定：完了した依頼 1 件につき {perRun} 分、操作 1 件につき {perAction} 分。",
  cartsLine: "今月、{sent} 通の回収メールから {recovered} 件のカートを回収しました",
  cartsLineOne: "今月、{sent} 通の回収メールから 1 件のカートを回収しました",
  nextTitle: "今後の実行",
  nextEmpty: "予定されている自動化はありません。",
  nextEmptyCta: "自動化を作成",
  allSchedules: "すべての自動化",
  fixTitle: "対応が必要",
  fixNone: "対応が必要な項目はありません。自動化は動作しており、接続も正常です。",
  fixApprovalsOne: "1 件の操作があなたの承認を待っています",
  fixApprovalsMany: "{n} 件の操作があなたの承認を待っています",
  fixApprovalsCta: "確認する",
  fixScheduleLine: "「{name}」の実行が {n} 回連続で失敗しました",
  fixScheduleCta: "チェック",
  fixIntegrationLine: "{provider} の接続が応答していません",
  fixIntegrationCta: "再接続",
  fixRunLineOne: "{agent}：1 件の実行が失敗しました",
  fixRunLineMany: "{agent}：{n} 件の実行が失敗しました",
  fixRunCta: "エラーを見る",
};

export default copy;
