import type { AssistantSettingsCopy } from "../../assistant-settings";

const copy: AssistantSettingsCopy = {
  tab: "アシスタント",
  intro: "チャットでのアシスタントの動作を設定します。最初に選ばれるエージェント、文体、言語、事前に確認するタイミングを決められます。",
  defaultAgentTitle: "デフォルトのエージェント",
  defaultAgentHint: "新しいチャットは、このエージェントが選択された状態で始まります。",
  defaultAgentNone: "なし：汎用アシスタント",
  toneTitle: "返信のトーン",
  toneHint: "すべてのチャットとエージェントに適用されます。顧客向けの文章には、引き続き Business Brain のブランドボイスが適用されます。",
  tones: {
    auto: { name: "自動", desc: "依頼の内容に応じてアシスタントが選びます。", sample: "昨日の注文の概要です。確認していただきたい点が 2 つあります。" },
    professional: { name: "プロフェッショナル", desc: "明確で整理された文章。絵文字なし。", sample: "以下は昨日の注文の概要です。2 件の注文で確認が必要です。" },
    friendly: { name: "フレンドリー", desc: "同僚のように温かく率直。", sample: "昨日はこんな感じでした！一緒に見ておきたい注文は 2 件だけです。" },
    concise: { name: "簡潔", desc: "前置きなしで結論から。", sample: "昨日：注文 42 件、要確認 2 件（#1081、#1094）。" },
    formal: { name: "フォーマル", desc: "礼儀正しく丁寧。", sample: "昨日のご注文の概要をお送りいたします。2 件のご注文につきまして、ご確認をお願いいたします。" },
  },
  languageTitle: "返信の言語",
  languageHint: "画面の表示言語とは別に設定できます。",
  languageAuto: "自分が書いた言語",
  confirmTitle: "実行前の確認",
  confirmHint: "チャットでは、あなたが操作を依頼します。ここでは、アシスタントがいったん止まって「実行しますか？」と確認するタイミングを選びます。",
  confirms: {
    default: { name: "編集と重要な送信のみ", desc: "既存のドキュメントの変更、キャンペーンの送信、コードの書き込みの前に確認します。" },
    external: { name: "AgentCloud の外部で行うすべての操作の前", desc: "メール、ストアの注文と商品、カレンダー、請求書、SNS の投稿も対象です。ファイルの作成はこれまでどおりすぐに行われます。" },
    always: { name: "すべての操作の前", desc: "ファイルやドキュメントを作成する前にも確認します。" },
  },
  contextTitle: "ビジネスのコンテキスト",
  contextHint: "ブランド、提供内容、顧客の情報です。アシスタントはすべてのチャットでこれを踏まえて回答します。",
  contextEmpty: "まだ入力されていません。2 分で入力でき、回答があなたのビジネスに合った内容になります。",
  contextEdit: "Business Brain を開く",
  contextSet: "{brand} 用に設定済み",
  saved: "保存しました",
  saveError: "保存できませんでした。接続を確認して再試行してください。",
  signInHint: "これらの設定をアカウントに保存するには、ログインしてください。",
};

export default copy;
