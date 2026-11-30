# Task Management System – MERN Stack

A modern, full-stack productivity application built using the MERN stack (MongoDB, Express.js, React.js, and Node.js). The application helps users organize daily activities, manage tasks, create reminders, and maintain personal notes through an intuitive and responsive user interface.

## Introduction

The Task Management System provides a centralized platform for managing everyday activities and improving personal productivity.

Users can create tasks with priorities and deadlines, maintain to-do lists, save important notes, and track their progress through an interactive dashboard. The application also includes calendar integration, deadline reminders, authentication, productivity analytics, and light and dark themes.

## Features

### 1. User Authentication

- User registration and login.
- Secure password hashing using bcrypt.
- Google Authentication using Firebase Authentication.
- Firebase Admin SDK for backend token verification.
- GitHub OAuth authentication.
- Session-based authentication using Passport.js.
- Forgot password and password reset functionality.
- Protected application routes.

### 2. Dashboard

- Personalized dashboard with quick access to Notes, Todos, and Tasks.
- Overview of task progress and productivity.
- Task completion and pending task statistics.
- Task status and priority analytics.
- Weekly productivity overview.
- Upcoming deadlines and task summaries.
- Productivity insights.

### 3. Task Management

- Create and delete tasks.
- Assign priorities to tasks.
- Set deadlines and specific times.
- Configure reminders before deadlines.
- Mark tasks as completed.
- Separate current and completed tasks.
- Search and manage tasks.

### 4. Task Calendar

- Interactive calendar for viewing scheduled tasks.
- Identify dates containing scheduled tasks.
- Select a date to view its associated tasks.
- View daily task schedules and deadlines.

### 5. Notifications and Reminders

- Browser notification support.
- Notifications for upcoming task deadlines.
- Configurable reminder intervals.
- Notification indicator and in-app notification panel.

*Note: Browser notifications require user permission. Reminder checks operate while the application is running.*

### 6. To-Do List

- Create and manage daily reminders.
- Mark reminders as completed.
- Delete unwanted reminders.
- Search and filter to-do items.
- Track completed and pending reminders.

### 7. Notes Management

- Create personal notes with titles.
- Add and edit note content.
- Save note changes to the database.
- Delete unwanted notes.
- Search notes by title.
- View note creation date and time.

### 8. User Interface and Themes

- Modern and responsive user interface.
- Redesigned dashboard and navigation.
- Light mode and dark mode.
- Consistent color palette and improved text contrast.
- Interactive hover effects and scroll animations.
- Scrollable pages for easier navigation.

---

## Technologies Used

### Frontend

- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Router
- Firebase Authentication
- Material UI
- Recharts
- React Icons
- React Toastify
- AOS (Animate On Scroll)

### Backend

- Node.js
- Express.js
- Passport.js
- Passport Local Strategy
- Passport GitHub OAuth
- Firebase Admin SDK
- bcrypt
- Express Session
- Nodemailer
- JSON Web Token (JWT)

### Database

- MongoDB
- Mongoose
- MongoDB Atlas

### Development Tools

- Visual Studio Code
- Git
- GitHub
- npm
- Postman

### Deployment

- Render

---

## Project Structure

```text
Task-Management-System/
│
├── BackEnd/
│   ├── Models/
│   ├── Routes/
│   ├── firebaseAdmin.js
│   ├── index.js
│   ├── passport.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env
│
├── FrontEnd/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── styles/
│   │   │   └── ...
│   │   ├── firebase.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env
│
├── assets/
│   ├── login.png
│   ├── dashboard.png
│   ├── tasks.png
│   ├── calendar.png
│   ├── notes.png
│   ├── todos.png
│   └── dark-mode.png
│
├── README.md
└── .gitignore
```

*Note: The Firebase service account JSON file is stored locally in the backend directory and is excluded from GitHub for security.*

*The structure provides a simplified overview of the project.*

---

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (v22.x recommended)
- npm
- [MongoDB Atlas](https://www.mongodb.com/atlas) account or a local MongoDB instance
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)
- A Firebase project

Check the installed versions:

```bash
node --version
npm --version
```

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd Task-Management-System
```

### 2. Firebase Configuration

Firebase Authentication is used for Google sign-in.

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Create a Firebase project.
3. Register a Web application.
4. Open Authentication under Build.
5. Enable the Google sign-in provider.
6. Configure the authorized domains for local and deployed applications.

#### Frontend Firebase Setup

The Firebase configuration is maintained in:

```text
FrontEnd/src/firebase.js
```

Install Firebase in the frontend:

```bash
cd FrontEnd
npm install firebase
```

Configure the Firebase Web SDK using the configuration generated for your registered Firebase Web application.

#### Backend Firebase Setup

The Firebase Admin SDK verifies the ID tokens received from the frontend.

Install the Firebase Admin SDK:

```bash
cd BackEnd
npm install firebase-admin
```

Generate a private key from:

Firebase Console → Project Settings → Service Accounts → Firebase Admin SDK → Generate New Private Key.

Store the downloaded service account JSON file locally inside the `BackEnd` directory as:

```text
firebase-service-account.json
```

The backend initializes Firebase Admin using this credential.

**Important:** Never commit the service account JSON file to GitHub. It must remain excluded through `.gitignore`.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd BackEnd
npm install
```

