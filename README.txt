# Autoria – Backend API

Серверна частина навчального проєкту, що імітує платформу з оголошеннями про продаж автомобілів. Реалізовано згідно з вимогами КР.

Технології: Node.js, TypeScript, Express, MongoDB, MongoDB Atlas, Mongoose, JWT, Joi, bcrypt, Nodemailer, Docker.

## Структура проєкту

- src/configs – налаштування проєкту та підключення до БД.
- src/controllers – контролери.
- src/services – бізнес-логіка.
- src/repositories – робота з базою даних.
- src/models – моделі Mongoose.
- src/interfaces – інтерфейси.
- src/middlewares – авторизація, перевірка прав доступу, валідація та обробка помилок.
- src/routers – маршрути API.
- src/enums – ролі, типи акаунтів, статуси, валюти.
- src/errors – обробка помилок.
- src/validations – Joi-схеми.
- src/main.ts – точка входу.

## Запуск проєкту

1. Встановити залежності:

    npm install

2. Створити файл .env на основі .env.example та заповнити необхідні змінні середовища:

    PORT=3000
    MONGO_URI=mongodb://localhost:27017/autoria-new
    JWT_ACCESS_SECRET=your-access-secret
    JWT_REFRESH_SECRET=your-refresh-secret
    MOCK_PAYMENTS_ENABLED=true
    EMAIL_USER=your-email@gmail.com
    EMAIL_PASSWORD=your-app-password
    ADMIN_EMAIL=admin@example.com
    MANAGER_EMAIL=manager@example.com

Для JWT необхідно використовувати два різні секретні ключі. Для відправлення повідомлень через Gmail необхідно створити пароль додатка Google.

3. Запустити MongoDB.

4. Запустити сервер:

    npm run start:dev

**Запуск через Docker**

У файлі .env вказати адресу MongoDB:

    MONGO_URI=mongodb://db:27017/autoria-new

Запустити контейнери:

    docker compose up -d --build

Перевірити контейнери:

    docker compose ps

Сервер працює за адресою http://localhost:3000.

**Підключення до MongoDB Atlas**

Проєкт також підтримує підключення до хмарної бази даних MongoDB Atlas. Тестові дані перенесено до бази autoria-new у кластері MongoDB Atlas, розміщеному на AWS.

Для підключення необхідно вказати у файлі .env рядок підключення:

    MONGO_URI=mongodb+srv://username:password@cluster-host/autoria-new?authSource=admin

Необхідно мати облікові дані користувача бази даних та дозволений IP у налаштуваннях Network Access.

Після зміни налаштувань .env необхідно повторно створити контейнер backend:

    docker compose up -d --force-recreate app

При підключенні до MongoDB Atlas сервер продовжує працювати локально через Docker, а дані зберігаються у хмарній базі.

## Ролі користувачів

- BUYER – перегляд оголошень та контактів продавців.
- SELLER – створення та редагування власних оголошень.
- MANAGER – перевірка та видалення оголошень, блокування та розблокування користувачів.
- ADMIN – управління марками, моделями, користувачами та створення менеджерів.

При реєстрації можна вибрати роль BUYER або SELLER. За замовчуванням встановлюється SELLER.

Типи акаунтів:

- BASIC – одне оголошення, без доступу до статистики.
- PREMIUM – необмежена кількість оголошень та доступ до статистики.

## API

Для захищених маршрутів необхідно передавати токен у заголовку Authorization: Bearer accessToken.

**Auth**

- POST /api/auth/register – реєстрація.
- POST /api/auth/login – вхід та отримання токенів.
- GET /api/auth/me – дані поточного користувача.
- POST /api/auth/refresh – оновлення токенів (refresh token передається через Authorization).
- POST /api/auth/logout – вихід.

**Users**

- GET /api/users – список користувачів (ADMIN, MANAGER).
- PATCH /api/users/:id/block – блокування користувача (ADMIN, MANAGER).
- PATCH /api/users/:id/unblock – розблокування користувача (ADMIN, MANAGER).
- POST /api/users/manager – створення менеджера (ADMIN).
- POST /api/users/premium – придбання PREMIUM (SELLER).

**Brands & Models**

- GET /api/brands – список марок автомобілів.
- POST /api/brands – створення марки (ADMIN).
- GET /api/brands/:brandId/models – список моделей марки.
- POST /api/brands/:brandId/models – створення моделі (ADMIN).
- POST /api/brands/request-missing – запит на додавання відсутньої марки.
- POST /api/brands/:brandId/models/request-missing – запит на додавання відсутньої моделі.

