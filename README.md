# 🚀 Express + Firestore Auth Backend

A production-ready REST API built with **Node.js**, **Express.js**, **Firestore**, and **JWT authentication**.

---

## 📋 Tech Stack

| Tool | Purpose |
|------|---------|
| Express.js | Web framework |
| Firebase Admin SDK | Firestore database |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| express-validator | Request validation |
| dotenv | Environment variables |
| morgan | HTTP request logging |
| cors | Cross-Origin Resource Sharing |
| nodemon | Dev auto-reload |

---

## 📁 Folder Structure

```
backend/
├── src/
│   ├── controllers/
│   │   └── authController.js     # Business logic for auth
│   ├── routes/
│   │   └── authRoutes.js         # Route definitions
│   ├── middleware/
│   │   ├── auth.js               # JWT protect middleware
│   │   ├── validate.js           # Input validation rules
│   │   └── errorHandler.js       # Global error handling
│   ├── config/
│   │   └── jwt.js                # JWT sign/verify helpers
│   ├── firebase/
│   │   └── firestore.js          # Firebase Admin initialization
│   ├── utils/
│   │   └── response.js           # Standardized response helpers
│   └── app.js                    # Express app setup
├── server.js                     # Entry point
├── package.json
├── nodemon.json
├── .env.example
└── README.md
```

---

## ⚙️ Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----\n"
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 3. Set up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (or use an existing one)
3. Enable **Firestore Database** (in production or test mode)
4. Go to **Project Settings → Service Accounts**
5. Click **Generate new private key** and download the JSON file
6. Copy the values into your `.env` file:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`

> ⚠️ When pasting `private_key` into `.env`, wrap it in double quotes and keep the `\n` escape sequences.

### 4. Start the development server

```bash
npm run dev
```

The server will start at `http://localhost:5000`

### 5. Run in production

```bash
npm start
```

---

## 🔌 API Endpoints

### Base URL
```
http://localhost:5000
```

### Health Check
```
GET /health
```

---

### 🔐 Auth Endpoints

#### Register
```
POST /api/auth/register
```

**Request Body:**
```json
{
  "fullname": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "abc123",
    "fullname": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

#### Login
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "abc123",
    "fullname": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

#### Get Profile (Protected)
```
GET /api/auth/profile
Authorization: Bearer <your_jwt_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully.",
  "user": {
    "id": "abc123",
    "fullname": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 🧪 Testing with Postman

### Step-by-step Postman guide

1. **Create a new Postman Collection** called `Auth API`

2. **Register a user:**
   - Method: `POST`
   - URL: `http://localhost:5000/api/auth/register`
   - Body → raw → JSON:
     ```json
     {
       "fullname": "John Doe",
       "email": "john@example.com",
       "password": "password123"
     }
     ```
   - Copy the `token` from the response

3. **Login:**
   - Method: `POST`
   - URL: `http://localhost:5000/api/auth/login`
   - Body → raw → JSON:
     ```json
     {
       "email": "john@example.com",
       "password": "password123"
     }
     ```

4. **Get Profile:**
   - Method: `GET`
   - URL: `http://localhost:5000/api/auth/profile`
   - Headers → Add:
     ```
     Authorization: Bearer <paste_token_here>
     ```

### Auto-save token with Postman scripts

In your **Login** request, go to **Tests** tab and add:
```javascript
const json = pm.response.json();
if (json.token) {
  pm.environment.set("token", json.token);
}
```

Then use `{{token}}` in your Authorization header.

---

## 🛡️ Security Features

- Passwords hashed with **bcryptjs** (12 salt rounds)
- JWT tokens signed with a secret key, expire in 7 days
- Sensitive data excluded from all API responses
- Rate-friendly validation errors with field-level feedback
- CORS restricted to configured origins
- Request body size limited to 10kb

---

## 🗃️ Firestore Schema

**Collection:** `users`

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Document ID (auto-generated) |
| `fullname` | string | User's full name |
| `email` | string | User's email (unique) |
| `password` | string | bcrypt hashed password |
| `createdAt` | string | ISO timestamp |
| `updatedAt` | string | ISO timestamp |

---

## 🐛 Common Issues

### `FIREBASE_PRIVATE_KEY` formatting error
Make sure the key is wrapped in double quotes and uses `\n` for newlines in `.env`.

### Port already in use
Change `PORT` in your `.env` file or kill the process using that port.

### CORS errors from frontend
Add your frontend origin to `ALLOWED_ORIGINS` in `.env`.
