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

export const PAGE_TEXT_SR: Record<PageSlug, PageText> = {
  about: {
    title: "O nama",
    content: [
      text(
        "<p><strong>{brand}</strong> je tim lokalnih turističkih vodiča koji žive i rade u Sibiru, u Rusiji. Vodimo ture na engleskom i ruskom, iz prve ruke delimo savete o Bajkalskom jezeru, Irkutsku, ostrvu Oljhon, Altaju, Novosibirsku, Krasnojarsku i Transsibirskoj železnici i putujemo zajedno sa svojim gostima.</p>",
        "<h2>Čime se bavimo</h2>",
        "<ul><li>Privatne ture sa vodičem na engleskom ili ruskom, u ritmu koji odgovara interesovanjima svake grupe.</li><li>Planiranje puta: kada krenuti, gde odsesti, kako se kretati i šta obući za sibirsko vreme.</li><li>Pomoć pri prevođenju sa ruskog u hotelima, restoranima, sa vozačima i u kupovini.</li><li>Vodiči i praktični saveti za putovanje kroz Sibir.</li></ul>",
        "<h2>Naša obaveza prema vama</h2>",
        "<p>Informacije koje objavljujemo zasnovane su na stvarnom iskustvu i redovno se ažuriraju. Vizna pravila, cene karata, red vožnje i vreme ipak mogu da se promene, a plan i cenu svakog putovanja vodič uvek posebno dogovara i potvrđuje sa vama.</p>",
        "<p>Želite da rezervišete vodiča ili isplanirate putovanje? Pošaljite nam upit preko stranice <a href=\"{contact}\">Kontakt</a>.</p>",
      ),
    ],
  },
  privacy: {
    title: "Politika privatnosti",
    content: [
      text(
        "<p>Ova politika objašnjava kako {brand} prikuplja, koristi i štiti vaše podatke kada koristite veb-sajt i kontaktirate nas u vezi sa uslugama vodiča.</p>",
        "<h2>Podaci koje prikupljamo</h2>",
        "<ul><li>Podaci koje nam sami dajete: ime, imejl, broj telefona i detalji putovanja (datumi, broj putnika, destinacije) kada pošaljete kontakt formular, ćaskate sa asistentom, komentarišete, prijavite se na nalog ili na bilten.</li><li>Tehnički podaci: uređaj, pregledač i posećene stranice, koje koristimo za merenje i poboljšanje veb-sajta.</li></ul>",
        "<h2>Kako ih koristimo</h2>",
        "<ul><li>Da odgovorimo na vaša pitanja, pomognemo u planiranju puta i javimo vam se radi dogovora sa vodičem.</li><li>Da vam šaljemo bilten o putovanjima kada pristanete da primate imejlove.</li><li>Da otkrijemo i sprečimo zloupotrebe.</li></ul>",
        "<h2>Deljenje podataka</h2>",
        "<p>{brand} ne prodaje vaše lične podatke. Samo neophodne podatke delimo sa pružaocima usluga na putovanju (na primer za smeštaj ili prevoz), uz vašu saglasnost ili kada to zahteva zakon.</p>",
        "<h2>Vaša prava</h2>",
        "<p>Možete zatražiti uvid u svoje podatke, njihovu ispravku ili brisanje, kao i odjavu sa liste za imejlove, preko stranice <a href=\"{contact}\">Kontakt</a>.</p>",
      ),
    ],
  },
  terms: {
    title: "Uslovi korišćenja",
    content: [
      text(
        "<p>Korišćenjem sajta {brand} prihvatate uslove navedene u nastavku.</p>",
        "<h2>Informacije na veb-sajtu</h2>",
        "<p>Članci i vodiči na sajtu {brand} služe samo kao orijentacija. Pravila o vizama i ulasku u zemlju, cene karata, red vožnje, radno vreme i vremenske prilike u Sibiru mogu da se promene; pre puta proverite zvanične izvore.</p>",
        "<h2>Rezervacija vodiča</h2>",
        "<ul><li>Upit poslat preko kontakt formulara ili asistenta za ćaskanje nije potvrđena rezervacija.</li><li>Plan puta, cenu i uslove izmene ili otkazivanja svakog putovanja vodič posebno dogovara i potvrđuje sa vama.</li><li>Planovi se mogu promeniti zbog vremena, stanja leda na jezeru, prevoza ili bezbednosti.</li></ul>",
        "<h2>Komentari</h2>",
        "<ul><li>Ono što objavljujete mora biti istinito i ne sme biti uvredljivo, reklamno ili protivzakonito.</li><li>{brand} može bez najave sakriti ili ukloniti sadržaj koji krši ova pravila.</li></ul>",
        "<h2>Intelektualna svojina</h2>",
        "<p>Članci i slike na veb-sajtu pripadaju sajtu {brand} ili njihovim autorima. Pri citiranju navedite izvor.</p>",
        "<h2>Izmene uslova</h2>",
        "<p>Ovi uslovi mogu se menjati; datum poslednje izmene prikazan je na vrhu stranice. Ako imate pitanja, pišite nam preko stranice <a href=\"{contact}\">Kontakt</a>.</p>",
      ),
    ],
  },
};
