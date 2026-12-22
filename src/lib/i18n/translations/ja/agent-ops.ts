import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 件の操作が承認待ち",
    pendingMany: "{n} 件の操作が承認待ち",
    review: "確認する",
    hide: "閉じる",
    approve: "承認",
    reject: "却下",
    approved: "承認済み",
    rejected: "却下済み",
    openAll: "すべての承認を開く",
    error: "決定を保存できませんでした。再試行してください。",
    thisChat: "このチャット内",
    previewLabel: "送信される文面を読む",
    proposes: "{agent} が実行したい操作：{action}",
    listLabel: "承認待ちの操作",
  },
  status: {
    runNow: "今すぐ実行",
    running: "開始中…",
    started: "開始しました。Mission Control で進行状況を確認できます",
    lastRun: "前回の実行",
    never: "未実行",
    nextRun: "次回",
    noSchedule: "このエージェントの自動化はありません",
    createSchedule: "自動化を作成",
    chooseSchedule: "どの自動化を実行しますか？",
    viewRun: "詳細を見る",
    statusSucceeded: "成功",
    statusFailed: "失敗",
    statusRunning: "実行中",
    statusWaiting: "承認待ち",
    statusQueued: "待機中",
    statusCancelled: "キャンセル済み",
    errorRateLimited: "この 1 時間の手動実行が多すぎます。しばらくしてから再試行してください。",
    errorBusy: "この自動化はすでに実行中です。",
    errorGeneric: "開始できませんでした。再試行してください。",
  },
  schedulesEmpty: {
    title: "有効なエージェントが必要です",
    body: "自動化とは、選んだ時刻にエージェントが自動で行う作業です。マーケットプレイスでエージェントを有効にしてから、ここに戻ってスケジュールを設定してください。",
    cta: "エージェントを選択",
  },
};

export default copy;
