# ✨ Fullstack Chat & Video Calling App ✨

A real-time chat and video calling application built for 1-on-1 and group conversations. Includes messaging, video/audio calls, screen sharing, and full user authentication. Perfect for social networking, language exchange, or collaborative platforms.

---

## 🌟 Key Features

### 1. Real-time Messaging
- ✅ **Text chat** with instant delivery
- ✅ **Typing indicators** to see when others are typing
- ✅ **Reactions** (like, emoji reactions) for messages
- ✅ **Message threading** and reply support
- ✅ **Read/unread** message indicators

### 2. Video & Audio Calls
- 📹 **1-on-1 calling**
- 🖥 **Screen sharing** during calls
- ⏺ **Optional call recording**
- 🔒 Secure connections using **Stream Video SDK**

### 3. Authentication & Security
- 🔐 **JWT-based authentication**
- 🚪 **Protected routes** for authenticated users
- 🗝 **Password hashing** and secure token storage
- 🧾 **Profile updates** save only the profile fields, never an email, a password or a friends list
- ⚡ **Logout functionality**

### 4. Social Features
- 🌍 Language exchange or global networking
- 👥 **Friend requests & management**
- 💌 Outgoing/incoming friend requests
- 🏆 **Recommended users** based on interactions

### 5. UI & Themes
- 🎨 **32 unique UI themes** with theme selector
- 🖥 **Fully responsive design** for mobile and desktop
- 🧩 Modern UI components with **TailwindCSS**

### 6. State Management & Data Fetching
- 🧠 **Zustand** for global state management
- ⚡ **TanStack Query** for fetching and caching server data
- Optimistic updates and error handling for smoother UX

### 7. Backend & API
- 🏗 Built with **Express.js** and **MongoDB**
- 🔄 REST API for authentication, users, and messaging
- 💬 **Stream API** for real-time chat & video
- 📊 Structured error handling and logging

### 8. Performance & Reliability
- 🚀 Fast client-server communication
- 🔄 Automatic reconnection for video calls
- 📂 **File upload support** for images and media
- ⚠ Graceful handling of errors and network issues

---

🚀 Live Demo
Backend API: https://streamify-n8va.onrender.com

---

## 🧪 Environment Setup

### Backend (`/backend`)

Copy the example file and fill in your own values:

```bash
cp backend/.env.example backend/.env
```

| Name | Value |
|------|-------|
| `PORT` | Port for the API, for example `5001` |
| `MONGO_URL` | MongoDB connection string |
| `STREAM_API_KEY` | Stream app key |
| `STREAM_API_SECRET` | Stream app secret |
| `JWT_SECRET_KEY` | A long random string used to sign login tokens |
| `NODE_ENV` | `development` locally, `production` when deployed |

`.env` files are ignored by git. Keep real values out of the repository and set them in your host's environment settings when deploying.

### Frontend (`/frontend`)

Create a `.env` file in the frontend directory:

```env
VITE_STREAM_API_KEY=????
```

---

## 🔧 Installation & Running

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the frontend.

---

## 📏 Measurements

**Recommended users response.** Run with `cd backend && npm run bench`. Synthetic users, no database, Node 24. "Before" is every user document in one response; "after" is the first page of 20 public profiles.

| Users | Before | After (first page) |
|-------|--------|--------------------|
| 20 | 11,917 bytes | 5,903 bytes |
| 100 | 59,517 bytes | 5,902 bytes |
| 1,000 | 596,817 bytes | 5,902 bytes |

**Initial JavaScript.** `cd frontend && npx vite build` (Vite 7.1.12), entry chunk before and after loading the chat and call pages on demand: 2,192.06 kB (634.07 kB gzip) to 349.71 kB (111.40 kB gzip). The chat and call pages now download their code when first opened.

---

## 🛠 Tech Stack

### Frontend
- **React** - UI library
- **TailwindCSS** - Styling
- **React Router** - Navigation
- **Stream Chat & Video SDK** - Real-time chat and video
- **TanStack Query** - Data fetching and caching
- **Zustand** - State management

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **JWT** - Authentication
- **Stream API** - Real-time communication

### Deployment
- **Frontend**: Vercel, Netlify
- **Backend**: Render, Heroku

---

## ⚡ Additional Features

- 🔗 Custom call links for private video calls
- 👤 Avatar support and profile pictures
- 🌙 Dark mode and multiple themes
- 📈 Optimized for scalability and real-time interactions
- 🤖 Easy integration for chat bots or language translation features

---

## 📝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a new branch**
   ```bash
   git checkout -b feature/YourFeature
   ```
3. **Make your changes**
4. **Commit your changes**
   ```bash
   git commit -m "Add some feature"
   ```
5. **Push to the branch**
   ```bash
   git push origin feature/YourFeature
   ```
6. **Open a Pull Request**

---
