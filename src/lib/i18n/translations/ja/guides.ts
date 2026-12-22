import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "「このアプリは Google で確認されていません」と表示されたら、「詳細」→「AgentCloud に移動」（Advanced → Go to AgentCloud）をクリックすると安全に続行できます。";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "ストアを接続すると、エージェントが商品を閲覧し、カートを作成し、注文を確認します。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "ストアのアドレスを用意してください（例：your-store.myshopify.com）。ストアの管理者である必要があります。" },
      { title: "接続", desc: "「接続」をクリック → ドメインを入力 → Shopify で許可（1 クリック）。" },
      { title: "試す", desc: "ここに戻ると「接続済み」と表示されます。エージェントに頼んでみましょう：商品を探して、またはカートを作成して。" },
    ],
    needHelp: "エラーが表示された場合は、ドメインと、AgentCloud アプリが承認されているかを確認してください。",
  },
  github: {
    provider: "github",
    whatItDoes: "GitHub を接続すると、エージェントがリポジトリ、PR、Issue を閲覧します。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "GitHub アカウントが必要です。接続する前に github.com にログインしてください。" },
      { title: "接続", desc: "「接続」をクリック → GitHub で AgentCloud を許可 → ここに戻る。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：私のリポジトリを一覧にして、または Issue を作成して。" },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "ClickUp を接続すると、エージェントがタスクを作成し、プロジェクトを整理します。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "ClickUp アカウントが必要です。Free プランでも利用できます。先に clickup.com にログインしてください。" },
      { title: "接続", desc: "「接続」をクリック → 許可するワークスペースを選択 → ここに戻る。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：私のスペースにテスト用のタスクを作成して。" },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Asana を接続すると、エージェントがタスクを作成し、プロジェクトを更新します。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "Asana アカウントが必要です。先に app.asana.com にログインしてください。" },
      { title: "接続", desc: "「接続」をクリック → Asana で AgentCloud を許可 → ここに戻る。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：私のプロジェクトにテスト用のタスクを作成して。" },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "メールを接続すると、エージェントがメールを読み、仕分けし、返信の下書きを作成します。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "お使いの Google アカウントを使用します。パスワードをコピーする必要はありません。" },
      { title: "接続", desc: "「Google を接続」をクリック → Gmail とカレンダーを許可（Google の画面）。" },
      { title: "試す", desc: "接続したメールアドレスが表示されます。頼んでみましょう：今日のメールを仕分けして。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "カレンダーを接続すると、エージェントが予定を登録し、空き状況を確認します。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "Gmail と同じ Google アカウントを使用します。アカウントは 1 つで十分です。" },
      { title: "接続", desc: "「Google を接続」をクリック → カレンダーへのアクセスを許可。" },
      { title: "試す", desc: "接続済みです。試してみましょう：明日の 15 時に予定を追加して。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "CRM を接続すると、エージェントが連絡先を閲覧、作成します。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "HubSpot アカウントが必要です（無料版でも可）。先にログインしてください。" },
      { title: "接続", desc: "「接続」をクリック → HubSpot アカウントを選択 → 許可。" },
      { title: "試す", desc: "接続済みです。Lead Capture に頼んでみましょう：テスト用の連絡先を作成して。" },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Notion のページを接続すると、エージェントがドキュメントを閲覧、作成、更新します。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "Notion を開き、ワークスペースを用意してください。" },
      { title: "接続", desc: "「接続」をクリック → 共有するページを選択 → 許可。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：今日の要約を Notion にメモして。" },
    ],
    needHelp: "ページが表示されない場合は、Notion で AgentCloud のインテグレーションにページを共有してください。",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Google Sheets を接続すると、エージェントがデータを読み書きし、レポートを作成します。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "Google アカウントが必要です。ファイルのアップロードは不要です。" },
      { title: "接続", desc: "「接続」をクリック → Google で Sheets（スプレッドシート）を許可。" },
      { title: "試す", desc: "接続済みです。試してみましょう：売上シートの最後の行を読んで。" },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Slack を接続すると、エージェントがチームに通知を送ります。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "Slack の管理者であるか、アプリを追加する権限が必要です。" },
      { title: "接続", desc: "「接続」をクリック → ワークスペースを選択 → ボットを許可。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：新しいリードのことを Slack でチームに知らせて。" },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Google ドライブを接続すると、エージェントがファイルを探し、内容を読み取ります。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "Google アカウントが必要です。ファイルのアップロードは不要です。" },
      { title: "接続", desc: "「接続」をクリック → Google ドライブを許可。ファイルの読み取りとファイルの作成の 2 項目が表示されます。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：予算のドキュメントを探して要約して。" },
    ],
    needHelp: "ファイルが見つからない場合は、ゴミ箱に入っていないか、エージェントに読み取り権限があるかを確認してください。",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Airtable を接続すると、エージェントがベース、テーブル、レコードを閲覧します。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "Airtable アカウントが必要です。少なくとも 1 つのベースをインテグレーションに共有する必要があります。" },
      { title: "接続", desc: "「接続」をクリック → Airtable で許可 → 共有するベースを選択。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：CRM ベースにはテーブルがいくつある？続けて：Status が Open のレコードを一覧にして。" },
    ],
    needHelp: "ベースが表示されない場合は、インテグレーションへの共有が必要です。ベースを開く → 共有（Share）→ インテグレーションを追加してください。",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Trello を接続すると、エージェントがボードとカードを期限付きで閲覧します。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "Trello アカウントが必要です。事前の準備は不要で、許可するだけです。" },
      { title: "接続", desc: "「接続」をクリック → Trello で認証 → 許可（Allow）。接続の有効期間は 30 日です。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：どんなボードがある？続けて：今週が期限のカードを一覧にして。" },
    ],
    needHelp: "Trello のトークンは 30 日で期限が切れ、自動では更新されません。接続の期限切れをエージェントが知らせたら、もう一度「接続」をクリックしてください。",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "WooCommerce を接続すると、エージェントがストアの商品、注文、顧客を閲覧します。",
    time: "3 分",
    steps: [
      {
        title: "準備",
        desc: "開始する前に 2 点を確認してください。1) 設定 → パーマリンク（Settings → Permalinks）：「基本」（Plain）以外を選択してください。「基本」のままだと認証用のアドレスが存在せず、WooCommerce が 404 を返します。2) ストアの管理者またはショップ運営者として承認してください。それより低い権限では、WooCommerce に「権限がありません」と表示され、何も表示されません。",
      },
      {
        title: "接続",
        desc: "下にストアのドメインだけを貼り付けて（https://your-store.com、/wp-admin は不要）、ボタンを押してください。WooCommerce に移動し、AgentCloud がストアへの接続を求める画面が読み取り専用の権限とともに表示されます。その下にドメイン www.agentcloud.agency が表示されていることを確認し、「承認」（Approve）を押してください。ここでキーを入力する必要はありません。承認後に WooCommerce が認証情報を生成し、AgentCloud に送信します。",
      },
      { title: "試す", desc: "接続済みです。頼んでみましょう：処理中の注文はどれ？続けて：在庫切れの商品を一覧にして。カードが「承認を受け付けました」のままの場合は、再読み込みしてください。認証情報は別のリクエストで届きます。" },
    ],
    needHelp: "認証画面が表示されない場合は、パーマリンク（設定 → パーマリンク（Settings → Permalinks）、「基本」（Plain）以外）と承認者の権限（管理者またはショップ運営者が必要）を確認してください。承認が完了してもカードが保留中のままの場合は、認証情報がまだ届いていません。ページを再読み込みしてください。",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Mailchimp を接続すると、エージェントがオーディエンス、統計、キャンペーンを閲覧します。",
    time: "2 分",
    steps: [
      {
        title: "準備",
        desc: "Mailchimp で Account → Extras → OAuth2 を開き、インテグレーションを登録します。API Key と Client Secret をコピーしてください。",
      },
      { title: "接続", desc: "「接続」をクリック → Mailchimp で許可。有料プランは不要です。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：オーディエンスには何人いる？続けて：前回のキャンペーンの結果は？" },
    ],
    needHelp: "オーディエンスが表示されない場合、OAuth2 インテグレーションに Read-Write 権限が必要です。連絡先は明示的な同意がある場合のみ対象です。キャンペーンの予約と送信は必ずチャットで承認を求め、コンプライアンスチェックが赤の場合はブロックされます。",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Google Docs を接続すると、エージェントがドキュメントを作成し、コンテンツや表を追加します。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "Google アカウントが必要です。ファイルのアップロードは不要です。" },
      { title: "接続", desc: "「接続」をクリック → Docs を許可（アプリが作成したファイルと、あなたが開いたファイルのみ）。ドライブ全体にはアクセスしません。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：今日のレポートのドキュメントを作成して。チャットから「Google Docs に保存」でファイルを保存することもできます。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Google Forms を接続すると、エージェントがリード獲得フォームを作成し、質問を追加し、回答を読み取ります。",
    time: "1 分",
    steps: [
      { title: "準備", desc: "Google アカウントが必要です。フォームのタイトルと質問を考えておきましょう。" },
      { title: "接続", desc: "「接続」をクリック → Forms と回答を許可（回答は読み取り専用）。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：名前、メール、メッセージの欄がある問い合わせフォームを作成して。すべてのフォームにプライバシーに関する通知が含まれます。" },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Google Analytics を接続すると、エージェントがトラフィック、上位のページ、コンバージョンを確認します（読み取り専用）。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "GA4 プロパティへのアクセス権がある Google アカウントが必要です。analytics.google.com を開いて確認してください。" },
      { title: "接続", desc: "「接続」をクリック → Analytics データの読み取りを許可（読み取り専用、変更はしません）。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：どのプロパティが見える？続けて：過去 28 日間のトラフィックはどうだった？" },
    ],
    needHelp: "プロパティが表示されない場合は、接続した Google アカウントに GA4 のプロパティへのアクセス権が必要です（管理 → アクセス管理（Admin → Access management））。表示されるのは集計データのみです。",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Outlook を接続すると、エージェントがメールを読み、返信の下書きを作成し、Microsoft カレンダーを管理します。",
    time: "2 分",
    steps: [
      { title: "準備", desc: "Microsoft アカウントが必要です（無料の outlook.com アカウントでも可）。接続する前に outlook.com にログインしてください。" },
      { title: "接続", desc: "「接続」をクリック → Microsoft でログイン → メールとカレンダーを許可（この 2 つのみ、ファイルは対象外）。ドキュメント用に Microsoft 365 をすでに使っていても接続できます。それぞれ別の同意です。" },
      { title: "試す", desc: "接続済みです。頼んでみましょう：未読メールはある？続けて：明日の 15 時に予定を作成して。メールの送信時は必ずチャットであなたの承認を求めます。" },
    ],
    needHelp: "権限エラーが表示された場合は、このページから Microsoft Outlook を接続してください（ファイル用の Microsoft 365 だけでは不十分です）。Microsoft が管理者の同意を求める場合は、テナントの設定で必要とされています。IT 管理者に依頼してください。",
  },
};

export default copy;
