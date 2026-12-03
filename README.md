# Smart Clinic Platform

A multi-tenant SaaS platform that gives every clinic its own branded website with built-in AI tools: an intake assistant that writes a preliminary medical report, a "chat with the doctor's AI assistant" for each specialist, and marketing quizzes that turn visitors into qualified leads.

Built with **Laravel 13 · Inertia.js · React 18 · Tailwind CSS · Google Gemini · DomPDF**. Fully bilingual, Arabic-first (RTL) with English support.

> **Demo data only.** All clinics, doctors, phone numbers and emails in this repository are fictional and exist only to demonstrate the platform.

---

## Features

### For every clinic
- **Branded multi-tenant sites:** each clinic lives at `/{clinic-slug}` with its own logo, colours, hero section, services, team and branches.
- **AI intake assistant:** a guided chat collects the complaint, asks expert follow-up questions and generates a **preliminary consultation report as an Arabic PDF** (DomPDF + Tajawal font).
- **Doctor AI assistants:** every doctor gets an AI profile (services, prices, FAQs, treatment steps) so patients can ask questions before booking.
- **Lead capture & WhatsApp hand-off:** every tool ends with a lead form and a one-tap WhatsApp/phone booking link.

### Marketing tools, by clinic type
| Clinic type | Tools |
|---|---|
| Dental | **Smile Score** (AI photo analysis), **Treatment Finder** quiz, **Dental Health** quiz |
| Dermatology & aesthetics | **Beauty Mirror**, **AI Skin Analysis** with a guided face scan |
| Women's health | **Women's Health Score** with a downloadable PDF report |

### Super-admin panel
- Create and manage clinics, services, team members and branches.
- Configure AI prompts per clinic (quick replies vs. in-depth consultations).
- Enable marketing tools per clinic and review analytics and leads.

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | PHP 8.3+, Laravel 13, Eloquent, Laravel Breeze auth |
| Frontend | React 18, Inertia.js 2, Tailwind CSS, Vite |
| AI | Google Gemini API (`gemini-2.5-flash` by default) |
| Documents | barryvdh/laravel-dompdf with Arabic shaping |
| Database | MySQL or SQLite |

---

## Getting started

```bash
git clone https://github.com/SaleemAliMohmmed/smart-clinic-platform.git
cd smart-clinic-platform

composer install
npm install --legacy-peer-deps

cp .env.example .env
php artisan key:generate
```

Set your database in `.env` (or use SQLite: `DB_CONNECTION=sqlite` and create `database/database.sqlite`), and add your Gemini key:

```env
GEMINI_API_KEY=your-key-here
```

Create the tables and load the demo clinics:

```bash
php artisan migrate --seed
php artisan db:seed --class=BasmaDentalSeeder
php artisan db:seed --class=DoctorSeeder
php artisan db:seed --class=DentalHealthQuizSeeder
php artisan db:seed --class=SkinAnalysisSeeder
```

Run it:

```bash
npm run build      # or: npm run dev
php artisan serve
```

Then open a demo clinic, for example:

- `http://localhost:8000/lumi-aesthetics`: aesthetics clinic with Beauty Mirror and Skin Analysis
- `http://localhost:8000/basma-dental`: dental clinic with doctor AI assistants
- `http://localhost:8000/bloom-womens-health`: women's health centre with the Health Score

Super-admin login (demo seeder): `test@example.com` / `password`. **Change it before deploying anywhere.**

### Tests

```bash
php artisan test
```

---

## Privacy note

Generated reports (`public/reports`, `public/womens_health_reports`) and user uploads (`public/uploads`) contain personal and health data, so they are excluded from version control. In production, store them on a private disk and serve them through authenticated routes.

---

## Author

**Saleem Ali Mohammed Qaid**: Full-Stack Engineer & AI Researcher
[GitHub](https://github.com/SaleemAliMohmmed) · [Email](mailto:engsaleemali65@gmail.com)
