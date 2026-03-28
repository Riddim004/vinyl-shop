# Technical Architecture Document (TAD) - musicOnline.com

## 1. System Architecture
The application follows a client-server architecture using the "react-express-ts" template structure.
- **Frontend**: React (SPA) with Tailwind CSS for styling. Handles UI and user interactions.
- **Backend**: Node.js with Express. Handles API requests, business logic, session management, and database interactions.
- **Database**: SQLite (local file `database.sqlite`). Selected for ease of setup and prototype requirements, fully SQL-compliant.

## 2. Tech Stack
- **Language**: TypeScript (Frontend & Backend)
- **Frontend Framework**: React
- **Backend Framework**: Express
- **Database**: SQLite3
- **ORM/Query Builder**: Better-SQLite3 or Sequelize (Plain SQL queries also acceptable to demonstrate "Native Code Ability"). We will use `better-sqlite3` for direct SQL control and performance.
- **Session Management**: `express-session` with a file or memory store.
- **Styling**: Tailwind CSS

## 3. Database Schema
### 3.1 Users Table (`users`)
- `id`: INTEGER PRIMARY KEY AUTOINCREMENT
- `username`: TEXT UNIQUE NOT NULL
- `password_hash`: TEXT NOT NULL
- `email`: TEXT UNIQUE NOT NULL
- `full_name`: TEXT
- `role`: TEXT DEFAULT 'user' ('user', 'admin')
- `created_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

### 3.2 Vinyls Table (`vinyls`)
- `id`: INTEGER PRIMARY KEY AUTOINCREMENT
- `user_id`: INTEGER NOT NULL (Foreign Key -> users.id)
- `title`: TEXT NOT NULL
- `artist`: TEXT NOT NULL
- `type`: TEXT NOT NULL ('Album', 'Single', 'EP')
- `genre`: TEXT
- `price`: REAL NOT NULL
- `description`: TEXT
- `image_url`: TEXT
- `status`: TEXT DEFAULT 'pending' ('pending', 'approved', 'rejected')
- `created_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

## 4. API Endpoints
### 4.1 Auth
- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Login user/admin.
- `POST /api/auth/logout`: Logout.
- `GET /api/auth/me`: Get current session info.

### 4.2 Vinyls
- `GET /api/vinyls`: Search and list approved vinyls (public).
- `GET /api/vinyls/:id`: Get details of a vinyl.
- `POST /api/vinyls`: Create a new vinyl (User only).
- `PUT /api/vinyls/:id`: Update a vinyl (Owner only).
- `DELETE /api/vinyls/:id`: Delete a vinyl (Owner only).

### 4.3 Admin
- `GET /api/admin/vinyls`: Get pending vinyls.
- `POST /api/admin/vinyls/:id/approve`: Approve a vinyl.
- `POST /api/admin/vinyls/:id/reject`: Reject a vinyl.

## 5. Security Measures
- **Input Validation**: Server-side validation for all inputs.
- **SQL Injection Prevention**: Use of parameterized queries in `better-sqlite3`.
- **XSS Prevention**: React escapes content by default; Backend sanitization for rich text if added.
- **Authentication**: `bcrypt` for password hashing.
- **Authorization**: Middleware to check roles and ownership.

## 6. Directory Structure
```
/
├── src/
│   ├── client/         # React Frontend
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── main.tsx
│   ├── server/         # Express Backend
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── db/
│   │   └── main.ts
├── package.json
└── tsconfig.json
```
