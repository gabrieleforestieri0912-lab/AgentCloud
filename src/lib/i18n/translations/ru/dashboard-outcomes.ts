import type { DashboardOutcomesCopy } from "../../dashboard-outcomes";

const copy: DashboardOutcomesCopy = {
  sectionLabel: "Результаты",
  savedLead: "В этом месяце агенты сэкономили вам примерно",
  savedTail: "работы.",
  hoursUnit: "ч",
  minutesUnit: "мин",
  savedNone: "В этом месяце агенты ещё не работали на вас. Начните с запроса в чате или с автоматизации.",
  actionsLine: "Выполнено действий: {actions} · запросов: {runs}",
  estimateNote: "Оценка в минутах: {perRun} за выполненный запрос и {perAction} за каждое действие.",
  cartsLine: "Возвращено корзин в этом месяце: {recovered} · отправлено писем: {sent}",
  cartsLineOne: "Возвращена 1 корзина в этом месяце · отправлено писем: {sent}",
  nextTitle: "Ближайшие запуски",
  nextEmpty: "Нет запланированных автоматизаций.",
  nextEmptyCta: "Создать автоматизацию",
  allSchedules: "Все автоматизации",
  fixTitle: "Требует внимания",
  fixNone: "Всё в порядке: автоматизации работают, подключения отвечают.",
  fixApprovalsOne: "1 действие ждёт вашего одобрения",
  fixApprovalsMany: "Действия, которые ждут вашего одобрения: {n}",
  fixApprovalsCta: "Просмотреть",
  fixScheduleLine: "«{name}»: неудачных запусков подряд — {n}",
  fixScheduleCta: "Проверить",
  fixIntegrationLine: "Подключение {provider} не отвечает",
  fixIntegrationCta: "Подключить заново",
  fixRunLineOne: "{agent}: один запуск завершился ошибкой",
  fixRunLineMany: "{agent}: запусков с ошибкой — {n}",
  fixRunCta: "Посмотреть ошибку",
};

export default copy;
