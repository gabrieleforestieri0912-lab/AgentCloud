import type { ClientPageContent, DocumentedClientSlug } from "../../appClients";

const cli: ClientPageContent = {
  metaTitle: "AgentCloud CLI：近日公開",
  metaDescription:
    "AgentCloud CLI がまもなく登場。スクリプト、cron、CI/CD パイプラインでエージェントを使い、ブラウザでログインし、セッションを再開できます。仕組みをご紹介します。",
  badge: "ターミナル",
  titleA: "AI エージェントを、",
  titleB: "ターミナルで",
  subtitle:
    "すべてのエージェントを 1 つのバイナリで。全画面の TUI でチャットし、スクリプトからタスクを実行し、昨日のセッションを再開できます。",
  available: false,
  statusLabel: "近日公開",
  statusNote:
    "npm ではまだ公開していませんが、準備を進めています。現時点でダウンロードできるものはありませんが、仕組みをご紹介します。",
  backLabel: "アプリと拡張機能",
  installTitle: "インストール方法（予定）",
  installNote:
    "npm でもスクリプトでも、同じ agentcloud コマンドがインストールされます。ブラウザでのログインとセッションの再開に対応します。",
  installSteps: [
    { label: "npm またはスクリプトでインストール" },
    { label: "ブラウザからログイン。パスワードの入力は不要" },
    { label: "チャットを開いてエージェントを選択" },
  ],
  featuresTitle: "できること",
  features: [
    {
      title: "ストリーミングで回答",
      text: "会話がリアルタイムで届きます。Markdown 表示に対応し、エージェントが変更したファイルはすべて差分で確認できます。",
    },
    {
      title: "全画面の TUI",
      text: "サイドバー、セッション履歴、コマンドメニューを備えたチャット。エディターのように快適です。",
    },
    {
      title: "再開できるセッション",
      text: "--resume <id> フラグで、会話を中断したところからそのまま再開できます。",
    },
    {
      title: "CI を想定した設計",
      text: "対話型ターミナル以外では色表示が自動でオフになり、act_ API トークンによりブラウザなしで認証できます。",
    },
  ],
  ctaTitle: "公開されたら知りたいですか？",
  ctaText:
    "それまでは、ウェブサイトで同じエージェントをお使いいただけます。同じアカウント、同じ連携です。",
  ctaLabel: "お問い合わせ",
};

const extension: ClientPageContent = {
  metaTitle: "AgentCloud ブラウザ拡張機能：近日公開",
  metaDescription:
    "AgentCloud のブラウザ拡張機能が Chrome ウェブストアにまもなく登場。開いているタブ上で、同じエージェントが使えるサイドパネルです。",
  badge: "ブラウザ",
  titleA: "すべてのタブに、",
  titleB: "頼れる相棒を",
  subtitle:
    "今見ているページを理解し、いつものエージェントが使えるサイドパネル。目の前の内容をもとに、要約し、データを抽出し、質問に答えます。",
  available: false,
  statusLabel: "近日公開",
  statusNote:
    "まだ公開していませんが、Chrome ウェブストアでの公開を準備しています。手動でパッケージを読み込む必要はありません。仕組みをご紹介します。",
  backLabel: "アプリと拡張機能",
  installTitle: "インストール方法（予定）",
  installNote:
    "公式ストアからのみ提供し、自動で更新されます。デベロッパーモードでパッケージを読み込む必要はありません。",
  installSteps: [
    { label: "Chrome ウェブストアからインストール" },
    { label: "作業中のタブでサイドパネルを開く" },
    { label: "ウェブサイトと同じアカウントでログイン" },
  ],
  featuresTitle: "できること",
  features: [
    {
      title: "開いているタブを読み取る",
      text: "目の前のテキスト、表、フォームをそのまま使えます。コピー＆ペーストは不要です。",
    },
    {
      title: "サイドパネル",
      text: "ページの横に表示されるので、読んでいる内容から目を離さずに使えます。",
    },
    {
      title: "ウェブサイトと同じセッション",
      text: "ログイン中のアカウントをそのまま使います。トークンの貼り付けは不要です。",
    },
    {
      title: "Chromium 系ブラウザ",
      text: "Chrome、Edge、Brave、Opera に対応。エージェントと連携はプラットフォームと同じです。",
    },
  ],
  ctaTitle: "公開されたら知りたいですか？",
  ctaText:
    "それまでは、ウェブサイトや CLI で同じエージェントをお使いいただけます。同じアカウント、同じ連携です。",
  ctaLabel: "お問い合わせ",
};