**Ads**

- GET /api/ads – список активних оголошень.
- POST /api/ads – створення оголошення (SELLER).
- GET /api/ads/my – власні оголошення продавця.
- PATCH /api/ads/:id – редагування власного оголошення.
- GET /api/ads/:id/view – перегляд оголошення.
- GET /api/ads/:id/stats – статистика власного оголошення (PREMIUM).

**Manager**

Доступ до маршрутів мають MANAGER та ADMIN.

- GET /api/manager/ads – список усіх оголошень.
- GET /api/manager/ads/pending – оголошення, які потребують перевірки.
- PATCH /api/manager/ads/:id/status – зміна статусу оголошення (ACTIVE або INACTIVE).
- DELETE /api/manager/ads/:id – видалення оголошення.

## Основний функціонал

**Авторизація**

Використовуються JWT access та refresh tokens. При оновленні токенів старий refresh token замінюється новим. При logout refresh token видаляється з БД.

При блокуванні користувача його refresh token анулюється, доступ до захищених маршрутів обмежується, а оголошення не відображаються у публічному списку.

**Марки та моделі**

Марки та моделі автомобілів зберігаються в MongoDB. Якщо потрібної марки або моделі немає у списку, можна відправити запит адміністрації на email.

**Оголошення та перевірка матів**

При створенні оголошення продавець вказує назву, опис, марку, модель, область, місто, ціну, валюту та контактний номер телефону.

Назва та опис перевіряються на наявність заборонених слів.

Статуси оголошень:

- ACTIVE – активне оголошення.
- REQUIRES_REVIEW – оголошення потребує виправлення або перевірки.
- INACTIVE – неактивне оголошення.

Якщо після трьох спроб виправлення тексту мати залишаються, оголошення стає неактивним і менеджеру надсилається повідомлення на email.

**Конвертація валют**

Підтримуються USD, EUR та UAH. У БД зберігається початкова ціна та валюта, яку вказав продавець.

Для конвертації використовується API ПриватБанку. Курси кешуються на 24 години та оновлюються при наступному запиті після закінчення цього часу.

У відповіді повертаються ціни в трьох валютах, використані курси, джерело та дата отримання курсів.

**Статистика PREMIUM**

- Загальна кількість переглядів.
- Перегляди за сьогодні.
- Перегляди за останні 7 днів.
- Перегляди за останні 30 днів.
- Середня ціна схожих автомобілів у регіоні.
- Середня ціна схожих автомобілів по країні.

**Придбання PREMIUM**

Оплата реалізована в тестовому режимі.

POST /api/users/premium

    {
      "simulateSuccess": true
    }

Якщо simulateSuccess = true, акаунт змінюється на PREMIUM. Якщо false – оплата не проходить.

Для тестування оплати у файлі .env потрібно встановити MOCK_PAYMENTS_ENABLED=true.

**Валідація та обробка помилок**

Для валідації запитів використовується Joi. Перевірка авторизації, ролей та типів акаунтів виконується через middleware.

Помилки обробляються через ApiError та глобальний error middleware.

## Тестування

Для перевірки роботи API використовується колекція Postman, яка містить 26 запитів.

Змінна середовища:

    AUTORIA_HOST=http://localhost:3000
Для тестування необхідно імпортувати файл autoria-new.postman_collection.json у Postman та створити змінну середовища AUTORIA_HOST.

Для захищених маршрутів потрібно виконати Login та вставити отриманий accessToken у поле Bearer Token у вкладці Authorization. Для оновлення токенів у запиті Refresh необхідно використовувати refreshToken.

Токени в експортованій колекції не зберігаються. Ідентифікатори марок, моделей, оголошень та користувачів у запитах за потреби необхідно замінити на актуальні.
Тестові користувачі:

- newuser1@example.com – ADMIN.
- seller1@example.com – SELLER, PREMIUM.
- managernew@example.com – MANAGER.
- blocktest@example.com – SELLER, BASIC.
- buyer@example.com – BUYER.

Тестові користувачі, марки, моделі, оголошення та дані про перегляди перенесено з локальної бази даних до MongoDB Atlas.

При запуску з порожньою локальною БД тестові дані автоматично не створюються.

Для використання тестових даних MongoDB Atlas необхідно отримати доступ до хмарної бази.

Файл .env з конфіденційними даними не завантажується на GitHub. Для налаштування проєкту використовується файл .env.example.
