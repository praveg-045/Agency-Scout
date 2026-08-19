# AgencyScout — Backend

Node.js + Express + MongoDB (Mongoose) REST API with JWT auth, email OTP verification, and a seed script that creates 25 companies + 1000+ products.

## Quick start

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your Mongo URI, JWT_SECRET, and Gmail SMTP credentials
npm run seed        # one-time: seed 25 companies + 1000+ products
npm run dev         # dev server on http://localhost:5000
```

## Environment (.env)

```
PORT=5000
FRONTEND_URL=http://localhost:5500
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/agencyscout
JWT_SECRET=long_random_string_at_least_32_chars
JWT_EXPIRES=7d

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM="AgencyScout <your@gmail.com>"
```

Gmail requires an **App Password** (not your normal password). Get one at https://myaccount.google.com/apppasswords after enabling 2FA.

If SMTP fails during development, the OTP is also logged in the server console so you can still test.

## API endpoints

### Auth
| Method | Path                                    | Body                                   | Description |
|--------|-----------------------------------------|----------------------------------------|-------------|
| POST   | `/api/auth/shopkeeper/register`         | shopName, ownerName, email, password, mobile, address?, city?, pincode? | Creates account & sends OTP |
| POST   | `/api/auth/shopkeeper/verify-otp`       | email, otp                             | Verifies OTP, returns JWT |
| POST   | `/api/auth/shopkeeper/resend-otp`       | email                                  | Resend OTP |
| POST   | `/api/auth/shopkeeper/login`            | email, password                        | Returns JWT (requires verified) |
| POST   | `/api/auth/company/register`            | companyName, ownerName, email, password, mobile, address? | Creates & sends OTP |
| POST   | `/api/auth/company/verify-otp`          | email, otp                             | Verifies |
| POST   | `/api/auth/company/resend-otp`          | email                                  | Resend OTP |
| POST   | `/api/auth/company/login`               | email, password                        | Login |

### Products (public read, company write)
| Method | Path                                          | Auth     | Description |
|--------|-----------------------------------------------|----------|-------------|
| GET    | `/api/products?q=&category=&company=&minPrice=&maxPrice=&sort=&groupBy=company` | — | Search + filters |
| GET    | `/api/products/categories`                    | —        | Distinct category list |
| GET    | `/api/products/best-deals?limit=12`           | —        | Top-profit products |
| GET    | `/api/products/companies`                     | —        | All companies + product counts |
| GET    | `/api/products/mine`                          | company  | My products |
| POST   | `/api/products`                               | company  | Create product |
| PATCH  | `/api/products/:id`                           | company  | Update product |
| DELETE | `/api/products/:id`                           | company  | Delete product |

### Orders
| Method | Path                          | Auth       | Description |
|--------|-------------------------------|------------|-------------|
| POST   | `/api/orders`                 | shopkeeper | Create order (also notifies company) |
| GET    | `/api/orders/my`              | shopkeeper | Shopkeeper's own orders |
| GET    | `/api/orders/incoming`        | company    | Orders received by this company |
| PATCH  | `/api/orders/:id/status`      | company    | Accept / decline / deliver |

### Notifications
| Method | Path                               | Auth | Description |
|--------|------------------------------------|------|-------------|
| GET    | `/api/notifications`               | any  | Current user's notifications + unread count |
| PATCH  | `/api/notifications/:id/read`      | any  | Mark one as read |
| PATCH  | `/api/notifications/read-all`      | any  | Mark all as read |

### Profile
| Method | Path                          | Auth | Description |
|--------|-------------------------------|------|-------------|
| GET    | `/api/profile/me`             | any  | Current user |
| PATCH  | `/api/profile/me`             | any  | Update profile |
| POST   | `/api/profile/change-password`| any  | Change password |

## Auth headers

All protected routes require `Authorization: Bearer <JWT>`.

## Profit calculation

Each product exposes two virtuals in JSON:
- `profit` = `sellingPrice - costPrice`
- `profitPercent` = `((sellingPrice - costPrice) / costPrice) * 100`

When listing products, the response also marks the **highest-profit product in the current result set** with `isBest: true` so the UI can highlight it.

## Test companies (after seeding)

You can log in as any of the 25 seeded companies with:
- Email: `<companyname>@agencyscout.dev` (lowercase, no spaces). e.g. `nestleindia@agencyscout.dev`, `cadbury@agencyscout.dev`
- Password: `******`

Shopkeepers must register fresh — email verification will run through real OTP email.
