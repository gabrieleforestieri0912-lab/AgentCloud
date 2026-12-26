import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "新しく作成",
  other: "その他",
  items: [
    {
      kind: "document",
      label: "ドキュメント",
      prompt:
        "ドキュメントを作成したいです。テーマ、読み手、トーンを私に質問してから、完成したアーティファクトとして作成してください。",
    },
    {
      kind: "presentation",
      label: "プレゼンテーション",
      prompt:
        "プレゼンテーションを作成したいです。テーマ、対象者、スライドの枚数を私に質問してから、スライドを作成してください。",
    },
    {
      kind: "spreadsheet",
      label: "スプレッドシート",
      prompt:
        "スプレッドシートを作成したいです。必要なデータ、列、合計を私に質問してから、CSV のアーティファクトとして作成してください。",
    },
    {
      kind: "design",
      label: "デザイン",
      prompt:
        "デザインを作成したいです。用途（ロゴ、ランディングページ、UI モックアップ）を私に質問してから、アーティファクトとして作成してください。",
    },
    {
      kind: "data",
      label: "データ",
      prompt:
        "データを分析したいです。データの貼り付けまたはアップロードと、知りたいことを私に質問してから、グラフ付きのダッシュボードを作成してください。",
    },
    {
      kind: "whiteboard",
      label: "ホワイトボード",
      prompt:
        "ホワイトボードを使いたいです。何に取り組むか（アイデア、マインドマップ、プロセス）を私に質問してから、編集できるホワイトボードとして作成してください。",
    },
    {
      kind: "notion",
      label: "Notion",
      prompt:
        "自分の Notion にページを作成したいです。テーマと置き場所を私に質問してから作成してください。",
    },
  ],
};

export default copy;
