
# Autoria – Backend API

Навчальний backend-проєкт платформи оголошень про продаж автомобілів.

## Технології

Node.js, TypeScript, Express, MongoDB, Mongoose, JWT, Joi, bcrypt, Nodemailer, Docker.

## Структура проєкту

- configs — конфігурація застосунку.
- controllers — обробка запитів.
- services — бізнес-логіка.
- repositories — робота з базою даних.
- models — моделі Mongoose.
- middlewares — авторизація, дозволи та обробка помилок.
- interfaces, enums — типи та константи.
- routers — маршрути API.
- validations — валідація даних.
- seeds — початкове наповнення бази.
- postman — колекція запитів та середовище.

## Налаштування

Встановити залежності:

```bash
npm install
```

Створити файл `.env` на основі `.env.example`:

```dotenv
PORT=3000
MONGO_URI=mongodb://localhost:27017/autoria-new

JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-secure-password
MANAGER_EMAIL=manager@example.com

MOCK_EMAIL_ENABLED=true
EMAIL_USER=
EMAIL_PASSWORD=

MOCK_PAYMENTS_ENABLED=true
```

Для JWT використовувати два різні секретні ключі.

## Локальний запуск

Запустити MongoDB та виконати:

```bash
npm run seed
npm run start:dev
```

Компіляція та запуск:

```bash
npm run build
npm start
```

Адреса сервера: http://localhost:3000

## Docker

Для локальної MongoDB у Docker вказати в `.env`:

```dotenv
MONGO_URI=mongodb://db:27017/autoria-new
```

Запуск:

```bash
docker compose up -d --build
```

Перевірка:

```bash
docker compose ps
docker compose logs -f app
```

Пересбірка після зміни коду:

```bash
docker compose up -d --build app
```

Після зміни `.env`:

```bash
docker compose up -d --force-recreate app
```

Зупинка:

```bash
docker compose down
```

Для запуску seed з локального термінала необхідно використовувати доступну з комп'ютера адресу MongoDB, наприклад mongodb://localhost:27017/autoria-new.

Seed потрібно виконати для тієї самої бази даних, яку використовує backend.

## MongoDB Atlas

Для підключення до хмарної бази вказати в `.env`:

```dotenv
MONGO_URI=mongodb+srv://username:password@cluster-host/autoria-new?authSource=admin
```

Необхідно налаштувати Database Access та Network Access.

За відсутності JWT-секретів або помилки підключення до MongoDB застосунок завершує роботу.

## Seed

```bash
npm run seed
```

Скрипт створює:

- Чотири стандартні ролі з дозволами.
- Адміністратора з даними ADMIN_EMAIL та ADMIN_PASSWORD.
- 15 базових автомобільних марок.

Повторний запуск не створює дублікати, не змінює пароль адміністратора та не перезаписує наявні дозволи ролей.

Моделі автомобілів та оголошення створюються окремо через API.

## Ролі та дозволи

| Роль | Можливості |
|---|---|
| BUYER | Перегляд оголошень |
| SELLER | Управління власними оголошеннями |
| MANAGER | Модерація та блокування користувачів |
| ADMIN | Управління марками, моделями, користувачами та менеджерами |

Під час реєстрації можна вибрати BUYER або SELLER. За замовчуванням — SELLER.

Ролі та їх дозволи зберігаються в колекції `roles` у MongoDB.

Файл `permissions.config.ts` використовується лише для початкового наповнення бази.

Middleware отримує дозволи ролі через `roleRepository` та перевіряє доступ до маршруту.

Дозволи можна змінювати в MongoDB без зміни коду та перезапуску сервера.

## Типи акаунтів

- BASIC — одне активне оголошення або оголошення, яке потребує перевірки.
- PREMIUM — необмежена кількість оголошень та доступ до статистики.

Неактивні оголошення не враховуються в обмеженні BASIC.

## API

Для захищених маршрутів:

```http
Authorization: Bearer accessToken
```

### Auth

| Метод | Маршрут |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |
| GET | /api/auth/me |
| POST | /api/auth/refresh |
| POST | /api/auth/logout |

Для Refresh використовується refresh token.

### Users

| Метод | Маршрут |
|---|---|
| GET | /api/users |
| PATCH | /api/users/:id/block |
| POST | /api/users/manager |
| POST | /api/users/premium |

Блокування та розблокування виконуються через один маршрут з параметром `isBlocked`.

### Brands & Models

| Метод | Маршрут |
|---|---|
| GET | /api/brands |
| POST | /api/brands |
| GET | /api/brands/:brandId/models |
| POST | /api/brands/:brandId/models |
| POST | /api/brands/request-missing |
| POST | /api/brands/:brandId/models/request-missing |

### Ads

| Метод | Маршрут |
|---|---|
| GET | /api/ads |
| POST | /api/ads |
| GET | /api/ads/my |
| PATCH | /api/ads/:id |
| DELETE | /api/ads/:id |
| GET | /api/ads/:id/view |
| GET | /api/ads/:id/stats |

### Manager

