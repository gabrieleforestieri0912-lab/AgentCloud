import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "创建新内容",
  items: [
    {
      kind: "document",
      label: "文档",
      prompt: "我想创建一份文档。请先问我主题、受众和语气，然后将它制作成完整的作品。",
    },
    {
      kind: "presentation",
      label: "演示文稿",
      prompt: "我想创建一份演示文稿。请先问我主题、受众和幻灯片数量，然后制作整套幻灯片。",
    },
    {
      kind: "design",
      label: "设计",
      prompt: "我想创建一个设计。请先问我用途（标志、落地页、界面原型），然后将它制作成作品。",
    },
  ],
};

export default copy;
