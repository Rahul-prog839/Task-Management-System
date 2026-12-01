# Task Management System -- MERN Stack

A full-stack productivity application built with MongoDB, Express.js,
React.js, and Node.js. It helps users organize daily activities, manage
tasks, create reminders, maintain personal notes, and track productivity
through a responsive dashboard.

## Features

### 1. Authentication and Two-Factor Verification

-   User registration and email/password login.
-   Secure password hashing using bcrypt.
-   Google sign-in using Firebase Authentication.
-   Firebase Admin SDK verification of Google ID tokens.
-   GitHub OAuth authentication.
-   Six-digit email OTP verification for email/password, Google, and
    GitHub login.
-   OTPs are stored as bcrypt hashes, not as plain text.
-   OTP expires after 5 minutes.
-   60-second resend cooldown.
-   Maximum of 5 verification attempts and 5 resends per challenge.
-   Session-based authentication using Passport.js after successful OTP
    verification.
-   Forgot-password and password-reset functionality.
-   Protected application routes.

### 2. Dashboard

-   Personalized dashboard with quick access to Notes, Todos, and Tasks.
-   Overview of task progress and productivity.
-   Completed and pending task statistics.
-   Task status and priority analytics.
-   Weekly productivity overview.
-   Upcoming deadlines and task summaries.
-   Productivity insights.

### 3. Task Management

-   Create and delete tasks.
-   Assign priorities to tasks.
-   Set deadlines and specific times.
-   Configure reminders before deadlines.
-   Mark tasks as completed.
-   Separate current and completed tasks.
-   Search and manage tasks.

### 4. Task Calendar

-   Interactive calendar for viewing scheduled tasks.
-   Identify dates containing scheduled tasks.
-   Select a date to view its associated tasks.
-   View daily task schedules and deadlines.

### 5. Notifications and Reminders

-   Browser notification support.
-   Notifications for upcoming task deadlines.
-   Configurable reminder intervals.
-   Notification indicator and in-app notification panel.

*Note: Browser notifications require user permission. Reminder checks
operate while the application is running.*

### 6. To-Do List

-   Create and manage daily reminders.
-   Mark reminders as completed.
-   Delete unwanted reminders.
-   Search and filter to-do items.
-   Track completed and pending reminders.

### 7. Notes Management

-   Create personal notes with titles.
-   Add and edit note content.
-   Save note changes to the database.
-   Delete unwanted notes.
-   Search notes by title.
-   View note creation date and time.

### 8. Responsive User Interface and Themes

-   Responsive layouts for desktop, tablet, and mobile screens.
-   Responsive navigation and application pages.
-   Light mode and dark mode.
-   Consistent color palette and improved text contrast.
-   Interactive hover effects and scroll animations.
-   Scrollable pages for easier navigation.

## Technologies Used

### Frontend

-   React.js
-   JavaScript
-   HTML5
-   CSS3
-   Axios
-   React Router
-   Firebase Authentication
-   Material UI
-   Recharts
-   React Icons
-   React Toastify
-   AOS (Animate On Scroll)

### Backend

-   Node.js
-   Express.js
-   Passport.js
-   Passport Local Strategy
-   Passport GitHub OAuth
-   Firebase Admin SDK
-   bcrypt
-   Express Session
-   Resend email API
-   JSON Web Token (JWT)

### Database

-   MongoDB
-   Mongoose
-   MongoDB Atlas

### Development Tools

-   Visual Studio Code
-   Git
-   GitHub
-   npm
-   Postman

### Deployment

-   Render

## Project Structure

``` text
Task-Management-System/
├── BackEnd/
│   ├── Models/
│   │   ├── LoginOTP.js
│   │   └── ...
│   ├── Services/
│   │   └── loginOTPService.js
│   ├── Routes/
│   ├── firebaseAdmin.js
│   ├── index.js
│   ├── passport.js
│   ├── package.json
│   └── package-lock.json
├── FrontEnd/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VerifyOTP.js
│   │   │   ├── styles/
│   │   │   └── ...
│   │   ├── firebase.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   └── package-lock.json
├── assets/
│   ├── login.png
│   ├── dashboard.png
│   ├── tasks.png
│   ├── calendar.png
│   ├── notes.png
│   ├── todos.png
│   └── dark-mode.png
├── README.md
└── .gitignore
```