const desktop: ClientPageContent = {
  metaTitle: "AgentCloud デスクトップアプリ：ダウンロードする理由",
  metaDescription:
    "AgentCloud デスクトップアプリなら、エージェントがあなたのパソコンでも働きます。フォルダとターミナル、専用ブラウザ、ローカルの MCP サーバー、暗号化されたキーに対応。macOS、Windows、Linux で近日公開。",
  badge: "デスクトップ",
  titleA: "あなたの AI チームを、",
  titleB: "パソコンの中に",
  subtitle:
    "ウェブサイトでは、エージェントはアップロードされたファイルを使ってクラウドで働きます。デスクトップアプリなら、あなたのパソコンでも働きます。許可を求めながら、フォルダを開き、ターミナルを使い、代わりにウェブを閲覧します。",
  available: false,
  statusLabel: "近日公開",
  statusNote:
    "公開され次第、ここからダウンロードできます。それまでも、ほかの機能はすべて同じアカウントでウェブサイトからお使いいただけます。",
  backLabel: "アプリと拡張機能",
  release: {
    statusLabel: "利用可能",
    statusNote: "バージョン {version}。",
    signedNote: "macOS 版と Windows 版は署名済みなので、安全なアプリとしてシステムに認識されます。",
    downloadTitle: "アプリをダウンロード",
    downloadNote: "お使いのシステムに合ったファイルを選んでインストールし、AgentCloud アカウントでログインしてください。",
    labels: {
      "mac-arm64": "macOS（Apple シリコン、M1 以降）",
      "mac-x64": "macOS（Intel）",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 / 11",
      "linux-AppImage": "Linux（.AppImage）",
      "linux-deb": "Linux（.deb、Ubuntu と Debian）",
    },
    unsignedWinTitle: "「Windows によって PC が保護されました」と表示された場合",
    unsignedWinText:
      "アプリにはまだ証明書による署名がないため、初回のみ Windows の警告が表示されます。「詳細情報」（More info）をクリックし、「実行」（Run anyway）を選んでください。表示されるのは一度だけです。",
    allFiles: "GitHub ですべてのバージョンを見る",
    ctaLabel: "アカウントを作成",
  },
  comparison: {
    title: "ウェブサイトとデスクトップアプリの違い",
    subtitle: "アカウントも、エージェントも、履歴も同じ。違うのは、エージェントが働ける場所です。",
    webLabel: "ウェブサイト",
    clientLabel: "デスクトップアプリ",
    rows: [
      {
        topic: "ファイルとパソコン",
        web: "ファイルは自分でチャットにアップロードします。プランに加入すると、コマンドはクラウド上の Linux マシンで実行されます。",
        client: "パソコンのフォルダを接続すると、エージェントがファイルを読み、検索し、編集します。変更はすべてあなたの OK を待ちます。ターミナルはお使いの PC のものです。",
      },
      {
        topic: "エージェントの働き方",
        web: "チャット、ファイルやウェブサイトの生成、プロジェクト、スケジュールされた自動化。",
        client: "パソコン上でも、3 段階の自律性で働きます。毎回確認する、ファイルの編集は任せる、すべて自動で行う、から選べます。git フォルダでは別のコピーで作業し、適用するか破棄するかはあなたが決めます。",
      },
      {
        topic: "接続できるツール",
        web: "Gmail、Shopify、Notion などのオンラインコネクターに加え、スキルとプラグイン。",
        client: "さらに、PC 上で動く MCP サーバーと、あなたの API キーも使えます。キーはシステムのキーチェーンで暗号化され、AI に見せることはありません。",
      },
      {
        topic: "ウェブの閲覧",
        web: "エージェントがサーバーからページを検索して読みますが、代わりにサイトを開いて操作することはありません。",
        client: "あなたのブラウザとは別の、内蔵ブラウザを使います。エージェントがサイトを開いてページに入力し、初めてのサイト、銀行、重要な操作では許可を求めます。",
      },
      {
        topic: "ウェブサイトが向いている場合",
        web: "インストール不要で、どのパソコンからでも使え、チャットのリンクも共有できます。スケジュールされた自動化は、PC の電源を切っていてもクラウドで動きます。",
        client: "エージェント専用のウィンドウで、ログイン状態も維持されます。パソコン上の作業は、アプリを閉じると止まります。",
      },
    ],
    note: "どちらかを選ぶ必要はありません。ウェブサイトとアプリは、同じアカウントで一緒に使えます。",
  },
  installTitle: "インストール方法（予定）",
  installNote: "このページから公式版をダウンロードできるようになります。",
  installSteps: [
    { label: "お使いのシステム用のパッケージをダウンロード", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "同じアカウントでログインすれば、いつものエージェントがそこに" },
  ],
  featuresTitle: "アプリでできること",
  features: [
    {
      title: "パソコンのフォルダ",
      text: "アップロードしなくても、エージェントがあなたのファイルで作業します。.env や秘密鍵などの機密ファイルには触れません。",
    },
    {
      title: "PC のターミナル",
      text: "最大 8 つの本物のターミナルを、あなたとエージェントが一緒に使えます。",
    },
    {
      title: "わかりやすい権限",
      text: "重要な操作を毎回承認することも、エージェントに任せることと決してさせないことを自分で決めることもできます。",
    },
    {
      title: "同じプラットフォーム",
      text: "エージェントも、連携も、履歴も、ウェブサイトと同じです。",
    },
  ],
  ctaTitle: "いち早く使ってみませんか？",
  ctaText:
    "それまでは、ウェブサイトで同じエージェントと、同じアカウントで仕事を進められます。",
  ctaLabel: "お問い合わせ",
};

const clients: Record<DocumentedClientSlug, ClientPageContent> = { cli, extension, desktop };

export default clients;
