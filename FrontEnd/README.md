# Task Management System – Frontend

This directory contains the frontend of the Task Management System, a productivity application built using React.js.

The frontend provides an interactive and responsive interface for managing tasks, to-do lists, personal notes, reminders, and productivity insights. It also includes two-factor authentication (2FA) for all supported login methods.

## Technologies Used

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

## Features

### 1. Authentication and Two-Factor Verification

- User registration and login interface.
- Email and password authentication.
- Google authentication using Firebase.
- GitHub OAuth authentication.
- Six-digit email OTP verification for all login methods.
- Dedicated OTP verification page.
- OTP resend functionality with a 60-second cooldown.
- OTP expiry after 5 minutes.
- Maximum of 5 OTP verification attempts and 5 resends per challenge.
- Redirect to the dashboard only after successful OTP verification.

### 2. Dashboard

- Interactive productivity dashboard.
- Task progress and completion statistics.
- Productivity insights and analytics.
- Upcoming task summaries.

### 3. Task Management

- Create and manage tasks.
- Set priorities, deadlines, and reminders.
- Mark tasks as completed.
- View current and completed tasks.

### 4. Calendar

- Interactive calendar view.
- View scheduled tasks by date.
- Identify upcoming deadlines.

### 5. To-Do List

- Create and manage to-do items.
- Mark items as completed.
- Search and filter to-do items.

### 6. Notes Management

- Create, edit, and delete personal notes.
- Search notes by title.
- Save note content.

### 7. Notifications and Reminders

- Browser notification support.
- Upcoming task deadline reminders.
- In-app notification panel.

### 8. Responsive UI and Themes

- Responsive layouts for mobile, tablet, and desktop.
- Responsive navigation.
- Light mode and dark mode.
- Improved layouts, spacing, and readability.
- Scrollable pages and interactive UI elements.

## Getting Started

### Prerequisites

- Node.js (v22.x recommended)
- npm

### Installation

Navigate to the frontend directory:

```bash
cd FrontEnd
```

Install dependencies:

```bash
npm install
```

### Environment Configuration

Create a `.env` file inside the `FrontEnd` directory:

```env
REACT_APP_API_URL=http://localhost:8080
```

### Run the Application

Start the React development server:

```bash
npm start
```

The frontend will be available at:

```text
http://localhost:3000
```

Make sure the backend server is running before using application features that require API access.

## Authentication Flow

The frontend supports three login methods:

1. Email and password.
2. Google sign-in through Firebase Authentication.
3. GitHub OAuth.

After the primary authentication step, the user is directed to the OTP verification page.

The frontend allows users to:

- Enter the six-digit OTP received by email.
- Submit the OTP for verification.
- Request a new OTP after the resend cooldown.
- View verification errors and OTP expiry information.

After successful verification, the user is redirected to the dashboard.

## Backend Integration

The frontend communicates with the Node.js and Express.js backend using Axios.

The backend handles:

- User authentication and session management.
- OTP generation and verification.
- Email delivery through the Resend API.
- Database operations.
- Task management.
- Notes and to-do operations.
- Notifications and reminders.

The frontend does not store or handle the Resend API key. Email delivery and OTP verification are managed by the backend.

## Deployment

The frontend is deployed using Render.

**Live Application:** https://task-management-frontend-58e6.onrender.com/

For complete project setup instructions, backend configuration, database details, authentication implementation, and application screenshots, refer to the main [README](../README.md).

---

**Task Management System – Organize Better. Plan Smarter. Get Things Done.**