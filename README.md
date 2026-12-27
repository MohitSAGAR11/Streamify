# ✨ Fullstack Chat & Video Calling App ✨

Streamify is a web app for language learners. You create a profile with your native language and the language you are learning. Then you find other learners, send them friend requests, chat with them and call them.

The browser talks to an Express API with a login cookie. MongoDB stores the accounts, friendships and friend requests. For chat and calls the API signs a [Stream](https://getstream.io) token for the user, and the browser connects to Stream with it. Messages are stored by Stream, not in MongoDB.

---

## 🌟 Key Features

### 1. Real-time Messaging
- ✅ **Text chat** between two people. New messages appear without a reload
- ✅ **Typing indicators** to see when the other person is typing
- ✅ **Reactions** (like, emoji reactions) for messages
- ✅ **Message threading** and reply support
- ✅ **Read/unread** message indicators
- 📂 **File upload support** for images and other files

These features come from Stream's chat components. They follow the settings of the `messaging` channel type in your Stream app.

### 2. Video & Audio Calls
- 📹 **1-on-1 calling** from a chat. The call button sends a link into the chat, and both people join by opening it
- 🖥 **Screen sharing** during calls
- ⏺ **Optional call recording**, if your Stream app allows it
- 🔒 Calls run on the **Stream Video SDK**. Each user joins with a token signed by the backend

### 3. Authentication & Security
- 🔐 **JWT-based authentication**. A login lasts 7 days and is kept in an HTTP-only cookie
- 🚪 **Protected routes** for signed-in users, in the API and in the pages
- 🗝 **Password hashing** with bcrypt. API answers never contain a password hash
- 🧾 **Profile updates** save only the profile fields, never an email, a password or a friends list
- **Login and signup** accept only text, so a request can't send a database query in place of an email. A password needs at least 6 characters
- ⚡ **Logout functionality**

### 4. Social Features
- 👥 **Friend requests**: send one, or accept one on the notifications page
- 💌 The notifications page shows who sent you a request and who accepted yours
- 🏆 **Recommended users**: everyone who finished their profile, except you and your friends. You see 20 people at a time and can load more
- 🌍 Each profile shows a name, a place, a short bio, the native language and the language the person is learning. There are 14 languages to choose from

### 5. UI & Themes
- 🎨 **32 UI themes** with a theme selector. Your choice is saved in the browser
- 🖥 **Responsive layout** for mobile and desktop
- 🧩 UI components with **TailwindCSS** and **daisyUI**

### 6. State Management & Data Fetching
- 🧠 **Zustand** for the chosen theme
- ⚡ **TanStack Query** for fetching and caching server data. Lists refresh after you send or accept a request

### 7. Backend & API
- 🏗 Built with **Express.js** and **MongoDB**
- 🔄 REST API for accounts, friends and Stream tokens, listed under [API](#api)
- 💬 **Stream API** for real-time chat & video
- 📊 Errors come with a status code and a JSON `message`

### 8. Performance & Reliability
- 🚀 The list of people sends 20 short public profiles at a time, not every full user record
- The chat and call pages download their code when you first open them
- 🔄 Automatic reconnection for video calls, done by Stream's SDK
- ⚠ A message appears if a chat or a call can't connect

---

## 🧪 Environment Setup

You need Node.js (20.19+ or 22.12+), a MongoDB database and a Stream account.

### Backend (`/backend`)

Copy the example file and fill in your own values:

```bash
cp backend/.env.example backend/.env
```

| Name | Value |
|------|-------|
| `PORT` | Port for the API. Use `5001` for local development, because the frontend calls that port |
| `MONGO_URL` | MongoDB connection string |
| `STREAM_API_KEY` | Stream app key |
| `STREAM_API_SECRET` | Stream app secret |
| `JWT_SECRET_KEY` | A long random string used to sign login tokens |
| `NODE_ENV` | `development` locally, `production` when deployed |

None of them has a default value. `.env` files are ignored by git. Keep real values out of the repository and set them in your host's environment settings when deploying.

### Frontend (`/frontend`)

Create a `.env` file in the frontend directory. Use the same key as `STREAM_API_KEY` in the backend:

```env
VITE_STREAM_API_KEY=<your-stream-api-key>
```

This key becomes part of the page, so everyone can see it. Never put the Stream secret here.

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

### Production

In production one server runs both parts. Run this in the main folder:

```bash
npm run build     # installs both parts and builds the frontend
npm start         # starts the backend
```

With `NODE_ENV=production` the backend also serves the built frontend, and browsers send the login cookie only over HTTPS. The frontend calls the API on its own address, so both parts have to share one address.

Set `VITE_STREAM_API_KEY` before the build. Don't set `NODE_ENV=production` for the build itself, because npm then leaves out the build tools.

### Tests

```bash
cd backend
npm test
```

There are 19 tests for signup, login, onboarding, friend requests and the list of people. They need no database, no keys and no network. Node counts 20, because it also counts a helper file in the `test` folder. The frontend has no tests.

---

## API

Every path except signup, login and logout needs the login cookie. Without it the answer is `401`.

| Method | Path | What it does | Answers |
|--------|------|--------------|---------|
| POST | `/api/auth/signup` | Creates an account from `fullName`, `email` and `password` and logs in | `201`, `400` |
| POST | `/api/auth/login` | Logs in with `email` and `password` | `200`, `400`, `401` |
| PUT | `/api/auth/logout` | Clears the login cookie | `200` |
| GET | `/api/auth/me` | Returns your own account | `200` |
| POST | `/api/auth/onboard` | Saves the profile: `fullName`, `bio`, `nativeLanguage`, `learningLanguage`, `location` and, if you like, `profilePic` | `200`, `400` with `missingFields` |
| GET | `/api/users?page=1&limit=20` | Returns people you can add. `limit` can be up to 50. `hasMore` tells if there is another page | `200`, `400` |
| GET | `/api/users/friends` | Returns your friends | `200` |
| POST | `/api/users/friend-request/:id` | Sends a request to the user with this id | `201`, `400`, `404` |
| PUT | `/api/users/friend-request/:id/accept` | Accepts the request with this id, if it was sent to you | `200`, `403`, `404` |
| GET | `/api/users/friend-requests` | Returns requests waiting for you, and your requests that were accepted | `200` |
| GET | `/api/users/outgoing-friend-requests` | Returns your requests that are still open | `200` |
| GET | `/api/chat/token` | Returns a Stream token for chat and calls | `200` |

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
- **Vite** - Development server and build
- **TailwindCSS** and **daisyUI** - Styling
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
- One Node.js server for the API and the built frontend, see [Production](#production)

---

## ⚡ Additional Features

- 🔗 Every chat has its own call link
- 👤 You get a random profile picture at signup, and can pick another random one while you fill in your profile
- 🌙 Dark mode and multiple themes

---

## Known Limits

- Chats are between two people. There are no group chats.
- You fill in the profile once, after signup. There is no page to change it later.
- You can't decline a friend request or remove a friend.
- Recommended users are listed in the order they signed up. They are not matched by language.
- The app shows the Message button only for friends, but the server does not check that two people are friends. It also does not check who opens a call link.
- The separate Friends page is not finished. Its Chat and Call buttons do nothing yet, and it can't load the list by itself with `npm run dev`. Use the friend cards on the home page.
- There is no email check, no password reset and no limit on login attempts.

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
