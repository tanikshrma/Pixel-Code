# Pixel & Code — Portfolio & CMS by Tanik Sharma

**Pixel & Code** is the personal portfolio, client showcase, and content management platform of **Tanik Sharma**, an **Independent Website Designer & Developer** crafting custom websites for businesses, brands, and individuals.

Every website is handled independently from initial concept and UI/UX direction to full-stack development, responsive refinement, and launch.

---

## Core Expertise

- **Custom Website Design** — Tailored layouts, visual systems, and brand-first design built from scratch.
- **Website Development** — Fast, production-ready web builds engineered with Next.js, React, and TypeScript.
- **WordPress Development** — Clean, custom-styled WordPress websites designed for effortless content updates.
- **Responsive Website Design** — Mobile-first, breakpoint-tested experiences across phones, tablets, laptops, and desktop displays.
- **Modern UI/UX Design** — Clear hierarchy, intuitive navigation, and purposeful interactions focused on conversion.
- **Custom Web Solutions** — Event campaign pages, e-commerce storefronts, enquiry portals, and custom web integrations.

---

## Features

- **Editorial Portfolio Showcase (`/work` & `/work/[slug]`)**: Filterable showcase of 13+ live website projects with quick-view previews and dedicated case-study pages.
- **Service & Scope Directory (`/services`)**: Detailed breakdown of services, deliverables, ideal use cases, and dynamic budget ranges.
- **About & Work Ethos (`/about`)**: Personal background, design-to-code workflow, and direct 1-on-1 freelance commitments.
- **Project Enquiry System (`/contact`)**: Validated project enquiry form with dynamic service-based budget options, duplicate-submission prevention, Cloud Firestore persistence, optional webhook forwarding, and SMTP email notifications (owner alert + client confirmation).
- **Protected Admin CMS (`/admin`)**: Full content and enquiry management dashboard protected by server-side PIN + JWT (`HttpOnly` cookie) authentication, with optional Google Cloud Sync for Firestore enquiry management.
- **SEO & Structured Data**: Dynamic OpenGraph metadata, JSON-LD `ProfessionalService` schema, `robots.txt` (`/robots.ts`), and XML sitemap (`/sitemap.ts`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, Motion (`motion/react`), Lucide React |
| **Database & Cloud Sync** | Firebase & Cloud Firestore (`pixelncode-a6a48`) |
| **Authentication** | Server-side credential verification + HMAC-SHA256 JWT (`HttpOnly` cookies) |
| **Email Delivery** | Nodemailer (Gmail / custom SMTP, non-blocking fallback) |
| **Linting & Quality** | ESLint 9, Next.js ESLint config, Firebase Security Rules ESLint plugin |

---

## Project Structure

```text
├── app/
│   ├── about/                  # About Tanik Sharma & expertise page
│   ├── admin/                  # Protected CMS & Enquiry management dashboard
│   ├── api/
│   │   ├── admin/              # Protected admin APIs (auth, enquiries, projects, services, budgets, pages, media, settings)
│   │   ├── cms/services/       # Public CMS services & budget configuration endpoint
│   │   └── contact/            # Contact enquiry validation, Firestore persistence & SMTP dispatch
│   ├── contact/                # Contact details & interactive project enquiry page
│   ├── services/               # Services & deliverables breakdown page
│   ├── work/                   # Full portfolio directory & dynamic [slug] case studies
│   ├── layout.tsx              # Root layout, fonts, global SEO & JSON-LD metadata
│   ├── page.tsx                # Homepage
│   ├── robots.ts               # Search engine crawl rules
│   └── sitemap.ts              # Dynamic XML sitemap
├── components/                 # Modular UI sections & reusable components
│   └── admin/                  # Admin CMS dashboard panels
├── data/
│   ├── cms-data.json           # Structured CMS data (settings, services, projects, pages)
│   ├── projects.ts             # Portfolio project definitions
│   ├── services.ts             # Service catalog definitions
│   └── studio.ts               # Freelance process & client commitment copy
├── lib/
│   ├── admin-auth.ts           # Server-side JWT signing, verification & cookie guards
│   ├── cms.ts                  # CMS data reader/writer & validation helpers
│   ├── email-service.ts        # Non-blocking Nodemailer SMTP notification service
│   ├── firebase-client.ts      # Client Firebase Auth & Firestore initialization
│   ├── firestore-enquiries.ts  # Shared Firestore enquiry schema & normalization
│   ├── firestore-errors.ts     # Structured Firestore error handling
│   ├── firestore-rest.ts       # Server-side Firestore REST client
│   └── studio-config.ts        # Brand contact details & enquiry payload types
├── public/                     # Static images & media assets
├── .env.example                # Environment variable template
├── firebase-applet-config.json # Firebase project configuration (pixelncode-a6a48)
├── firebase-blueprint.json     # Firestore data blueprint
└── firestore.rules             # Cloud Firestore security rules
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm** (or compatible package manager)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

> Never commit `.env.local` or expose server-side secrets with a `NEXT_PUBLIC_` prefix.

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server on port `3000` |
| `npm run build` | Creates an optimized production build (`NODE_ENV=production`) |
| `npm run start` | Runs the compiled production server |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run clean` | Cleans Next.js build artifacts |

---

## Environment Variables

| Variable | Scope | Description |
| --- | --- | --- |
| `APP_URL` | Server / SEO | Canonical site URL used in metadata, sitemap, and email links |
| `STUDIO_NOTIFICATION_EMAIL` | Server | Destination email for new enquiry alerts |
| `ADMIN_EMAIL` | Server Only | Authorized administrator email for `/admin` login |
| `ADMIN_PIN` | Server Only | Administrator PIN verified on the server during login |
| `JWT_SECRET` | Server Only | Secret key used to sign/verify admin session JWTs |
| `SMTP_HOST` | Server Only | SMTP server host (e.g., `smtp.gmail.com`) |
| `SMTP_PORT` | Server Only | SMTP server port (`465` for SSL or `587` for STARTTLS) |
| `SMTP_USER` | Server Only | SMTP username / email account |
| `SMTP_PASS` | Server Only | SMTP password or Gmail 16-character App Password |
| `SMTP_FROM` | Server Only | Sender display header (`Pixel & Code <email>`) |
| `CONTACT_WEBHOOK_URL` | Server Only | Optional HTTPS webhook URL for forwarding submitted enquiries |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Public Client | Firebase Web API key for project `pixelncode-a6a48` |
| `FIREBASE_PROJECT_ID` | Server (Optional) | Optional override for `firebase-applet-config.json` project ID |
| `FIREBASE_DATABASE_ID` | Server (Optional) | Optional override for Firestore database ID (default: `(default)`) |
| `FIREBASE_API_KEY` | Server (Optional) | Optional server-side Firebase Web API key override |

> **Note:** SMTP email delivery is non-blocking—if email credentials are omitted or SMTP is temporarily unreachable, submitted enquiries are still safely stored in Cloud Firestore and accessible inside `/admin`.

---

## Firebase & Admin CMS Notes

- **Firestore Project**: Configured for `pixelncode-a6a48` using the `(default)` database in `firebase-applet-config.json`.
- **Security Rules (`firestore.rules`)**:
  - Public visitors can submit enquiries (`enquiries` collection) with schema and field validation.
  - Reading, updating, and deleting enquiries in Firestore is restricted to the authorized Google account configured for Admin Cloud Sync (`studio.pixelncode@gmail.com`).
- **Admin Authentication (`/admin`)**:
  - Protected via `/api/admin/auth` using server-side verification against `ADMIN_EMAIL` and `ADMIN_PIN`, issuing a signed `HttpOnly` session cookie.

---

## Deployment (Vercel / Node.js)

1. Push the repository to GitHub or import it into Vercel.
2. Add all required server and client environment variables from `.env.example` in your hosting dashboard.
3. Ensure `firestore.rules` are published to your Firebase project (`pixelncode-a6a48`).
4. Build with `npm run build` and start with `npm run start` (handled automatically on Vercel).

---

## Author & Contact

**Tanik Sharma** — Independent Website Designer & Developer  
Creative Brand: **Pixel & Code**  
Email: [studio.pixelncode@gmail.com](mailto:studio.pixelncode@gmail.com)
