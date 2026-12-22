import type { ConnectionsCopy } from "../../connections";

const copy: ConnectionsCopy = {
  metaTitle: "接続",
  title: "接続",
  subtitle:
    "エージェントが使えるすべてのアプリを 1 か所で管理できます。トークンはサーバー上に保管され、ブラウザに渡ることはありません。",
  appsTitle: "アプリとサービス",
  appsSubtitle: "Shopify、Google、Microsoft、Stripe、Notion、Slack など、標準搭載の連携です。",
  mcpTitle: "MCP サーバー",
  mcpSubtitle: "MCP サーバー経由で外部アプリを接続し、エージェントが使えるツールを選びます。",
  jumpApps: "アプリとサービス",
  jumpMcp: "MCP サーバー",
  progressNone: "まずは 1 つ接続しましょう。下からアプリを選んで「接続」をクリックしてください。2 分で完了し、コードは不要です。",
  progressSome: "{total} 件中 {connected} 件を接続済み",
  progressAll: "すべて接続済みです。チャットでエージェントを試してみましょう。",
  statusConnected: "接続に成功しました。",
  statusDisconnected: "アプリの接続を解除しました。",
  statusPending: "承認を受け付けました。まもなく認証情報が届きます。少し待ってから再読み込みしてください。",
  statusError: "接続を完了できませんでした。",
};

export default copy;
