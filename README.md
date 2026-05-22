# WES Chat App

> **Real-time Chat Application** — Express + React.js + Tailwind CSS + Prisma + SQLite + Socket.IO

WES Chat App adalah aplikasi chat real-time berbasis web yang memungkinkan pengguna melakukan percakapan langsung melalui WebSocket. Project ini mencakup autentikasi JWT, manajemen room chat, pengiriman pesan real-time, serta riwayat percakapan yang tersimpan di database.

---

## ✨ Fitur

| Fitur | Status |
|---|---|
| Registrasi & Login (JWT Auth) | ✅ |
| Buat & Join Room Chat | ✅ |
| Kirim & Terima Pesan Real-time (Socket.IO) | ✅ |
| Riwayat Pesan (persisten di SQLite) | ✅ |
| Indikator Online/Offline | ✅ |
| Indikator Typing | ✅ |
| Notifikasi User Join/Leave Room | ✅ |
| Update Profil (Username, Avatar) | ✅ |
| Responsive Design (Mobile Friendly) | ✅ |
| Dark Mode | ✅ |
| Toast Notification | ✅ |
| Auto-scroll ke Pesan Terbaru | ✅ |
| Loading Skeleton | ✅ |
| Documentasi API (Swagger) | ✅ |
| Unit & Integration Tests (106 tests) | ✅ |

---

## 🛠 Tech Stack

| Layer | Teknologi |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Zustand, Axios, Socket.IO Client |
| **Backend** | Node.js, Express, Socket.IO, Prisma ORM, JWT, bcrypt |
| **Database** | SQLite |
| **Testing** | Jest, Supertest |
| **Dev Tools** | Nodemon, ESLint |

---

## 🚀 Cara Menjalankan Lokal

### Prerequisites
- Node.js >= 18
- Git

### 1. Clone repositori
```bash
git clone https://github.com/username/wes-chat-app.git
cd wes-chat-app
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env .env.local   # optional, sesuaikan jika perlu
npx prisma migrate dev --name init
npm run dev
```
Server akan berjalan di `http://localhost:5000`

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend akan berjalan di `http://localhost:5173`

### 4. Buka Aplikasi
- Buka `http://localhost:5173` di browser
- Register akun baru, buat room, dan mulai chatting!

---

## 📚 Dokumentasi API (Swagger)

Setelah backend berjalan, buka:
```
http://localhost:5000/api-docs/
```
Endpoint yang tersedia:

| Method | Endpoint | Deskripsi |
|---|---|---|
| POST | `/api/auth/register` | Registrasi pengguna baru |
| POST | `/api/auth/login` | Login pengguna |
| GET | `/api/auth/me` | Data pengguna yang login |
| PUT | `/api/users/me` | Update profil |
| GET | `/api/users/online` | Daftar user online |
| GET | `/api/rooms` | Semua room tersedia |
| POST | `/api/rooms` | Buat room baru |
| GET | `/api/rooms/:id` | Detail room + member |
| POST | `/api/rooms/:id/join` | Join room |
| DELETE | `/api/rooms/:id/leave` | Keluar room |
| GET | `/api/rooms/:id/messages` | Riwayat pesan (pagination) |

### WebSocket Events

| Event | Arah | Deskripsi |
|---|---|---|
| `join_room` | Client → Server | Masuk ke room |
| `leave_room` | Client → Server | Keluar dari room |
| `send_message` | Client → Server | Kirim pesan |
| `typing_start/stop` | Client → Server | Indikator mengetik |
| `receive_message` | Server → Client | Pesan baru |
| `user_joined` | Server → Client | User masuk room |
| `user_left` | Server → Client | User keluar room |
| `user_typing` | Server → Client | User mengetik |
| `online_users` | Server → Client | Daftar user online |

---

## 🧪 Testing

```bash
cd backend
npm test
```
Menjalankan **106 tests** (integration + unit):

```
Test Suites: 8 passed, 8 total
Tests:       106 passed, 106 total
```

---

## 🌐 Deployment

### Backend → Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

1. Buat akun di [Render](https://render.com) (free tier, no credit card required)
2. Klik **New +** → **Web Service**
3. Hubungkan GitHub repo
4. Pilih branch `main`
5. Render akan otomatis mendeteksi `render.yaml`
6. Atau manual:
   - **Name**: `wes-chat-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy`
   - **Start Command**: `npm start`
7. Tambahkan environment variable di dashboard Render:
   - `JWT_SECRET`: (generate random string)
   - `CLIENT_URL`: `https://namaproject.vercel.app`
   - `NODE_ENV`: `production`

Backend akan tersedia di `https://namaproject.onrender.com`

> ⚠️ Render free tier akan tidur setelah 15 menit idle. Butuh ~30 detik untuk bangun saat diakses pertama kali.

### Frontend → Vercel

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Buat akun di [Vercel](https://vercel.com) (free, no credit card required)
2. Klik **Add New** → **Project**
3. Import GitHub repo
4. Pilih direktori `frontend` sebagai root project
5. **Environment Variables**:
   - `VITE_API_URL`: `https://namaproject.onrender.com/api`
6. Deploy!

Frontend akan tersedia di `https://namaproject.vercel.app`

---

## 📁 Struktur Folder

```
wes-chat-app/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── socket/
│   │   ├── swagger/
│   │   └── utils/
│   ├── prisma/
│   ├── tests/
│   │   ├── integration.test.js
│   │   └── unit/
│   ├── .env
│   ├── package.json
│   └── render.yaml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
│   ├── .env.production
│   ├── package.json
│   └── vercel.json
├── .gitignore
└── README.md
```

---

## 📸 Screenshots

> *Tambahkan screenshot aplikasi di sini*

---

## 📄 Lisensi

MIT
