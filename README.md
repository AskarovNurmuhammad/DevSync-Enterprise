# 🚀 DevSync Enterprise

> **Next-Gen B2B Multi-Tenant Project Management & Engineering OS**  
> *Production-grade full-stack platform built with Next.js 14/15, NestJS, PostgreSQL, Prisma, WebSockets (Socket.io), and Docker.*

---

## 📌 Loyiha Haqida (Project Overview)

**DevSync Enterprise** — bu zamonaviy dasturiy ta'minot jamoalari uchun mo'ljallangan yuqori unumdorlikdagi B2B SaaS platforma (Linear, Jira va Slackning eng yaxshi funksiyalarini birlashtirgan tizim).

Loyiha **7 kunlik professional sprint** davomida toza arxitektura, real-vaqt sinxronizatsiyasi, analitika, avtomatlashtirilgan testlar va Docker infratuzilmasi bilan to'liq yakunlandi (**100% Production Ready**).

---

## 🛠 Tech Stack

| Qatlam | Texnologiyalar |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, Zustand, Axios |
| **Backend** | NestJS (Modular Enterprise Architecture), TypeScript, Prisma ORM, Class-Validator, Swagger (OpenAPI) |
| **Database & Cache** | PostgreSQL 16 (Relational DB), L1 TTL CacheService + Redis-ready architecture |
| **Real-time** | WebSockets (Socket.io) — Live Kanban board sync, instant toast alerts & persistent notifications |
| **DevOps & Testing** | Docker, Multi-stage Dockerfiles, Docker Compose, Node Test Runner (`node:test`), Render & Vercel ready |

---

## 🏗 Arxitektura (System Architecture)

```mermaid
flowchart TD
    subgraph Client["Frontend Client (Next.js)"]
        UI["Dashboard, Kanban Drag&Drop & Analytics UI"]
        Store["Zustand Stores (Auth, Workspace, Notifications)"]
        WS_Client["Socket.io Client (Real-time)"]
    end

    subgraph API_Gateway["Backend API (NestJS Enterprise)"]
        Router["API Router (/api/v1)"]
        Guards["JWT & RBAC Guards"]
        Swagger["Swagger Docs (/api/docs)"]
        WS_Gateway["WebSocket Gateway"]
        
        subgraph Modules["Domain Modules"]
            AuthMod["Auth & Users"]
            WorkMod["Workspaces & Invites"]
            ProjMod["Projects & Tasks"]
            CollabMod["Comments & File Uploads"]
            AnalyticMod["Analytics, Audit & CSV Export"]
        end
    end

    subgraph Storage["Data & Infrastructure"]
        Postgres[("PostgreSQL 16 (Prisma ORM)")]
        Cache["CacheService / Redis 7"]
    end

    UI --> Router
    WS_Client <--> WS_Gateway
    Router --> Guards --> Modules
    Modules --> Postgres
    Modules --> Cache
```

---

## 🗓 7-Kunlik Sprint Rejasi (100% Yakunlandi)

- [x] **1-kun:** Arxitektura dizayni, Monorepo strukturasi, Docker (PostgreSQL & Redis), Prisma ma'lumotlar bazasi sxemasi, Frontend boshlang'ich UI.
- [x] **2-kun:** Multi-Tenant Autentifikatsiya (JWT, Refresh Token), RBAC rollar (Owner, Admin, Member, Viewer), Login & Register sahifalari, Zustand Auth Store.
- [x] **3-kun:** Asosiy Biznes API (Workspaces, Projects, Tasks CRUD) va Frontend Dashboard (Responsive Sidebar, Navbar, Workspace Switcher, Interaktiv Kanban doskasi).
- [x] **4-kun:** Kengaytirilgan qidiruv (`Ctrl+K`), Server-side pagination, Vazifa tafsilotlari modali, Izohlar (Comments), Fayl yuklash (Uploads) va Keshlash (Cache).
- [x] **5-kun:** Real-Time WebSockets (`Socket.io`), Interaktiv Drag & Drop Kanban board, Jonli bildirishnomalar (Notifications) va Jamoaga a'zo taklif qilish.
- [x] **6-kun:** Admin Analitika paneli (7 kunlik grafik, loyiha va jamoa samaradorligi), Audit loglar jurnali va hisobotlarni CSV/PDF eksport qilish.
- [x] **7-kun:** Health Check API, Avtomatlashtirilgan Unit Testlar, Demo Seed skripti, Multi-stage Dockerizatsiya va Cloud Deployment (`render.yaml` + Vercel) sozlamalari.

---

## 🔌 Asosiy API Yo‘nalishlari (Swagger: `/api/docs`)

| Modul | Endpointlar | Tavsif |
| :--- | :--- | :--- |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me` | Ro'yxatdan o'tish, kirish va token yangilash |
| **Workspaces** | `GET/POST /workspaces`, `GET /workspaces/:id`, `POST /workspaces/:id/members` | Ko'p foydalanuvchili ish maydonlari va takliflar |
| **Projects** | `GET/POST /projects`, `GET/PATCH /projects/:id` | Loyihalar boshqaruvi |
| **Tasks** | `GET/POST /tasks`, `GET /tasks/search`, `GET/PATCH/DELETE /tasks/:id`, `PATCH /tasks/:id/status` | Kanban vazifalar, pagination va qidiruv |
| **Comments** | `GET/POST /tasks/:taskId/comments`, `DELETE /tasks/:taskId/comments/:commentId` | Vazifa muhokamalari |
| **Uploads** | `POST /uploads/tasks/:taskId`, `GET /uploads/file/:filename`, `DELETE /uploads/attachments/:id` | Fayl biriktirish (10 MB gacha) |
| **Analytics** | `GET /analytics/workspace/:id/overview`, `GET .../audit-logs`, `GET .../export/csv` | Statistika, Audit va Excel/CSV eksport |
| **Health** | `GET /api/v1/health` | Server, DB va kesh holati |

---

## 🚀 Loyihani Ishga Tushirish (Quickstart)

### Variant A: Docker Compose orqali (To'liq tizim bir buyruqda)
```bash
docker-compose up --build -d
```

### Variant B: Mahalliy ishlab chiqish (Local Dev)

#### 1. Ma'lumotlar bazasi va Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed   # Demo ma'lumotlarni yuklash (admin@devsync.uz / Demo1234!)
npm run start:dev
```
*Swagger API hujjatlari:* `http://localhost:4000/api/docs`

#### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
*Frontend interfeysi:* `http://localhost:3000`

---

## 🧪 Avtomatlashtirilgan Testlarni Ishga Tushirish
```bash
cd backend
npm test
```

---

## ☁️ Bulutga Joylash (Cloud Deployment)
* **Frontend (Vercel):** GitHub repozitoriyani ulang, **Root Directory** sifatida `frontend` ni tanlang va `NEXT_PUBLIC_API_URL` hamda `NEXT_PUBLIC_SOCKET_URL` o'zgaruvchilarini kiriting.
* **Backend + PostgreSQL (Render):** Root papkadagi `render.yaml` Blueprint fayli orqali 1 marta bosish bilan server va ma'lumotlar bazasini ko'tarishingiz mumkin.

---

## 📄 Litsenziya
MIT License — Ushbu loyiha o'rganish, ishlab chiqish va portfolio uchun ochiq.
