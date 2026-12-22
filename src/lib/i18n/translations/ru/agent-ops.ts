import type { AgentOpsCopy } from "../../agent-ops";

const copy: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 действие ждёт одобрения",
    pendingMany: "Ждут одобрения: {n}",
    review: "Проверить",
    hide: "Закрыть",
    approve: "Одобрить",
    reject: "Отклонить",
    approved: "Одобрено",
    rejected: "Отклонено",
    openAll: "Открыть все одобрения",
    error: "Решение не сохранено. Повторите попытку.",
    thisChat: "В этом чате",
    previewLabel: "Прочитать текст, который будет отправлен",
    proposes: "{agent} хочет выполнить: {action}",
    listLabel: "Действия, ожидающие одобрения",
  },
  status: {
    runNow: "Запустить сейчас",
    running: "Запускаем…",
    started: "Запущено: следите за ходом в Mission Control",
    lastRun: "Последний запуск",
    never: "ещё не запускался",
    nextRun: "Следующий",
    noSchedule: "У этого агента нет автоматизаций",
    createSchedule: "Создать автоматизацию",
    chooseSchedule: "Какую автоматизацию запустить?",
    viewRun: "Подробности",
    statusSucceeded: "успешно",
    statusFailed: "ошибка",
    statusRunning: "выполняется",
    statusWaiting: "ждёт одобрения",
    statusQueued: "в очереди",
    statusCancelled: "отменён",
    errorRateLimited: "Слишком много ручных запусков за последний час. Повторите попытку позже.",
    errorBusy: "Эта автоматизация уже выполняется.",
    errorGeneric: "Не удалось запустить. Повторите попытку.",
  },
  schedulesEmpty: {
    title: "Нужен активный агент",
    body: "Автоматизации — это работа, которую агент выполняет сам в выбранное вами время. Активируйте агента в маркетплейсе и вернитесь сюда, чтобы настроить расписание.",
    cta: "Выбрать агента",
  },
};

export default copy;
