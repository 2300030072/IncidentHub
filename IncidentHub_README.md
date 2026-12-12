# IncidentHub -- Incident Management System

IncidentHub is a full-stack MERN application for creating, tracking,
updating, and resolving incidents. It provides an authenticated
workspace where users can record incidents, set their category and
priority, assign them to a team member, and monitor their status from a
dashboard.

**GitHub repository:** https://github.com/2300030072/IncidentHub

## Problem Statement

Teams need a consistent way to record issues, understand their urgency,
and track progress until resolution. IncidentHub brings these activities
into one web application, keeping incident details and status
information in a MongoDB database and making them available through a
React interface.

## Features

The following features are present in the supplied project source:

-   **User registration and login:** Create an account and sign in with
    email and password.
-   **Password protection:** Passwords are hashed with `bcryptjs`.
-   **JWT authentication:** The backend issues JSON Web Tokens and
    protects private API routes.
-   **Dashboard:** View total, open, in-progress, and resolved incident
    counts, along with recent incidents.
-   **Incident creation:** Record a title, description, category,
    priority, status, and optional assignee.
-   **Incident management:** View incident records, edit incident
    details, update priority and status, and delete incidents.
-   **Search and filters:** Search incident records and filter by status
    or priority.
-   **Role-based data access:** Standard users see their own incidents;
    administrators can access all incidents through the backend access
    rules.
-   **Input validation and error handling:** Required fields, text
    length, priority, status, authentication, and invalid incident IDs
    are checked by the API.
-   **Responsive interface:** The frontend includes a mobile navigation
    layout.

### Incident priorities

-   Low
-   Medium
-   High
-   Critical

### Incident statuses

-   Open
-   In Progress
-   Resolved

### Incident categories

The incident form provides categories including Technical, Security,
Infrastructure, Network, Service outage, and Other.

## Technology Stack

  Layer                Technologies
  -------------------- ----------------------------------------
  Frontend             React 18, Vite 6, JavaScript, CSS
  Routing              React Router
  UI icons             Lucide React
  HTTP communication   Axios
  Backend              Node.js, Express 4
  Database             MongoDB, Mongoose 8
  Authentication       JSON Web Token (`jsonwebtoken`)
  Password hashing     `bcryptjs`
  Middleware           CORS, `express-rate-limit`, `dotenv`
  Development tools    Visual Studio Code, Code0, Git, GitHub

## Application Architecture

IncidentHub follows a client-server architecture:

``` text
Browser
  |
  | React UI and Axios HTTP requests
  v
Frontend (React + Vite)
  |
  | REST API requests (/api/...)
  v
Backend (Node.js + Express)
  |
  +--> Authentication routes and JWT middleware
  |
  +--> Incident routes and controllers
  |
  v
MongoDB (Mongoose models)
```

### Project structure

``` text
IncidentHub/
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── incidentController.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   ├── models/
│   │   │   ├── Incident.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── incidentRoutes.js
│   │   └── server.js
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## API Overview

All API endpoints use the backend base URL `http://localhost:3004` by
default. Private endpoints require an access token in the
`Authorization: Bearer <token>` header.

  ------------------------------------------------------------------------------
  Method            Endpoint                 Purpose           Authentication
  ----------------- ------------------------ ----------------- -----------------
  GET               `/api/health`            Check API health  No

  POST              `/api/auth/register`     Register a user   No

  POST              `/api/auth/login`        Sign in           No

  GET               `/api/auth/me`           Get the signed-in Yes
                                             user's profile    

  GET               `/api/incidents/stats`   Get incident      Yes
                                             dashboard counts  

  GET               `/api/incidents`         List incidents;   Yes
                                             supports          
                                             `status`,         
                                             `priority`, and   
                                             `search` query    
                                             parameters        

  POST              `/api/incidents`         Create an         Yes
                                             incident          

  GET               `/api/incidents/:id`     Get one incident  Yes

  PUT               `/api/incidents/:id`     Update an         Yes
                                             incident          

  DELETE            `/api/incidents/:id`     Delete an         Yes
                                             incident          
  ------------------------------------------------------------------------------

## Prerequisites

Install the following before running the application:

-   Node.js (LTS version recommended)
-   npm
-   MongoDB Community Server running locally, or a MongoDB Atlas
    database
-   Git

## Installation and Setup

### 1. Clone the repository

``` bash
git clone https://github.com/2300030072/IncidentHub.git
cd IncidentHub
```

### 2. Configure the backend

``` bash
cd Backend
npm install
```

Create a file named `.env` inside the `Backend` folder with your own
local configuration:

``` env
PORT=3004
MONGO_URI=mongodb://127.0.0.1:27017/incidenthub
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

If you use MongoDB Atlas, put your own Atlas connection string in
`MONGO_URI`.

Generate a strong JWT secret with Node.js:

``` bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`. The backend exits during
startup if `JWT_SECRET` is missing.

Start the backend:

``` bash
npm run dev
```

The backend package also provides this production-style start command:

``` bash
npm start
```

The API should be available at `http://localhost:3004`. You can check
the health endpoint at:

``` text
http://localhost:3004/api/health
```

### 3. Configure the frontend

Open a second terminal from the project root:

``` bash
cd Frontend
npm install
```

Create a file named `.env` inside the `Frontend` folder:

``` env
VITE_API_URL=http://localhost:3004/api
```

Start the frontend development server:

``` bash
npm run dev
```

Open the local URL printed by Vite in your terminal (commonly
`http://localhost:5173`).