*The structure provides a simplified overview of the project.
Environment files and private credential files are excluded from version
control.*

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (v22.x recommended)
-   npm
-   [MongoDB Atlas](https://www.mongodb.com/atlas) account or a local
    MongoDB instance
-   [Git](https://git-scm.com/)
-   [Visual Studio Code](https://code.visualstudio.com/)
-   A Firebase project
-   A Resend account and API key

Check installed versions:

``` bash
node --version
npm --version
```

### 1. Clone the Repository

``` bash
git clone https://github.com/Rahul-prog839/Task-Management-System.git
cd Task-Management-System
```

### 2. Firebase Configuration

Firebase Authentication is used for Google sign-in.

1.  Open the [Firebase Console](https://console.firebase.google.com/).
2.  Create a Firebase project.
3.  Register a Web application.
4.  Open Authentication under Build.
5.  Enable the Google sign-in provider.
6.  Configure the authorized domains for local and deployed
    applications.

#### Frontend Firebase Setup

The Firebase configuration is maintained in:

``` text
FrontEnd/src/firebase.js
```

Install Firebase in the frontend:

``` bash
cd FrontEnd
npm install firebase
```

Configure the Firebase Web SDK using the configuration generated for
your registered Firebase Web application.

#### Backend Firebase Setup

The Firebase Admin SDK verifies the ID tokens received from the
frontend.

Install the Firebase Admin SDK:

``` bash
cd BackEnd
npm install firebase-admin
```

Generate a private key from:

Firebase Console → Project Settings → Service Accounts → Firebase Admin
SDK → Generate New Private Key.

Store the downloaded service account JSON file locally inside the
`BackEnd` directory using the filename expected by your
`firebaseAdmin.js` configuration.

The backend initializes Firebase Admin using this credential or the
configured `FIREBASE_SERVICE_ACCOUNT` environment variable.

**Important:** Never commit the service account JSON file or its private
key to GitHub. Keep credentials in local environment files or secure
deployment environment variables.

### 3. Backend Setup

Navigate to the backend directory:

``` bash
cd BackEnd
npm install
```

Create a `.env` file inside the `BackEnd` directory:

``` env
MONGO_URL=your_mongodb_connection_string

SESSION_SECRET=your_session_secret
JWT_SECRET_KEY=your_jwt_secret

FRONTEND_DOMAIN=http://localhost:3000

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:8080/github/callback

RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=Task Management System <onboarding@resend.dev>

NODE_ENV=development
```

Configure Firebase Admin credentials using the method supported by your
`firebaseAdmin.js` file.

Replace all placeholder values with your actual configuration. Do not
commit `.env` files or secrets to GitHub.

#### Resend Email Configuration

The application uses the Resend API to deliver login OTP emails over
HTTPS.

1.  Create an account at [Resend](https://resend.com/).
2.  Create an API key from the Resend dashboard.
3.  Add the key as `RESEND_API_KEY` in the backend `.env` file.
4.  Set `RESEND_FROM_EMAIL` to a sender address permitted by your Resend
    account.
5.  To send emails to arbitrary recipients, verify a domain in Resend
    and use an address from that verified domain.

Resend's `onboarding@resend.dev` sender is intended for testing and is
restricted to verified account recipients. It is not a general-purpose
production sender.

Start the backend server:

``` bash
npm start
```

Backend URL:

``` text
http://localhost:8080
```

### 4. Frontend Setup

Open another terminal and navigate to the frontend directory:

``` bash
cd FrontEnd
npm install
```

Create a `.env` file inside the `FrontEnd` directory:

``` env
REACT_APP_API_URL=http://localhost:8080
```

Start the frontend:

``` bash
npm start
```

Frontend URL:

``` text
http://localhost:3000
```

The application should now be accessible through your browser.

## Authentication Configuration

### Two-Factor Authentication (2FA)

A six-digit email OTP is required after the user's primary login method
has been validated. This applies to all supported login methods:

-   Email and password
-   Google sign-in through Firebase
-   GitHub OAuth

Authentication flow:

1.  The user starts login using one of the supported methods.
2.  The backend validates the email/password credentials, Firebase ID
    token, or GitHub OAuth identity.
3.  The backend creates an OTP challenge and sends a six-digit code to
    the user's email through Resend.
4.  The user enters the OTP on the frontend verification page.
5.  The backend checks the OTP hash, expiry, and attempt limits.
6.  After successful OTP verification, Passport establishes the
    application session.
7.  The authenticated user can access protected application routes.

OTP controls:

-   OTP values are generated using Node.js cryptographic random number
    generation.
-   Only bcrypt hashes are stored in the database.
-   OTP validity: 5 minutes.
-   Resend cooldown: 60 seconds.
-   Maximum verification attempts: 5 per challenge.
-   Maximum resends: 5 per challenge.
-   A successfully verified challenge is consumed and cannot be reused.

### Google Authentication using Firebase

1.  The user selects the Google sign-in option in the React application.
2.  Firebase Authentication handles Google account sign-in.
3.  The frontend obtains a Firebase ID token.
4.  The token is sent to the Express backend through the
    `/firebase-login` endpoint.
5.  Firebase Admin SDK verifies the ID token.
6.  The backend finds or creates the corresponding user in MongoDB.
7.  The backend sends an email OTP.
8.  The user must successfully verify the OTP before the application
    session is established.

Firebase configuration:

-   Google provider enabled in Firebase Authentication.
-   Local and deployed frontend domains added to authorized domains.
-   Firebase Admin SDK configured in the backend.

### GitHub OAuth

Create an OAuth application through [GitHub Developer
Settings](https://github.com/settings/developers).

Development callback URL:

``` text
http://localhost:8080/github/callback
```

For production, configure the callback URL to match the deployed
backend's `/github/callback` route.

Add the GitHub client ID, client secret, and callback URL to the backend
environment variables.

After GitHub validates the user's identity, the application sends an
email OTP. The application session is established only after successful
OTP verification.

### Email and Password Authentication

-   User registration through the Express backend.
-   Password hashing using bcrypt.
-   Login authentication using Passport Local Strategy.
-   Email OTP verification after successful password authentication.
-   Session-based access to protected routes.
-   Forgot-password and password-reset functionality.

## Database

MongoDB is used to store application data, including:

-   User account information.
-   Tasks and completion status.
-   Task priorities and deadlines.
-   Reminder configurations.
-   To-do items.
-   Personal notes.
-   Hashed OTP challenges and their verification metadata.

Mongoose is used for database connectivity and schema management.

## Deployment

The application is deployed using Render.

-   Frontend: Render Static Site.
-   Backend: Render Web Service.
-   Database: MongoDB Atlas.
-   Google authentication: Firebase Authentication.
-   Login OTP delivery: Resend API.

Production configuration:

-   Configure the frontend API URL to point to the deployed backend.
-   Configure the backend `FRONTEND_DOMAIN` with the deployed frontend
    URL.
-   Add the deployed frontend domain to Firebase Authentication
    authorized domains.
-   Configure Firebase Admin credentials securely in the backend
    environment.
-   Configure `MONGO_URL`, `SESSION_SECRET`, `JWT_SECRET_KEY`, GitHub
    OAuth credentials, and `RESEND_API_KEY` in the backend environment.
-   Configure `RESEND_FROM_EMAIL` with an approved sender address.
-   Configure the GitHub OAuth callback URL to match the deployed
    backend.
-   Ensure the backend CORS and session cookie settings support the
    deployed frontend and backend origins.

Never commit API keys, OAuth secrets, database credentials, Firebase
service account keys, or `.env` files to GitHub.

## Live Application and Repository

-   **Live application:**
    https://task-management-frontend-58e6.onrender.com/
-   **GitHub repository:**
    https://github.com/Rahul-prog839/Task-Management-System

## Application Screenshots

The following screenshots showcase the user interface and key features
of the Task Management System. Add the corresponding image files to the
`assets/` directory.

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

## Future Enhancements

-   Background push notifications.
-   Advanced task filtering and sorting.
-   Rich-text note editing.
-   Task export and reporting.
-   Collaborative task management.

## Security

-   Passwords are hashed before storage.
-   Firebase ID tokens are verified on the backend.
-   Login OTPs are stored as bcrypt hashes.
-   OTP challenges have expiry, resend cooldown, and attempt limits.
-   OTP verification is required before creating an authenticated
    session.
-   Sensitive credentials are maintained through environment variables
    or secure credential files.
-   Authentication middleware protects private application routes.
-   OAuth credentials, API keys, and database connection strings must
    never be committed to GitHub.
-   Firebase service account private keys must never be committed to
    version control.
-   Environment files and private credential files should be excluded
    from Git.

------------------------------------------------------------------------

**Task Management System -- Organize Better. Plan Smarter. Get Things
Done.**
