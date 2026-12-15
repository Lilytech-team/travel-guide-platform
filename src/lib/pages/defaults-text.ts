import type { PostContentBlock } from "@/lib/posts/types";
import type { PageSlug } from "./types";

type PageText = { title: string; content: PostContentBlock[] };

const text = (...paragraphs: string[]): PostContentBlock => ({ type: "text", html: paragraphs.join("") });

export const PAGE_TEXT_EN: Record<PageSlug, PageText> = {
  about: {
    title: "About us",
    content: [
      text(
        "<p><strong>{brand}</strong> is a team of local tour guides living and working in Siberia, Russia. We offer guiding in English and Russian and share first-hand travel advice on Lake Baikal, Irkutsk, Olkhon Island, Altai, Novosibirsk, Krasnoyarsk and the Trans-Siberian Railway, and we travel alongside our guests on their trips.</p>",
        "<h2>What we do</h2>",
        "<ul><li>Private guided tours in English or Russian, paced around each group's interests.</li><li>Itinerary planning: when to go, where to stay, how to get around and what to wear for the Siberian weather.</li><li>Russian translation support with hotels, restaurants, drivers and shopping.</li><li>Travel guides and practical tips about Siberia.</li></ul>",
        "<h2>Our commitment</h2>",
        "<p>Our information comes from real experience and is updated regularly. Visa rules, fares, train schedules and weather can still change, and the itinerary and cost of every trip are always discussed and confirmed with you separately by your guide.</p>",
        '<p>Want to book a guide or plan a trip? Send us a request through our <a href="{contact}">Contact</a> page.</p>',
      ),
    ],
  },
  privacy: {
    title: "Privacy policy",
    content: [
      text(
        "<p>This policy explains how {brand} collects, uses and protects your information when you use the website and contact us about our guide services.</p>",
        "<h2>Information we collect</h2>",
        "<ul><li>Information you give us: your name, email, phone number and trip details (dates, group size, destinations) when you send the contact form, chat with the assistant, comment, sign in or subscribe to the newsletter.</li><li>Technical information: device, browser and pages viewed, used to measure and improve the website.</li></ul>",
        "<h2>How we use it</h2>",
        "<ul><li>To answer your questions, help plan your itinerary and get back to you to arrange a guide.</li><li>To send our travel newsletter when you agree to receive emails.</li><li>To detect and prevent abuse.</li></ul>",
        "<h2>Sharing</h2>",
        "<p>{brand} does not sell your personal information. We only share what is needed with trip service providers (such as accommodation or transfers) with your consent, or when required by law.</p>",
        "<h2>Your rights</h2>",
        '<p>You can ask to see, correct or delete your information, or unsubscribe from emails, through our <a href="{contact}">Contact</a> page.</p>',
      ),
    ],
  },
  terms: {
    title: "Terms of use",
    content: [
      text(
        "<p>By using {brand}, you agree to the terms below.</p>",
        "<h2>Information on the website</h2>",
        "<p>Articles and guides on {brand} are for reference only. Visa and entry rules, fares, train schedules, opening hours and Siberian weather can change; please check official sources before you travel.</p>",
        "<h2>Booking a guide</h2>",
        "<ul><li>A request sent through the contact form or the chat assistant is not a confirmed booking.</li><li>The itinerary, cost and change or cancellation terms of each trip are agreed and confirmed with you separately by your guide.</li><li>Plans may need to change because of weather, ice conditions on the lake, transport or safety.</li></ul>",
        "<h2>Comments</h2>",
        "<ul><li>What you post must be honest and must not be abusive, promotional or unlawful.</li><li>{brand} may hide or remove content that breaks these rules without notice.</li></ul>",
        "<h2>Intellectual property</h2>",
        "<p>Articles and images on the website belong to {brand} or their authors. Please credit the source when quoting.</p>",
        "<h2>Changes</h2>",
        '<p>These terms may be updated; the date of the last update is shown at the top of the page. If you have questions, please use our <a href="{contact}">Contact</a> page.</p>',
      ),
    ],
  },
};

