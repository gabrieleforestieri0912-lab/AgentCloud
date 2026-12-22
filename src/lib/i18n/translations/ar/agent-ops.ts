import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "إجراء واحد بانتظار الموافقة",
    pendingMany: "إجراءات بانتظار الموافقة: {n}",
    review: "مراجعة",
    hide: "إغلاق",
    approve: "موافقة",
    reject: "رفض",
    approved: "تمت الموافقة",
    rejected: "تم الرفض",
    openAll: "فتح كل الموافقات",
    error: "لم يُحفظ القرار. حاول مرة أخرى.",
    thisChat: "في هذه المحادثة",
    previewLabel: "اقرأ النص الذي سيُرسل",
    proposes: "يريد {agent} تنفيذ: {action}",
    listLabel: "الإجراءات التي تنتظر الموافقة",
  },
  status: {
    runNow: "تشغيل الآن",
    running: "جارٍ البدء…",
    started: "بدأ التشغيل: تابعه في Mission Control",
    lastRun: "آخر تشغيل",
    never: "لم يُشغَّل بعد",
    nextRun: "التالي",
    noSchedule: "لا توجد أتمتة لهذا الوكيل",
    createSchedule: "إنشاء أتمتة",
    chooseSchedule: "أي أتمتة تريد تشغيلها؟",
    viewRun: "عرض التفاصيل",
    statusSucceeded: "نجح",
    statusFailed: "فشل",
    statusRunning: "قيد التشغيل",
    statusWaiting: "بانتظار الموافقة",
    statusQueued: "في قائمة الانتظار",
    statusCancelled: "أُلغي",
    errorRateLimited: "مرات التشغيل اليدوي كثيرة خلال الساعة الأخيرة. حاول مرة أخرى لاحقاً.",
    errorBusy: "هذه الأتمتة قيد التشغيل بالفعل.",
    errorGeneric: "لم يبدأ التشغيل. حاول مرة أخرى.",
  },
  schedulesEmpty: {
    title: "تحتاج إلى وكيل نشط",
    body: "الأتمتة أعمال ينجزها الوكيل من تلقاء نفسه في الأوقات التي تختارها. فعّل وكيلاً من السوق ثم عد إلى هنا لجدولته.",
    cta: "اختر وكيلاً",
  },
};

export default copy;
