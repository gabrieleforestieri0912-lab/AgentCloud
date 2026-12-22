import type { ArtifactCreate } from "../../artifact-create";

const copy: ArtifactCreate = {
  heading: "أنشئ شيئاً جديداً",
  items: [
    {
      kind: "document",
      label: "المستندات",
      prompt:
        "أريد إنشاء مستند. اسألني عن الموضوع والجمهور والأسلوب، ثم أعدّه كعنصر متكامل.",
    },
    {
      kind: "presentation",
      label: "العروض التقديمية",
      prompt:
        "أريد إنشاء عرض تقديمي. اسألني عن الموضوع والجمهور وعدد الشرائح، ثم أعدّ العرض.",
    },
    {
      kind: "design",
      label: "التصميم",
      prompt:
        "أريد إنشاء تصميم. اسألني عن الغرض منه (شعار، صفحة هبوط، نموذج واجهة مستخدم)، ثم أعدّه كعنصر.",
    },
  ],
};

export default copy;
