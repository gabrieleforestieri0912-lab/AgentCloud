import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "新しく作成",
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
      kind: "design",
      label: "デザイン",
      prompt:
        "デザインを作成したいです。用途（ロゴ、ランディングページ、UI モックアップ）を私に質問してから、アーティファクトとして作成してください。",
    },
  ],
};

export default copy;
