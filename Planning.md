# 📋 Project Planning — WES Chat App
> Real-time Chat Application | Express + React.js + Tailwind CSS + Prisma + SQLite

---

## 🧭 Daftar Isi

1. [Overview Project](#overview-project)
2. [Tech Stack](#tech-stack)
3. [Struktur Folder](#struktur-folder)
4. [Fase Pengerjaan](#fase-pengerjaan)
5. [Database Schema & Tabel](#database-schema--tabel)
6. [API Endpoint Documentation](#api-endpoint-documentation)
7. [WebSocket Events](#websocket-events)
8. [Fitur Utama](#fitur-utama)
9. [Checklist Progres](#checklist-progres)

---

## Overview Project

WES Chat App adalah aplikasi chat real-time berbasis web yang memungkinkan pengguna melakukan percakapan secara langsung melalui WebSocket. Project ini dibuat sebagai portofolio full-stack yang mencakup autentikasi pengguna, manajemen room chat, pengiriman pesan real-time, serta riwayat percakapan yang tersimpan di database.

**Target Fitur:**
- Registrasi & Login pengguna (JWT Auth)
- Pembuatan dan bergabung ke room chat
- Pengiriman dan penerimaan pesan real-time via WebSocket (Socket.IO)
- Riwayat pesan yang persisten di SQLite
- Indikator status online/offline pengguna
- Notifikasi pesan baru

---

## Tech Stack

| Layer | Teknologi | Versi |
|---|---|---|
| Frontend | React.js | ^18.x |
| Styling | Tailwind CSS | ^3.x |
| Backend | Node.js + Express | ^20.x / ^4.x |
| Real-time | Socket.IO | ^4.x |
| ORM | Prisma | ^5.x |
| Database | SQLite | — |
| Auth | JWT + bcrypt | — |
| HTTP Client | Axios | ^1.x |
| State Management | Zustand / Context API | — |
| Environment | dotenv | — |
| Dev Tools | nodemon, ts-node (opsional) | — |

---

## Struktur Folder

```
wes-chat-app/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── userController.js
│   │   │   ├── roomController.js
│   │   │   └── messageController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   ├── roomRoutes.js
│   │   │   └── messageRoutes.js
│   │   ├── socket/
│   │   │   └── socketHandler.js
│   │   ├── utils/
│   │   │   └── jwtHelper.js
│   │   └── app.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.jsx
│   │   │   │   └── RegisterForm.jsx
│   │   │   ├── chat/
│   │   │   │   ├── ChatWindow.jsx
│   │   │   │   ├── MessageBubble.jsx
│   │   │   │   ├── MessageInput.jsx
│   │   │   │   └── RoomList.jsx
│   │   │   └── ui/
│   │   │       ├── Avatar.jsx
│   │   │       └── OnlineIndicator.jsx
│   │   ├── hooks/
│   │   │   ├── useSocket.js
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── ChatPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── store/
│   │   │   └── authStore.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## Fase Pengerjaan

### 🔵 FASE 1 — Setup & Konfigurasi Awal
> Estimasi: 1–2 hari

- [ ] Inisialisasi repo Git dan buat `.gitignore`
- [ ] Setup folder `backend/` dengan `npm init` dan install dependencies:
  - `express`, `socket.io`, `prisma`, `@prisma/client`
  - `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`
  - `nodemon` (devDependency)
- [ ] Setup folder `frontend/` dengan Vite + React:
  ```bash
  npm create vite@latest frontend -- --template react
  ```
- [ ] Install Tailwind CSS di frontend:
  ```bash
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
  ```
- [ ] Konfigurasi `tailwind.config.js` dan import di `index.css`
- [ ] Setup Prisma:
  ```bash
  npx prisma init
  ```
- [ ] Konfigurasi `.env` backend:
  ```env
  DATABASE_URL="file:./dev.db"
  JWT_SECRET="your_jwt_secret"
  PORT=5000
  CLIENT_URL="http://localhost:5173"
  ```
- [ ] Buat file database SQLite `dev.db` (otomatis dibuat oleh Prisma)

---

### 🔵 FASE 2 — Database & Prisma Schema
> Estimasi: 1 hari

- [ ] Tulis schema Prisma (lihat bagian Database Schema)
- [ ] Jalankan migrasi awal:
  ```bash
  npx prisma migrate dev --name init
  ```
- [ ] Generate Prisma Client:
  ```bash
  npx prisma generate
  ```
- [ ] Tes koneksi database dengan Prisma Studio:
  ```bash
  npx prisma studio
  ```

---

### 🔵 FASE 3 — Backend: Auth API
> Estimasi: 1–2 hari

- [ ] Buat `app.js` — setup Express, CORS, routes
- [ ] Buat `authController.js`:
  - `POST /api/auth/register` — hash password, simpan user
  - `POST /api/auth/login` — validasi, generate JWT
  - `GET /api/auth/me` — ambil data user aktif
- [ ] Buat `authMiddleware.js` — verifikasi JWT di setiap protected route
- [ ] Buat `errorHandler.js` — global error handling middleware
- [ ] Test endpoint dengan Postman / Thunder Client

---

### 🔵 FASE 4 — Backend: Room & Message API
> Estimasi: 2 hari

- [ ] Buat `roomController.js`:
  - `GET /api/rooms` — ambil semua room
  - `POST /api/rooms` — buat room baru
  - `GET /api/rooms/:id` — detail satu room
  - `POST /api/rooms/:id/join` — user masuk room
  - `DELETE /api/rooms/:id/leave` — user keluar room
- [ ] Buat `messageController.js`:
  - `GET /api/rooms/:id/messages` — ambil riwayat pesan
- [ ] Buat `userController.js`:
  - `GET /api/users/me` — profil user
  - `PUT /api/users/me` — update profil (username, avatar)
- [ ] Test semua endpoint

---

### 🔵 FASE 5 — Backend: WebSocket (Socket.IO)
> Estimasi: 1–2 hari

- [ ] Integrasi Socket.IO ke Express server di `app.js`
- [ ] Buat `socketHandler.js`:
  - Autentikasi socket via JWT middleware
  - Event `join_room` — user bergabung ke room
  - Event `leave_room` — user keluar dari room
  - Event `send_message` — kirim pesan, simpan ke DB, broadcast ke room
  - Event `typing` — indikator sedang mengetik
  - Event `online_users` — emit list user online di room
  - Event `disconnect` — update status offline
- [ ] Test WebSocket dengan tool seperti Postman WS atau Socket.IO tester

---

### 🔵 FASE 6 — Frontend: Autentikasi UI
> Estimasi: 1–2 hari

- [ ] Buat `LoginPage.jsx` dengan form Tailwind
- [ ] Buat `RegisterPage.jsx` dengan form Tailwind
- [ ] Integrasi API login/register menggunakan Axios di `services/api.js`
- [ ] Simpan JWT di `localStorage` dan setup Zustand store (`authStore.js`)
- [ ] Buat custom hook `useAuth.js`
- [ ] Setup React Router: route `/login`, `/register`, `/chat`
- [ ] Protected route — redirect ke login jika belum auth

---

### 🔵 FASE 7 — Frontend: Chat UI
> Estimasi: 2–3 hari

- [ ] Buat `ChatPage.jsx` — layout utama chat (sidebar + chat window)
- [ ] Buat `RoomList.jsx` — daftar room di sidebar
- [ ] Buat `ChatWindow.jsx` — area tampilan pesan
- [ ] Buat `MessageBubble.jsx` — komponen pesan (sent/received styling)
- [ ] Buat `MessageInput.jsx` — input pesan + tombol kirim
- [ ] Buat `Avatar.jsx` dan `OnlineIndicator.jsx`

---

### 🔵 FASE 8 — Frontend: Integrasi Socket.IO
> Estimasi: 1–2 hari

- [ ] Install socket.io-client di frontend
- [ ] Buat custom hook `useSocket.js` — koneksi socket dengan JWT
- [ ] Handle event `receive_message` — append pesan ke state
- [ ] Handle event `user_joined` / `user_left` — notifikasi
- [ ] Handle event `typing` — tampilkan indikator typing
- [ ] Handle event `online_users` — tampilkan badge online di avatar

---

### 🔵 FASE 9 — Polish & UX
> Estimasi: 1–2 hari

- [ ] Responsive design (mobile-friendly dengan Tailwind breakpoints)
- [ ] Loading state, skeleton loader
- [ ] Toast notification (react-hot-toast atau sonner)
- [ ] Auto-scroll ke pesan terbaru
- [ ] Timestamp pesan (format: HH:mm)
- [ ] Empty state (belum ada pesan, belum ada room)
- [ ] Dark mode (opsional)

---

### 🔵 FASE 10 — Testing & Deployment
> Estimasi: 1–2 hari

- [ ] Testing manual end-to-end seluruh fitur
- [ ] Setup environment variable untuk production
- [ ] Jalankan `npx prisma migrate deploy` untuk production DB
- [ ] Deploy backend ke Railway / Render / VPS
- [ ] Deploy frontend ke Vercel / Netlify
- [ ] Update `CLIENT_URL` dan `VITE_API_URL` untuk production
- [ ] Buat `README.md` project dengan screenshot dan cara menjalankan

---

## Database Schema & Tabel

### Schema Prisma (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        Int       @id @default(autoincrement())
  username  String    @unique
  email     String    @unique
  password  String
  avatar    String?
  isOnline  Boolean   @default(false)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  messages    Message[]
  roomMembers RoomMember[]

  @@map("users")
}

model Room {
  id          Int          @id @default(autoincrement())
  name        String       @unique
  description String?
  createdBy   Int
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  messages    Message[]
  members     RoomMember[]

  @@map("rooms")
}

model RoomMember {
  id       Int      @id @default(autoincrement())
  userId   Int
  roomId   Int
  joinedAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  room Room @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@unique([userId, roomId])
  @@map("room_members")
}

model Message {
  id        Int      @id @default(autoincrement())
  content   String
  userId    Int
  roomId    Int
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  room Room @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@map("messages")
}
```

---

### Ringkasan Tabel

#### Tabel `users`

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT (PK, AI) | Primary key |
| username | VARCHAR (UNIQUE) | Nama pengguna unik |
| email | VARCHAR (UNIQUE) | Email pengguna |
| password | VARCHAR | Password (bcrypt hash) |
| avatar | VARCHAR (nullable) | URL foto profil |
| isOnline | BOOLEAN | Status online/offline |
| createdAt | DATETIME | Waktu registrasi |
| updatedAt | DATETIME | Waktu terakhir diupdate |

#### Tabel `rooms`

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT (PK, AI) | Primary key |
| name | VARCHAR (UNIQUE) | Nama room chat |
| description | VARCHAR (nullable) | Deskripsi room |
| createdBy | INT | ID user pembuat room |
| createdAt | DATETIME | Waktu room dibuat |
| updatedAt | DATETIME | Waktu terakhir diupdate |

#### Tabel `room_members`

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT (PK, AI) | Primary key |
| userId | INT (FK → users) | ID pengguna |
| roomId | INT (FK → rooms) | ID room |
| joinedAt | DATETIME | Waktu bergabung |

> Constraint unik pada `(userId, roomId)` — satu user tidak bisa join room yang sama dua kali.

#### Tabel `messages`

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT (PK, AI) | Primary key |
| content | TEXT | Isi pesan |
| userId | INT (FK → users) | Pengirim pesan |
| roomId | INT (FK → rooms) | Room tujuan |
| createdAt | DATETIME | Waktu pesan dikirim |

---

## API Endpoint Documentation

### Base URL
```
Development : http://localhost:5000/api
Production  : https://your-domain.com/api
```

### Autentikasi
Semua endpoint yang dilindungi menggunakan JWT Bearer Token:
```
Authorization: Bearer <token>
```

---

### 🔐 Auth Routes — `/api/auth`

#### `POST /api/auth/register`
Daftarkan pengguna baru.

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response `201 Created`:**
```json
{
  "message": "Registrasi berhasil",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "avatar": null,
    "createdAt": "2025-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response `400 Bad Request`:**
```json
{ "error": "Email atau username sudah digunakan" }
```

---

#### `POST /api/auth/login`
Login pengguna.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response `200 OK`:**
```json
{
  "message": "Login berhasil",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "avatar": null
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response `401 Unauthorized`:**
```json
{ "error": "Email atau password salah" }
```

---

#### `GET /api/auth/me`
Ambil data pengguna yang sedang login. 🔒 Protected

**Response `200 OK`:**
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "avatar": null,
  "isOnline": true,
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

---

### 👤 User Routes — `/api/users`

#### `PUT /api/users/me`
Update profil pengguna. 🔒 Protected

**Request Body:**
```json
{
  "username": "john_updated",
  "avatar": "https://example.com/avatar.png"
}
```

**Response `200 OK`:**
```json
{
  "message": "Profil berhasil diupdate",
  "user": {
    "id": 1,
    "username": "john_updated",
    "email": "john@example.com",
    "avatar": "https://example.com/avatar.png"
  }
}
```

---

#### `GET /api/users/online`
Ambil daftar pengguna yang sedang online. 🔒 Protected

**Response `200 OK`:**
```json
{
  "users": [
    { "id": 1, "username": "john_doe", "avatar": null },
    { "id": 2, "username": "jane_doe", "avatar": null }
  ]
}
```

---

### 🏠 Room Routes — `/api/rooms`

#### `GET /api/rooms`
Ambil semua room yang tersedia. 🔒 Protected

**Response `200 OK`:**
```json
{
  "rooms": [
    {
      "id": 1,
      "name": "General",
      "description": "Room umum untuk semua",
      "createdBy": 1,
      "memberCount": 5,
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

---

#### `POST /api/rooms`
Buat room baru. 🔒 Protected

**Request Body:**
```json
{
  "name": "General",
  "description": "Room umum untuk semua"
}
```

**Response `201 Created`:**
```json
{
  "message": "Room berhasil dibuat",
  "room": {
    "id": 1,
    "name": "General",
    "description": "Room umum untuk semua",
    "createdBy": 1,
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

**Response `409 Conflict`:**
```json
{ "error": "Nama room sudah digunakan" }
```

---

#### `GET /api/rooms/:id`
Ambil detail satu room. 🔒 Protected

**Response `200 OK`:**
```json
{
  "id": 1,
  "name": "General",
  "description": "Room umum untuk semua",
  "createdBy": 1,
  "members": [
    { "id": 1, "username": "john_doe", "avatar": null, "isOnline": true }
  ],
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

---

#### `POST /api/rooms/:id/join`
User bergabung ke room. 🔒 Protected

**Response `200 OK`:**
```json
{ "message": "Berhasil bergabung ke room General" }
```

**Response `400 Bad Request`:**
```json
{ "error": "Anda sudah bergabung di room ini" }
```

---

#### `DELETE /api/rooms/:id/leave`
User keluar dari room. 🔒 Protected

**Response `200 OK`:**
```json
{ "message": "Berhasil keluar dari room General" }
```

---

### 💬 Message Routes — `/api/rooms/:id/messages`

#### `GET /api/rooms/:id/messages`
Ambil riwayat pesan dalam room (pagination). 🔒 Protected

**Query Parameters:**
| Parameter | Tipe | Default | Keterangan |
|---|---|---|---|
| page | number | 1 | Halaman ke- |
| limit | number | 30 | Jumlah pesan per halaman |

**Response `200 OK`:**
```json
{
  "messages": [
    {
      "id": 10,
      "content": "Halo semua!",
      "createdAt": "2025-01-01T10:00:00.000Z",
      "user": {
        "id": 1,
        "username": "john_doe",
        "avatar": null
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 30,
    "total": 120,
    "totalPages": 4
  }
}
```

---

### ⚠️ Error Response Format (Global)

Semua error mengikuti format berikut:
```json
{
  "error": "Pesan error yang deskriptif",
  "code": "ERROR_CODE"  // opsional
}
```

| HTTP Status | Keterangan |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request (input tidak valid) |
| 401 | Unauthorized (token tidak ada/invalid) |
| 403 | Forbidden (tidak punya akses) |
| 404 | Not Found |
| 409 | Conflict (data duplikat) |
| 500 | Internal Server Error |

---

## WebSocket Events

### Koneksi
```javascript
// Client mengirim JWT saat koneksi
const socket = io("http://localhost:5000", {
  auth: { token: localStorage.getItem("token") }
});
```

---

### Events dari Client → Server

| Event | Payload | Keterangan |
|---|---|---|
| `join_room` | `{ roomId: number }` | User masuk ke room |
| `leave_room` | `{ roomId: number }` | User keluar dari room |
| `send_message` | `{ roomId: number, content: string }` | Kirim pesan ke room |
| `typing_start` | `{ roomId: number }` | Mulai mengetik |
| `typing_stop` | `{ roomId: number }` | Berhenti mengetik |

### Events dari Server → Client

| Event | Payload | Keterangan |
|---|---|---|
| `receive_message` | `{ id, content, user, roomId, createdAt }` | Pesan baru diterima |
| `user_joined` | `{ user: { id, username }, roomId }` | User lain bergabung |
| `user_left` | `{ user: { id, username }, roomId }` | User lain keluar |
| `user_typing` | `{ user: { id, username }, roomId }` | User sedang mengetik |
| `user_stop_typing` | `{ user: { id, username }, roomId }` | User berhenti mengetik |
| `online_users` | `{ roomId, users: [] }` | Update daftar user online |
| `error` | `{ message: string }` | Error dari server |

---

## Fitur Utama

| Fitur | Status | Prioritas |
|---|---|---|
| Registrasi & Login | - | High |
| JWT Authentication | - | High |
| Buat & Join Room | - | High |
| Kirim & Terima Pesan Real-time | - | High |
| Riwayat Pesan (dari DB) | - | High |
| Indikator Online/Offline | - | Medium |
| Indikator Typing | - | Medium |
| Notifikasi Pesan | - | Medium |
| Update Profil (username, avatar) | - | Medium |
| Responsive Design | - | Medium |
| Dark Mode | - | Low |
| Pencarian Pesan | - | Low |
| Upload Gambar di Pesan | - | Low |

---

## Checklist Progres

### Backend
- [ ] Setup project & dependencies
- [ ] Prisma schema & migrasi database
- [ ] Auth API (register, login, me)
- [ ] User API (update profil, online users)
- [ ] Room API (CRUD, join, leave)
- [ ] Message API (riwayat + pagination)
- [ ] Socket.IO server & event handlers
- [ ] Global error handling middleware

### Frontend
- [ ] Setup Vite + React + Tailwind
- [ ] Halaman Login & Register
- [ ] Protected Routes dengan React Router
- [ ] Zustand/Context auth store
- [ ] RoomList sidebar component
- [ ] ChatWindow & MessageBubble component
- [ ] MessageInput + tombol kirim
- [ ] Integrasi Socket.IO (hook `useSocket`)
- [ ] Indikator typing & online
- [ ] Responsive layout
- [ ] Toast notification

### DevOps / Finishing
- [ ] Environment variable production
- [ ] Prisma migrate deploy
- [ ] Deploy backend
- [ ] Deploy frontend
- [ ] README.md dengan screenshot

---

*Dokumen ini dibuat sebagai panduan pengerjaan project WES Chat App dan dapat diupdate seiring perkembangan project.*