| Метод | Маршрут |
|---|---|
| GET | /api/manager/ads |
| GET | /api/manager/ads/pending |
| PATCH | /api/manager/ads/:id/status |
| DELETE | /api/manager/ads/:id |

## Основний функціонал

### Авторизація та безпека

- JWT access та refresh tokens.
- Хешування паролів через bcrypt.
- Оновлення та анулювання refresh tokens.
- Перевірка дозволів, типу акаунта та права власності.
- Обмеження доступу заблокованих користувачів.
- Приховування оголошень заблокованих продавців.

### Оголошення

Продавець може створювати, редагувати та видаляти власні оголошення.

Доступні для редагування назва, опис, марка, модель, область, місто, ціна, валюта та телефон.

Перевіряється відповідність моделі вибраній марці.

### Пагінація, фільтрація та пошук

GET /api/ads підтримує параметри:

- page, limit — пагінація.
- brandId, modelId — марка та модель.
- region — регіон.
- minPrice, maxPrice — ціна в USD.
- search — пошук за назвою та описом.

За замовчуванням page=1, limit=10. Максимальний limit=100.

Приклад:

```http
GET /api/ads?page=1&limit=10&search=BMW
```

### Модерація

Статуси оголошень:

- ACTIVE — активне.
- REQUIRES_REVIEW — потребує перевірки.
- INACTIVE — неактивне.

Назва та опис перевіряються за тестовим словником заборонених слів.

Продавець має три спроби виправлення. API повертає повідомлення та кількість доступних спроб.

Після третьої невдалої спроби оголошення стає неактивним, а менеджер отримує повідомлення.

Неактивне оголошення не можна самостійно редагувати, але можна видалити.

### Конвертація валют

Підтримуються USD, EUR та UAH.

При створенні оголошення зберігаються початкова ціна, валюта, курси, дата та джерело курсів.

Початкові значення не змінюються при редагуванні.

Актуальні курси отримуються через API ПриватБанку та кешуються на 24 години.

При недоступності API використовуються кешовані або резервні тестові курси.

### Статистика PREMIUM

- Загальна кількість переглядів.
- Перегляди за день, 7 та 30 днів.
- Середня ціна схожих автомобілів у регіоні та країні.

Перегляди зберігаються як добові лічильники: один запис на оголошення за день (UTC).

### Email

Повідомлення використовуються для запитів відсутніх марок, моделей та модерації оголошень.

Тестовий режим:

```dotenv
MOCK_EMAIL_ENABLED=true
```

Повідомлення виводяться в консоль з позначкою [EMAIL MOCK]. SMTP не потрібен.

Реальне надсилання через Nodemailer та Gmail:

```dotenv
MOCK_EMAIL_ENABLED=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

За відсутності облікових даних використовується тестовий режим.

Помилки SMTP можуть призвести до помилки запиту. Перевірка TLS не вимикається.

Запити відсутніх марок та моделей повертають 200 OK і не створюють їх автоматично.

### Придбання PREMIUM

У `.env` встановити:

```dotenv
MOCK_PAYMENTS_ENABLED=true
```

Запит POST /api/users/premium:

```json
{
  "simulateSuccess": true
}
```

При false оплата не проходить. Реальні платежі не здійснюються.

## Валідація та помилки

Валідація виконується через Joi та middleware.

Робота з базою даних виконується через repositories.

Помилки обробляються через ApiError та глобальний middleware.

| Код | Призначення |
|---|---|
| 200 | Успішне виконання |
| 201 | Ресурс створено |
| 400 | Некоректні дані |
| 401 | Помилка авторизації |
| 403 | Недостатньо прав |
| 404 | Ресурс не знайдено |
| 409 | Конфлікт даних |
| 500 | Внутрішня помилка |

Дублікати користувачів, марок, моделей, повторне блокування, розблокування та придбання PREMIUM повертають 409.

Перевищення обмеження BASIC повертає 403.

Некоректні ObjectId повертають 400, відсутні ресурси та невідомі маршрути — 404 у форматі JSON.

## Postman

Імпортувати файли з папки postman:

- autoria-new.postman_collection.json
- local-autoria.postman_environment.json

Вибрати середовище local-autoria.

Змінні:

- AUTORIA_HOST — http://localhost:3000
- accessToken, refreshToken
- userId, brandId, modelId, adId
- managerId, targetUserId

Токени та ID заповнюються скриптами Postman.

Послідовність тестування:

1. Register або Login.
2. Me.
3. Get all brands.
4. Get models by brand.
5. Create ad.
6. My ads.
7. Інші запити відповідно до ролі.

Скрипти вибирають марку BMW та модель 3 SERIES. Якщо модель відсутня, її потрібно створити через ADMIN.

Get all users зберігає ID продавця postman-test@example.com у targetUserId, якщо він існує.

Для порожньої бази виконати seed та створити необхідні тестові дані через API.

## Безпека даних

Файл `.env` не завантажується до GitHub.

Для налаштування використовується `.env.example`.

Експортоване середовище Postman не містить реальних токенів та ID.

Паролі, JWT-секрети та облікові дані MongoDB і Gmail не зберігаються у відкритому репозиторії.
