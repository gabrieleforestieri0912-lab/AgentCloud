import type { ConnectionsCopy } from "../../connections";

const copy: ConnectionsCopy = {
  metaTitle: "Подключения",
  title: "Подключения",
  subtitle:
    "Все приложения, которыми могут пользоваться ваши агенты, в одном месте. Токены хранятся на сервере и никогда не попадают в браузер.",
  appsTitle: "Приложения и сервисы",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack и другие встроенные интеграции.",
  mcpTitle: "MCP-серверы",
  mcpSubtitle: "Подключайте внешние приложения через MCP-серверы и выбирайте, какие инструменты доступны вашим агентам.",
  jumpApps: "Приложения и сервисы",
  jumpMcp: "MCP-серверы",
  progressNone: "Начните с первого: выберите приложение ниже и нажмите «Подключить». Это займёт 2 минуты, без кода.",
  progressSome: "Подключено: {connected} из {total}",
  progressAll: "Всё подключено: попробуйте своих агентов в чате.",
  statusConnected: "Подключение выполнено.",
  statusDisconnected: "Приложение отключено.",
  statusPending: "Одобрение получено: учётные данные скоро придут. Обновите страницу через минуту.",
  statusError: "Не удалось подключиться.",
};

export default copy;
