# PUBG Tracker UZ

PUBG Mobile o‘yinchisi uchun o‘zbek tilidagi statistika sayti: nickname kiritasiz —
profil, killlar, K/D, g‘alabalar, rank, qurollar, so‘nggi janglar va kolleksiya bir sahifada ko‘rinadi.

## Qanday ishga tushirish

**1-usul — eng oson:** `index.html` faylini brauzerda oching (ikki marta bosing).

**2-usul — local server bilan (tavsiya etiladi):**

```bash
cd pubg-tracker
npm start          # yoki: node server.js
```

So‘ng brauzerda: <http://localhost:3000>

Server uchun hech qanday kutubxona o‘rnatish shart emas (faqat Node.js kerak).
Python bilan ham bo‘ladi: `python -m http.server 3000`.

## Nimalar bor

- **Faqat account egasi ID‘si** — sayt ochilganda avtomatik ravishda egasi (`51912506983`) profili yuklanadi. Qidiruv maydonida faqat raqamli ID qabul qilinadi va faqat shu ID qidiriladi; boshqa nickname yoki ID kiritilsa, ogohlantirish chiqadi va maydon yana `51912506983` ga qaytadi.
- **Profil kartasi** — egasining skrinshotdan olingan rasmi shu yerda dumaloq avatar sifatida turadi. Profilning haqiqiy (skrinshotdagi) ma’lumotlari: nik **C C C R**, **ID 51912506983**, **Lv. 54**, **Royale Pass 45**, davlat **Rossiya**, klub va unvon **ScreenPlato Member**. Qolgan ko‘rsatkichlar (rank, kill, K/D, janglar, kolleksiya) hozircha demo.
- **Account egasi bo‘limi** («Jang ortida — C C C R») — egasining surati alohida katta portret kartada, animatsiyali dizayn bilan: aylanuvchi nurli halka, suzuvchi ramka, vaqti-vaqti bilan o‘tuvchi yaltiroq nur, skanerlash chizig‘i, pulsatsiyalanuvchi burchaklar, suzuvchi `Lv. 54`, `RP 45`, `ScreenPlato` belgilari, ekvalayzer va sichqonchaga ergashuvchi 3D egilish effekti. Yonida ID, nik, daraja, Royale Pass, davlat va klub ma’lumotlari.
- **Hero illyustratsiyasi** — bosh sahifada rasm emas, original SVG jangchi illyustratsiyasi turadi.
- **8 ta statistika** — o‘yinlar, killlar, g‘alabalar, K/D, Top-10, o‘rtacha zarar, headshot %, omon qolish vaqti (raqamlar animatsiya bilan chiqadi).
- **Top qurollar** — 6 ta qurol: kill soni, ulush diagrammasi, headshot foizi, qurol turi.
- **So‘nggi janglar** — 8 ta match: xarita, rejim, o‘rin, kill, zarar va natija (G‘alaba / Top-3 / Top-10 / Mag‘lubiyat).
- **Kolleksiya** — kiyimlar, qurol skinlari, personajlar, aksessuarlar; noyoblik darajasi bo‘yicha ranglar (Mifik, Afsonaviy, Epik, Noyob) va kategoriya filtrlari.
- **Havolani ulashish** — manzil `?player=51912506983` ko‘rinishida bo‘ladi; boshqa ID bilan ochilsa ham faqat account egasi profili ko‘rinadi.
- **Moslashuvchan dizayn** — telefon, planshet va kompyuterda ishlaydi.

## Muhim: demo rejim haqida

Sayt hozircha **demo rejimda** ishlaydi: barcha raqamlar `js/data.js` ichidagi generator tomonidan
account egasi ID‘si (`51912506983`) asosida yaratiladi (har safar bir xil natija).

Nega? Chunki:

- PUBG Mobile uchun rasmiy, ochiq statistika API’si mavjud emas.
- KRAFTON’ning rasmiy Developer API’si (developer.pubg.com) faqat PC va konsoldagi PUBG uchun ishlaydi.
- Kiyim/skin/kolleksiya ma’lumotlari rasmiy API’larda umuman berilmaydi. Norasmiy (internal) API yoki scraperlardan
  foydalanish o‘yin qoidalarini buzadi va akkaunt/API kalit bloklanishiga olib kelishi mumkin — bu loyihada bunday usul ishlatilmaydi.

## Kelajakda haqiqiy ma’lumot ulash

Butun ma’lumot qatlami bitta joyda — `window.PubgDemo.buildData(nickname)` (`js/data.js`).
Haqiqiy manba topilganda faqat shu funksiya o‘rniga API so‘rovini qo‘yish kifoya; qolgan interfeys o‘zgarishsiz qoladi.

Agar loyiha PC/konsol PUBG uchun moslashtirilsa, KRAFTON API’sidan foydalanish mumkin:

