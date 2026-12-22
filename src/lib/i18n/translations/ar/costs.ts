import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "التكاليف والاستخدام",
  subtitle: "ما يستهلكه وكلاؤك هذا الشهر وما تبقى من خطتك.",
  planTitle: "ميزانية الخطة",
  noPlan: "لا توجد خطة نشطة: أنت تستخدم الحصة المجانية.",
  tokensOf: "{used} من {limit} توكن",
  renews: "تتجدد في {date}",
  manage: "إدارة الاشتراك",
  byAgentTitle: "الاستخدام حسب الوكيل",
  byAgentHint: "الشهر الحالي. يُحتسب الرصيد على عمليات التشغيل التلقائية (1 رصيد = 1,000 توكن).",
  agent: "الوكيل",
  runs: "مرات التشغيل",
  tokens: "التوكن",
  credits: "الرصيد",
  generalAssistant: "المساعد العام",
  recentTitle: "أحدث عمليات التشغيل",
  date: "التاريخ",
  trigger: "المصدر",
  triggers: { chat: "الدردشة", manual: "دردشة أو يدوي", schedule: "أتمتة", delegation: "تفويض" },
  status: "الحالة",
  none: "لا توجد عمليات تشغيل هذا الشهر.",
  limitsHint: "لتحديد سقف لإنفاق وكيل، عيّن ميزانيته لكل عملية تشغيل من إعدادات الوكيل.",
  open: "فتح",
};

export default copy;
