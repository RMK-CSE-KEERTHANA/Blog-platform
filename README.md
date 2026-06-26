# Inkwell — Blog Platform with Comments

A full-stack blogging platform with user authentication, post CRUD, and a comment system.

**Stack:** Plain HTML / CSS / vanilla JS (frontend) · Node.js · Express · MongoDB (Mongoose) · JWT Auth (backend)

The frontend is a single `index.html` page (no build step, no framework) that talks to the
Express REST API. Express serves the HTML/CSS/JS directly, so you only need to run **one
server** and open **one URL**.

> Note: an earlier React (Vite) version of the frontend also exists in `frontend/` for reference,
> but it is not required — `backend/public/` is the version wired up and meant to be used.

---

## Project Structure

```
blog-platform/
├── backend/
│   ├── public/                # ← the plain HTML/CSS/JS frontend (served by Express)
│   │   ├── index.html         # single page, view-switching via hash router
│   │   ├── css/style.css
│   │   └── js/
│   │       ├── api.js         # fetch wrapper, attaches JWT to requests
│   │       ├── auth.js        # current-user state, login/register/logout
│   │       ├── render.js      # HTML-building helper functions
│   │       └── app.js         # hash router + view controller + event wiring
│   ├── src/
│   │   ├── config/db.js       # MongoDB connection
│   │   ├── models/            # User, Post, Comment (Mongoose schemas)
│   │   ├── controllers/       # Business logic
│   │   ├── routes/            # API route definitions
│   │   ├── middleware/        # auth (JWT) + error handling
│   │   ├── app.js             # Express app setup (API + static file serving)
│   │   └── server.js          # Entry point
│   ├── .env.example
│   └── package.json
└── frontend/                  # (optional) React/Vite version, not required to run the app
```

## Features

- **Auth**: Register/login with bcrypt-hashed passwords + JWT tokens (7-day expiry). Token stored in `localStorage`, attached automatically to API requests.
- **Posts**: Create, read, update, delete. Only the post's author can edit/delete it. Pagination + full-text search (title/content) on the feed.
- **Comments**: Create, read, update, delete, nested under each post. Only the comment's author can edit/delete it. Deleting a post cascades and deletes its comments.
- **Security**: Passwords hashed with bcrypt, protected routes verify JWT server-side (not just hidden in the UI), ownership checks happen on the backend for every mutate request.
- **Frontend routing**: a tiny hash router (`#/`, `#/login`, `#/posts/:id`, etc.) swaps between view sections in `index.html` — no page reloads, no build tooling.

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongodb://localhost:27017`) or a MongoDB Atlas connection string

## Setup & Run

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGO_URI and a real JWT_SECRET
npm install
npm run dev
```

Open **`http://localhost:5000`** in your browser — that's it. The same Express server serves
both the API (`/api/...`) and the HTML/CSS/JS frontend (everything else).

There is no separate frontend server or build step to run.

## How to get access (sign up, there's no preset account)

1. Go to `http://localhost:5000`
2. Click **Sign up**, enter any username (3+ chars), any email-looking string, and a password (6+ chars)
3. You're logged in immediately — click **Write a post** to test post creation, then open the post to test comments, editing, and deleting

## API Reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint                       | Auth required | Description                  |
|--------|---------------------------------|----------------|-------------------------------|
| POST   | `/auth/register`                | No             | Create an account             |
| POST   | `/auth/login`                   | No             | Log in, get JWT               |
| GET    | `/auth/me`                      | Yes            | Get current user              |
| GET    | `/posts?page=&limit=&search=`   | No             | List posts (paginated)        |
| GET    | `/posts/:id`                    | No             | Get single post               |
| POST   | `/posts`                        | Yes            | Create post                   |
| PUT    | `/posts/:id`                    | Yes (owner)    | Update post                   |
| DELETE | `/posts/:id`                    | Yes (owner)    | Delete post (+ its comments)  |
| GET    | `/posts/:postId/comments`       | No             | List comments on a post       |
| POST   | `/posts/:postId/comments`       | Yes            | Add a comment                 |
| PUT    | `/comments/:id`                 | Yes (owner)    | Edit a comment                |
| DELETE | `/comments/:id`                 | Yes (owner)    | Delete a comment              |

All authenticated requests need header: `Authorization: Bearer <token>`

## Notes for submission / demo

- This was built and verified in a sandboxed environment without internet access, so dependencies
  could not be live-installed and the app could not be booted end-to-end here. Every file was
  syntax-checked individually (Node's parser for backend JS, Python's HTML parser for markup), and
  the ID/event wiring between `index.html`, `render.js`, and `app.js` was cross-checked line by
  line to make sure nothing references an element that doesn't exist. Run `npm install` in
  `backend/` on your machine — it's a standard Express setup with no surprises.
- If you'd like, this can be extended with image uploads for posts, likes, or user profile pages — let me know which would help most for your submission.