### 4. Build the frontend

To create a production build:

``` bash
cd Frontend
npm run build
```

To preview the generated build locally:

``` bash
npm run preview
```

## Environment Variables

  -----------------------------------------------------------------------
  Variable                Location                Description
  ----------------------- ----------------------- -----------------------
  `PORT`                  Backend `.env`          Express server port;
                                                  defaults to `3004`

  `MONGO_URI`             Backend `.env`          MongoDB connection
                                                  string

  `JWT_SECRET`            Backend `.env`          Secret used to sign and
                                                  verify JWTs

  `CLIENT_URL`            Backend `.env`          Allowed frontend origin
                                                  for CORS

  `NODE_ENV`              Backend `.env`          Application environment

  `VITE_API_URL`          Frontend `.env`         Backend API base URL
                                                  used by Axios
  -----------------------------------------------------------------------

Use your own values for local development. Never commit `.env` files or
publish database credentials or JWT secrets.

## Data Models

### User

The User model stores:

-   Name
-   Email (unique)
-   Hashed password
-   Role (`user` or `admin`)
-   Created and updated timestamps

### Incident

The Incident model stores:

-   Title
-   Description
-   Category
-   Priority
-   Status
-   Creator reference
-   Optional assignee name
-   Created and updated timestamps

## Testing and Verification

The source code includes API validation and error handling for required
registration and incident fields, password length, duplicate email,
invalid credentials, invalid or expired tokens, invalid incident IDs,
missing incidents, and unauthorized incident access.

Before submitting, run the application and manually verify these
workflows:

-   [ ] Backend starts and connects to MongoDB.
-   [ ] `GET /api/health` returns a successful health response.
-   [ ] A new user can register.
-   [ ] A registered user can log in.
-   [ ] Invalid credentials are rejected.
-   [ ] Unauthenticated requests to protected incident endpoints are
    rejected.
-   [ ] A signed-in user can create and view an incident.
-   [ ] Incident search and status/priority filters work.
-   [ ] Incident details can be edited.
-   [ ] Incident status and priority can be changed.
-   [ ] An incident can be deleted by an authorized user.
-   [ ] Dashboard counts reflect the stored incident data.
-   [ ] Frontend production build completes successfully.

Only mark a checklist item as complete after you have personally tested
it. API endpoints can also be checked with Postman or another HTTP
client.

## Screenshots and Demonstration
The docs folder contains the screenshots and demonstration video of the IncidentHub application. These screenshots provide a visual overview of the application's user interface and its main functionalities, including user login, registration, dashboard, and incident management.

IncidentHub/
│
├── Backend/
│
├── Frontend/
│
├── docs/
│   ├── login.png
│   ├── registration.png
│   ├── Dashboard.png
│   ├── AllIncidents.png
│   ├── createincident.png
│   ├── AfteraddDashboard.png
│   └── IncidentHub_Demo.mp4
│
└── README.md

login.png
Description: This screenshot shows the IncidentHub login page, where registered users can enter their email address and password to access the application.

registration.png
Description: This screenshot displays the user registration page, allowing new users to create an account and join the IncidentHub application.

Dashboard.png
Description: This screenshot displays the main dashboard with an overview of incident statistics, including total incidents, open incidents, in-progress incidents, and resolved incidents.

AllIncidents.png
Description: This screenshot shows the list of reported incidents. Users can view, search, filter, update, and manage incident records.

createincident.png
Description: This screenshot demonstrates the incident creation page, where users can enter an incident title, description, category, priority, status, and assignee to report a new incident.

AfteraddDashboard.png
Description: This screenshot demonstrates the dashboard after adding an incident, showing the updated incident information and statistics.

Project Demonstration Video:
IncidentHub Application Demo
The demonstration video provides a walkthrough of the application's interface and its main incident management functionalities.
## AI Development Experience -- Code0

The Frigga Cloud assessment asks for 3--5 development activities using
the Code0 VS Code extension. Document only activities you actually
completed, and explain what you independently verified.

Use the following format to record your real work:

### Activity 1 -- Repository understanding and planning

-   **Task given to Code0:** Asked Code0 to inspect the IncidentHub
    repository and understand its existing frontend and backend
    structure.
-   **Independent verification:** Checked the local repository and
    confirmed the project folders and Git status.
-   **Outcome:** Used the inspection to understand the project workspace
    and plan the next development steps.

### Activity 2 -- Backend development

-   **Task given to Code0:** Add the specific backend feature or API you
    actually asked Code0 to implement.
-   **Independent verification:** Identify the files changed and
    describe the server, MongoDB, or API request you personally tested.
-   **Outcome:** Record the actual result. Do not claim implementation
    if Code0 only prepared a plan.

### Activity 3 -- Frontend development

-   **Task given to Code0:** Describe the React component or page you
    actually worked on with Code0.
-   **Independent verification:** Explain which page you opened and
    which user interaction you tested.
-   **Outcome:** Record the observed result.

### Activity 4 -- API integration or debugging

-   **Task given to Code0:** Describe the real API integration or
    debugging request.
-   **Independent verification:** Include the request, response, browser
    behavior, or terminal output you checked.
-   **Outcome:** Record the actual fix or finding.






## Author

**BARMA ASWINI**\
**Project:** IncidentHub -- Incident Management System\
**GitHub:** https://github.com/2300030072/IncidentHub

------------------------------------------------------------------------

Thank you for reviewing IncidentHub.
