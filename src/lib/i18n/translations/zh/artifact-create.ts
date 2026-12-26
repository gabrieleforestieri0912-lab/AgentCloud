import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "创建新内容",
  other: "其他",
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
      kind: "spreadsheet",
      label: "电子表格",
      prompt:
        "我想创建一个电子表格。请先问我需要哪些数据、列和合计，然后制作成 CSV 作品。",
    },
    {
      kind: "design",
      label: "设计",
      prompt: "我想创建一个设计。请先问我用途（标志、落地页、界面原型），然后将它制作成作品。",
    },
    {
      kind: "data",
      label: "数据",
      prompt:
        "我想分析一些数据。请让我粘贴或上传数据，并问我想解答什么问题，然后制作带图表的看板。",
    },
    {
      kind: "whiteboard",
      label: "白板",
      prompt:
        "我想使用白板。请先问我要处理什么（创意、思维导图、流程），然后制作成可编辑的白板。",
    },
    {
      kind: "notion",
      label: "Notion",
      prompt:
        "我想在我的 Notion 中创建一个页面。请先问我主题和存放位置，然后创建它。",
    },
  ],
};

export default copy;