Create a `.env` file inside the `BackEnd` directory and configure the following variables:

```env
MONGO_URL=your_mongodb_connection_string

SESSION_SECRET=your_session_secret
JWT_SECRET_KEY=your_jwt_secret

FRONTEND_DOMAIN=http://localhost:3000

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

NODE_ENV=development
```

The Firebase service account is loaded from the local JSON file during development.

Replace the placeholder values with your actual configuration.

Start the backend server:

```bash
npm start
```

Backend URL:

```text
http://localhost:8080
```

### 4. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd FrontEnd
npm install
```

Create a `.env` file inside the `FrontEnd` directory:

```env
REACT_APP_API_URL=http://localhost:8080
```

Start the frontend:

```bash
npm start
```

Frontend URL:

```text
http://localhost:3000
```

The application should now be accessible through your browser.

---

## Authentication Configuration

### Google Authentication using Firebase

Google sign-in is implemented using Firebase Authentication.

Authentication flow:

1. The user selects the Google sign-in option in the React application.
2. Firebase Authentication handles Google account sign-in.
3. The frontend obtains a Firebase ID token.
4. The token is sent to the Express backend through the `/firebase-login` endpoint.
5. Firebase Admin SDK verifies the ID token.
6. The backend finds or creates the corresponding user in MongoDB.
7. Passport.js establishes the application session.
8. The authenticated user can access protected application routes.

Firebase configuration:

- Google provider enabled in Firebase Authentication.
- Local and deployed frontend domains added to authorized domains.
- Firebase Admin SDK configured in the backend.

### GitHub OAuth

Create an OAuth application through [GitHub Developer Settings](https://github.com/settings/developers).

Configure the development callback URL:

```text
http://localhost:8080/github/callback
```

Add the corresponding GitHub client ID and client secret to the backend `.env` file.

### Email and Password Authentication

The application also supports traditional email and password authentication.

- User registration through the Express backend.
- Password hashing using bcrypt.
- Login authentication using Passport Local Strategy.
- Session-based access to protected routes.
- Forgot password and password reset functionality.

---

## Database

MongoDB is used to store application data, including:

- User account information.
- Tasks and completion status.
- Task priorities and deadlines.
- Reminder configurations.
- To-do items.
- Personal notes.

Mongoose is used for database connectivity and schema management.

---

## Deployment

The application is deployed using Render.

- Frontend: Render Static Site.
- Backend: Render Web Service.
- Database: MongoDB Atlas.
- Authentication: Firebase Authentication.

For production deployment:

- Configure the frontend API URL to point to the deployed backend.
- Configure the backend `FRONTEND_DOMAIN` with the deployed frontend URL.
- Add the deployed frontend domain to Firebase Authentication authorized domains.
- Configure `FIREBASE_SERVICE_ACCOUNT` as a backend environment variable in Render.
- Configure the remaining backend environment variables in Render.

The Firebase service account credentials must be supplied securely through the deployment environment and must never be committed to GitHub.

---

## Application Screenshots

The following screenshots showcase the user interface and key features of the Task Management System.

### Login and Registration

![Login and Registration](assets/login.png)

### Dashboard

![Dashboard](assets/dashboard.png)

### Task Management

![Task Management](assets/tasks.png)

### Task Calendar

![Task Calendar](assets/calendar.png)

### Notes

![Notes](assets/notes.png)

### To-Do List

![To-Do List](assets/todos.png)

### Dark Mode

![Dark Mode](assets/dark-mode.png)

---

## Future Enhancements

- Background push notifications.
- Advanced task filtering and sorting.
- Rich-text note editing.
- Task export and reporting.
- Enhanced mobile experience.
- Collaborative task management.

---

## Security

- Passwords are hashed before storage.
- Firebase ID tokens are verified on the backend.
- Sensitive credentials are maintained through environment variables or secure credential files.
- Authentication middleware protects private application routes.
- Session-based authentication manages authenticated users.
- OAuth credentials and database connection strings should never be committed to GitHub.
- Firebase service account private keys must never be committed to version control.
- Environment files and private credential files should be excluded from Git.

---

**Task Management System – Organize Better. Plan Smarter. Get Things Done.**
