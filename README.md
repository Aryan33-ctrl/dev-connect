# DevConnect Blog (Node.js + Express + MongoDB + JWT + EJS)

A beginner-friendly fullstack developer blog application.

## Features

- User registration and login
- Password hashing with bcrypt
- JWT authentication stored in cookies
- User profile with editable bio
- Create, view, edit, and delete blog posts
- Ownership protection: users can only edit/delete their own posts
- EJS-rendered pages with a simple navbar and footer partial
- REST API endpoints for posts

## Folder Structure

src/
- config/
  - db.js
- controllers/
  - authController.js
  - userController.js
  - postController.js
- middlewares/
  - auth.js
- models/
  - User.js
  - Post.js
- public/
  - css/
    - styles.css
- routes/
  - auth.js
  - user.js
  - posts.js
- views/
  - partials/
    - navbar.ejs
    - footer.ejs
  - login.ejs
  - register.ejs
  - dashboard.ejs
  - create-post.ejs
  - post.ejs
  - profile.ejs
  - error.ejs
- app.js
- server.js

## API Endpoints

- POST /api/auth/register
- POST /api/auth/login
- GET /api/posts
- POST /api/posts
- PUT /api/posts/:id
- DELETE /api/posts/:id

## Setup and Run

1. Install dependencies

npm install

2. Create environment file

Copy .env.example to .env and update values:

PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/devconnect
JWT_SECRET=your_super_secret_jwt_key

3. Make sure MongoDB is running locally

4. Start in development mode

npm run dev

5. Open browser

http://localhost:3000

## Notes

- Authentication uses a cookie named token.
- In development, cookie secure is false. For production behind HTTPS, set secure true.
- Dashboard and post pages require login.
