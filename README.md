# 🚀 TaskFlow – Team Task Manager

A full-stack web app with role-based access control (Admin/Member) for managing projects and tasks.

## Tech Stack
- **Frontend**: HTML, CSS, Vanilla JS
- **Backend**: Node.js + Express
- **Database**: PostgreSQL + Sequelize ORM
- **Auth**: JWT (JSON Web Tokens)
- **Deploy**: Railway

---

## Features
- ✅ Auth: Signup / Login (first user = Admin automatically)
- ✅ Projects: Create, edit, delete, manage members
- ✅ Tasks: Kanban board + list view, filters by status/priority/project
- ✅ Dashboard: Stats (total, in-progress, done, overdue)
- ✅ RBAC: Admins manage everything; Members see only assigned tasks
- ✅ Users panel (Admin only): Change roles, delete users

---

## Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Setup

```bash
# Clone the repo
git clone <your-repo-url>
cd team-task-manager

# Install backend dependencies
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env and add your DATABASE_URL and JWT_SECRET

# Start the server
npm run dev
```

Open `http://localhost:5000` in your browser.

---

## Deploy to Railway

1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add a **PostgreSQL** plugin in Railway dashboard
4. Set environment variables:
   ```
   DATABASE_URL  → (auto-filled by Railway PostgreSQL plugin)
   JWT_SECRET    → any_long_random_string
   NODE_ENV      → production
   ```
5. Railway auto-detects and deploys. Your app goes live!

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | — | Register user |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | ✅ | Current user |
| GET | /api/projects | ✅ | List projects |
| POST | /api/projects | ✅ | Create project |
| PUT | /api/projects/:id | ✅ | Update project |
| DELETE | /api/projects/:id | ✅ | Delete project |
| POST | /api/projects/:id/members | ✅ | Add member |
| DELETE | /api/projects/:id/members/:uid | ✅ | Remove member |
| GET | /api/tasks | ✅ | List tasks |
| GET | /api/tasks/stats | ✅ | Dashboard stats |
| GET | /api/tasks/overdue | ✅ | Overdue tasks |
| POST | /api/tasks | ✅ | Create task |
| PUT | /api/tasks/:id | ✅ | Update task |
| DELETE | /api/tasks/:id | ✅ | Delete task |
| GET | /api/users | ✅ Admin | List users |
| PATCH | /api/users/:id/role | ✅ Admin | Change role |
| DELETE | /api/users/:id | ✅ Admin | Delete user |

---

## Project Structure

```
team-task-manager/
├── backend/
│   ├── app.js              # Entry point
│   ├── config/database.js  # Sequelize config
│   ├── models/             # User, Project, Task, ProjectMember
│   ├── controllers/        # auth, project, task, user
│   ├── middleware/auth.js  # JWT + RBAC
│   └── routes/index.js     # All routes
├── frontend/
│   ├── css/style.css       # Complete UI styles
│   ├── js/utils.js         # Shared API, Auth, Toast helpers
│   ├── pages/
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── dashboard.html
│   │   ├── projects.html
│   │   ├── tasks.html
│   │   └── users.html
│   └── index.html          # Redirect to login
├── railway.toml
├── package.json
└── README.md
```
