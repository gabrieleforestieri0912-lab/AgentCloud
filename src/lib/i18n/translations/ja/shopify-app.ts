import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "Shopify ストアを接続",
  metaDescription:
    "Shopify 管理画面の中で使える AgentCloud パネル。セッショントークンでストアを確認し、テーマでウィジェットを有効にできます。",
  badge: "Shopify アプリ",
  title: "Shopify ストアのための AgentCloud",
  subtitle:
    "Shopify が署名したセッショントークンでストアを確認します。パスワードやトークンを共有しなくても、アプリがあなたに代わって動作します。",
  checking: "ストアを確認中…",
  verifiedTitle: "ストアを確認しました",
  verifiedText:
    "このセッション用に Shopify が発行したセッショントークンで、ストアを認証しました。",
  shopLabel: "ストア",
  userLabel: "Shopify ユーザー",
  scopeLabel: "許可された権限",
  errorTitle: "確認に失敗しました",
  errorText:
    "ストアを確認できませんでした。Shopify 管理画面からページを再読み込みしてください。解決しない場合は、アプリがインストールされているかご確認ください。",
  notEmbeddedTitle: "このページは Shopify の中で開きます",
  notEmbeddedText:
    "ストアの状態を確認するには、Shopify 管理画面（テーマ → カスタマイズ → アプリを埋め込む（Themes → Customize → App embeds）→ AgentCloud）から開いてください。",
  openSite: "サイトへ移動",
  stepsTitle: "テーマで埋め込みを有効にする",
  steps: [
    "「オンラインストア」→「テーマ」→「カスタマイズ」（Online Store → Themes → Customize）を開く",
    "「アプリを埋め込む」（App embeds）で AgentCloud を選び、ブロックをオンにする",
    "テーマを保存すると、ストアにウィジェットが表示されます",
  ],
  ctaConnect: "AgentCloud アカウントを接続",
  ctaDashboard: "ダッシュボードへ",
  securityNote:
    "アプリのリクエストには Shopify のセッショントークン（HS256）が付与され、サーバー側で検証されます。",
};

export default copy;