1. <https://developer.pubg.com> da bepul ro‘yxatdan o‘tib, API kalit oling.
2. Kalitni brauzer kodida saqlamang — kichik backend (masalan, `server.js` ga proxy endpoint) orqali so‘rov yuboring.
3. Foydali endpointlar: `/shards/steam/players?filter[playerNames]=...`, `/players/{id}/seasons`, `/players/{id}/stats`, `/matches/{id}`, `/players/{id}/weaponmastery`.
4. Inventory/skinlar bu API’da ham yo‘q — ular uchun rasmiy manba mavjud emas.

## Internetda joylashuvi (GitHub Pages)

- **Rasmiy manzil:** <https://isomitdinovsuhrob22-del.github.io/pubg-tracker-uz/>
- **Repozitoriy:** <https://github.com/isomitdinovsuhrob22-del/pubg-tracker-uz> (`main` branch, ildiz papkasi)
- Sayt GitHub serverlarida turadi — **kompyuter o‘chgan bo‘lsa ham** brauzerdan ochiladi.
- Qidiruv tizimlari uchun tayyorlangan: `robots.txt`, `sitemap.xml`, JSON-LD (schema.org), Open Graph/Twitter kartochkalari (`assets/og-image.jpg`), `canonical` havola, `noscript` matni va IndexNow kaliti (`5d0fb915547cdbccc9c5b47daa0e2a96.txt`). `index.html` ichida haqiqiy manzil yozilgan.
- **Yangilash:** `main` branchga o‘zgargan fayllarni yuklash (yoki repo ichida to‘g‘ridan-to‘g‘ri tahrirlash) kifoya — GitHub Pages saytni avtomatik qayta nashr qiladi (1–2 daqiqa).
- Agar sayt boshqa manzilga (masalan, o‘z domeningizga) ko‘chirilsa, `index.html` dagi `https://isomitdinovsuhrob22-del.github.io/pubg-tracker-uz` manzilini va `robots.txt`/`sitemap.xml` ni yangilang.

## Loyiha tuzilishi

```
pubg-tracker/
├─ index.html          # sahifa tuzilishi + hero SVG illyustratsiya + SEO meta/JSON-LD
├─ css/style.css       # barcha uslublar, animatsiyalar, responsiv
├─ js/data.js          # demo ma’lumotlar generatori (almashtirish nuqtasi)
├─ js/app.js           # qidiruv, render, filtrlar, animatsiyalar
├─ assets/favicon.svg  # sayt ikonkasi
├─ assets/owner.jpg    # account egasi avatari (skrinshotdan kesilgan, faqat profil avatarida)
├─ assets/owner-portrait.jpg # egasining to‘liq surati (animatsiyali portret bo‘limida)
├─ assets/og-image.jpg # ijtimoiy tarmoqlar uchun 1200×630 muqova rasmi
├─ robots.txt          # qidiruv robotlari uchun ruxsat + sitemap havolasi
├─ sitemap.xml         # sayt xaritasi
├─ 5d0fb915547cdbccc9c5b47daa0e2a96.txt # IndexNow kaliti (Bing/Yandex uchun)
├─ .nojekyll           # GitHub Pages Jekyll’siz nashr qilishi uchun
├─ server.js           # kutubxonasiz statik server
├─ package.json
└─ README.md
```

## Sozlash

- Ranglar va shriftlar — `css/style.css` boshidagi `:root` o‘zgaruvchilari.
- Kolleksiya buyumlari (nom, kategoriya, noyoblik, emoji) — `js/data.js` dagi `CATALOG` massivi.
- Rank darajalari va RP chegaralari — `js/data.js` dagi `TIERS` massivi.
- Account egasi ID’si — `js/app.js` dagi `OWNER_ID`; haqiqiy profil ma’lumotlari — `js/data.js` dagi `OWNER` obyekti; avatar — `assets/owner.jpg`; animatsiyali portret surati — `assets/owner-portrait.jpg`.
- Animatsiyali portret — `css/style.css` dagi «ACCOUNT EGASI SURATI» bo‘limi va `js/app.js` dagi `initTilt()`; efekt yoqilmaydi, agar tizimda «harakatni kamaytirish» (reduced motion) sozlamasi yoqilgan bo‘lsa.
- Tashqi kutubxonalar ishlatilmagan; shriftlar Google Fonts’dan olinadi (internet bo‘lmasa tizim shriftlari ishlaydi).

## Eslatma

PUBG, PUBG MOBILE va tegishli logotiplar — KRAFTON, Inc. va Tencent Games kompaniyalarining savdo belgilari.
Bu loyiha ular bilan hech qanday aloqada emas va hozircha faqat namoyish (demo) maqsadida yaratilgan.
