# ChatUp

**ChatUp** is a real-time, end-to-end encrypted (E2EE) messaging web application built with the MERN stack, Socket.io, and Web Push Notifications. Messages are encrypted on the client side using the native Web Crypto API (`ECDH` + `AES-GCM`), so your server and MongoDB database only ever store unreadable ciphertext.

---

## Features

- **Real-Time Messaging:** Instant 1-on-1 chat powered by **Socket.io** with live connection status indicators and unread message tracking.
- **End-to-End Encryption (E2EE):**
  - Client-side **ECDH (P-256)** key pair generation via `window.crypto.subtle`.
  - Shared **AES-GCM (256-bit)** secret key derivation in memory per conversation.
  - Unique 12-byte random IV (Initialization Vector) generated for every message.
  - Private keys are stored locally in the browser using **IndexedDB** and never sent to the server.
- **Web Push Notifications:**
  - Background push alerts (*"New message from @username"*) that work even when the tab or browser is closed using `web-push`, VAPID keys, and a Service Worker (`public/sw.js`).
  - Push payloads **never** include message content, preserving E2EE.
  - Subscriptions are persisted in MongoDB so they survive server restarts without requiring users to re-subscribe.
- **Google OAuth Authentication:** Secure sign-in via `@react-oauth/google` with JWT session management.
- **Multi-Device / Key Recovery Ready:** Supports optional passphrase-based encrypted private key backup (`PBKDF2` + `AES-GCM`) so users can restore their keys on new devices without overwriting their public key.

---

## Tech Stack

### Frontend
- **React** (with Vite)
- **React Router**
- **Axios** (with JWT interceptor)
- **Socket.io Client**
- **Web Crypto API** & **IndexedDB**
- **Service Worker API** (Web Push)
- **Tailwind CSS**, **Framer Motion (`motion/react`)**, **Lucide React**

### Backend
- **Node.js** & **Express**
- **MongoDB** & **Mongoose**
- **Socket.io**
- **JWT (`jsonwebtoken`)**
- **`web-push`** (VAPID)

---

## Project Structure

```text
ChatUp/
├── client/ (or frontend root)
│   ├── public/
│   │   └── sw.js                     # Service worker for Web Push notifications
│   ├── src/
│   │   ├── api/axios.jsx             # Axios instance with JWT auth header
│   │   ├── context/authContext.jsx   # Auth state, Socket lifecycle & push subscription
│   │   ├── crypto/
│   │   │   ├── crypto.js             # ECDH, AES-GCM & PBKDF2 helpers
│   │   │   └── keyStore.js           # IndexedDB private key storage
│   │   ├── socket/socket.js          # Socket.io client connection helper
│   │   ├── utils/pushNotifications.js # Browser push subscription helper
│   │   └── components/               # Login, ChatWindow, MessageInput, Avatar, etc.
│   └── .env
│
└── server/
    ├── src/
    │   ├── controllers/              # auth, user, message controllers
    │   ├── middlewares/              # JWT verification middleware
    │   ├── models/
    │   │   ├── user.model.js         # Stores publicKey & pushSubscriptions
    │   │   └── message.model.js      # Stores ciphertext, iv & isRead
    │   ├── routes/                   # API routes (/api/auth, /api/users, /api/messages)
    │   ├── socket/                   # Socket.io initialization & event handlers
    │   └── utils/webPush.js          # web-push VAPID configuration
    └── .env
```

---

## Environment Variables

### Backend (`server/.env`)
Generate your VAPID keys first by running:
```bash
npx web-push generate-vapid-keys
```

Then configure `server/.env`:
```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

# Keep these permanent so users never have to re-subscribe to notifications
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_SUBJECT=mailto:your-email@example.com
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:5001/api
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/your-username/chatup.git
cd chatup
```

### 2. Install & start the Backend
```bash
cd server
npm install
npm run dev
```

### 3. Install & start the Frontend
```bash
cd ../client   # or your frontend directory
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## How End-to-End Encryption Works

1. **Key Generation (First Login):** On first sign-in with Google, the browser generates an `ECDH (P-256)` key pair. The **public key** (exported as JWK) is uploaded to MongoDB via `PUT /api/users/public-key`, while the **private key** stays in **IndexedDB**.
2. **Shared Secret Derivation:** When you open a chat with another user, your browser combines your local private key with their MongoDB public key to derive a **256-bit AES-GCM shared key** in memory. Both users independently derive the exact same key.
3. **Sending & Receiving:**
   - Outgoing messages are encrypted into `{ ciphertext, iv }` before being emitted over Socket.io.
   - The server stores and relays `{ sender, receiver, ciphertext, iv }` without ever seeing plaintext.
   - Incoming messages and chat history are decrypted on the client side using the derived shared key.

---

## Important Notes

- **HTTPS Requirement:** The Web Crypto API (`window.crypto.subtle`) and Service Workers require a **secure context** (`https://` or `localhost`). When testing on mobile devices or deploying online, always use HTTPS (e.g., Vercel, Render, Railway, or an `ngrok` tunnel).
- **Same Account on Multiple Devices:** Because private keys live in IndexedDB, logging into the same account on a second device without restoring a backup passphrase will prevent that device from decrypting old messages. Use distinct accounts when testing E2EE locally, or enable the encrypted key backup flow.
- **Persistent Web Push:** Do **not** regenerate your VAPID keys or change your frontend URL/tunnel domain between restarts—doing so invalidates existing browser push subscriptions.
- **Google OAuth:** Make sure your frontend URL (e.g., `http://localhost:5173` or your deployed Vercel URL) is added to **Authorized JavaScript origins** in Google Cloud Console, and avoid opening the app inside in-app WebViews (like WhatsApp/Instagram).
