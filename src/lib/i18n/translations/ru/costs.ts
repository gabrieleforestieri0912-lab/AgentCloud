import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "Расходы и использование",
  subtitle: "Сколько агенты расходуют в этом месяце и сколько осталось по вашему тарифу.",
  planTitle: "Бюджет тарифа",
  noPlan: "Нет активного тарифа: действует бесплатный лимит.",
  tokensOf: "Токены: {used} из {limit}",
  renews: "Продление {date}",
  manage: "Управлять подпиской",
  byAgentTitle: "Расход по агентам",
  byAgentHint: "Текущий месяц. Кредиты списываются за автоматические запуски (1 кредит = 1 000 токенов).",
  agent: "Агент",
  runs: "Запуски",
  tokens: "Токены",
  credits: "Кредиты",
  generalAssistant: "Личный ассистент",
  recentTitle: "Последние запуски",
  date: "Дата",
  trigger: "Источник",
  triggers: { chat: "Чат", manual: "Чат или вручную", schedule: "Автоматизация", delegation: "Делегирование" },
  status: "Статус",
  none: "В этом месяце запусков не было.",
  limitsHint: "Чтобы ограничить расход агента, задайте бюджет на запуск в его настройках.",
  open: "Открыть",
};

export default copy;