export const PAGE_TEXT_RU: Record<PageSlug, PageText> = {
  about: {
    title: "О нас",
    content: [
      text(
        "<p><strong>{brand}</strong> — команда местных гидов, которые живут и работают в Сибири, Россия. Мы проводим туры на английском и русском языках, делимся личным опытом о Байкале, Иркутске, острове Ольхон, Алтае, Новосибирске, Красноярске и Транссибирской магистрали и сопровождаем гостей в поездках.</p>",
        "<h2>Чем мы занимаемся</h2>",
        "<ul><li>Индивидуальные туры с гидом на английском или русском языке в удобном для каждой группы темпе.</li><li>Помощь в планировании маршрута: когда ехать, где остановиться, как добираться и что надеть с учётом сибирской погоды.</li><li>Помощь с русским языком в отелях, ресторанах, при общении с водителями и в магазинах.</li><li>Путеводители и практические советы о Сибири.</li></ul>",
        "<h2>Наши обязательства</h2>",
        "<p>Наша информация основана на реальном опыте и регулярно обновляется. Тем не менее визовые правила, цены на билеты, расписание поездов и погода могут меняться, а маршрут и стоимость каждой поездки гид всегда обсуждает и подтверждает с вами отдельно.</p>",
        '<p>Хотите заказать гида или спланировать поездку? Отправьте заявку на странице <a href="{contact}">«Контакты»</a>.</p>',
      ),
    ],
  },
  privacy: {
    title: "Политика конфиденциальности",
    content: [
      text(
        "<p>В этой политике объясняется, как {brand} собирает, использует и защищает вашу информацию, когда вы пользуетесь сайтом и обращаетесь к нам за услугами гида.</p>",
        "<h2>Какую информацию мы собираем</h2>",
        "<ul><li>Информация, которую вы предоставляете сами: имя, email, номер телефона и данные о поездке (даты, число участников, направления) при отправке формы обратной связи, общении с ассистентом, комментариях, входе на сайт или подписке на рассылку.</li><li>Технические данные: устройство, браузер и просмотренные страницы — они нужны, чтобы измерять и улучшать работу сайта.</li></ul>",
        "<h2>Как мы её используем</h2>",
        "<ul><li>Чтобы отвечать на ваши вопросы, помогать с планированием маршрута и связываться с вами для подбора гида.</li><li>Чтобы отправлять рассылку с материалами о путешествиях, если вы согласились получать письма.</li><li>Чтобы выявлять и предотвращать злоупотребления.</li></ul>",
        "<h2>Передача данных</h2>",
        "<p>{brand} не продаёт ваши персональные данные. Мы передаём только необходимую информацию поставщикам услуг в поездке (например, отелям или службам трансфера) с вашего согласия либо по требованию закона.</p>",
        "<h2>Ваши права</h2>",
        '<p>Вы можете запросить доступ к своим данным, их исправление или удаление, а также отписаться от рассылки через страницу <a href="{contact}">«Контакты»</a>.</p>',
      ),
    ],
  },
  terms: {
    title: "Условия использования",
    content: [
      text(
        "<p>Пользуясь сайтом {brand}, вы соглашаетесь с приведёнными ниже условиями.</p>",
        "<h2>Информация на сайте</h2>",
        "<p>Статьи и путеводители на {brand} носят справочный характер. Визовые правила и правила въезда, цены на билеты, расписание поездов, часы работы и погода в Сибири могут меняться; перед поездкой проверяйте информацию в официальных источниках.</p>",
        "<h2>Заказ гида</h2>",
        "<ul><li>Заявка, отправленная через форму обратной связи или чат-ассистента, не является подтверждённым заказом.</li><li>Маршрут, стоимость, а также условия изменения и отмены каждой поездки гид согласовывает и подтверждает с вами отдельно.</li><li>Планы могут измениться из-за погоды, состояния льда на озере, транспорта или по соображениям безопасности.</li></ul>",
        "<h2>Комментарии</h2>",
        "<ul><li>Публикуемое вами должно быть честным и не содержать оскорблений, рекламы или нарушений закона.</li><li>{brand} вправе скрыть или удалить материалы, нарушающие эти правила, без предупреждения.</li></ul>",
        "<h2>Интеллектуальная собственность</h2>",
        "<p>Статьи и изображения на сайте принадлежат {brand} или их авторам. При цитировании указывайте источник.</p>",
        "<h2>Изменения условий</h2>",
        '<p>Условия могут обновляться; дата последнего обновления указана в начале страницы. Если у вас есть вопросы, напишите нам на странице <a href="{contact}">«Контакты»</a>.</p>',
      ),
    ],
  },
};
