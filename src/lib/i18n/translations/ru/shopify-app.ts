import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "Подключите магазин Shopify",
  metaDescription:
    "Панель AgentCloud в админке Shopify: подтвердите магазин с помощью токена сеанса и включите виджет в теме.",
  badge: "Приложение Shopify",
  title: "AgentCloud для вашего магазина Shopify",
  subtitle:
    "Мы проверяем магазин по токену сеанса, подписанному Shopify: приложение действует от вашего имени, и вам не нужно передавать пароли или токены.",
  checking: "Проверяем магазин…",
  verifiedTitle: "Магазин подтверждён",
  verifiedText:
    "Подлинность магазина подтверждена токеном, который Shopify выдал для этого сеанса.",
  shopLabel: "Магазин",
  userLabel: "Пользователь Shopify",
  scopeLabel: "Предоставленные разрешения",
  errorTitle: "Проверка не удалась",
  errorText:
    "Не удалось проверить магазин. Обновите страницу в админке Shopify; если ошибка останется, убедитесь, что приложение установлено.",
  notEmbeddedTitle: "Эта страница открывается внутри Shopify",
  notEmbeddedText:
    "Откройте её в админке Shopify («Темы» (Themes) → «Настроить» (Customize) → «Встраиваемые приложения» (App embeds) → AgentCloud), чтобы увидеть статус магазина.",
  openSite: "Перейти на сайт",
  stepsTitle: "Включите виджет в теме",
  steps: [
    "Откройте «Интернет-магазин» → «Темы» → «Настроить» (Online Store → Themes → Customize)",
    "В разделе «Встраиваемые приложения» (App embeds) выберите AgentCloud и включите блок",
    "Сохраните тему: виджет появится в магазине",
  ],
  ctaConnect: "Подключить аккаунт AgentCloud",
  ctaDashboard: "Перейти на панель",
  securityNote:
    "Запросы приложения передаются с токеном сеанса Shopify (HS256) и проверяются на сервере.",
};

export default copy;
