# SpendWise – Smart Personal Finance Management System

A full-stack personal finance management application built using the **MERN stack (MongoDB, Express.js, React.js, and Node.js)**. SpendWise helps users track expenses, manage monthly budgets, monitor spending patterns, and understand their financial activity through an interactive dashboard.

## Project Overview

Managing personal finances can become difficult when expenses are recorded across different places without a clear understanding of monthly spending.

SpendWise addresses this problem by providing a centralized platform to record transactions, organize expenses by category, set monthly budgets, and monitor spending.

### Key Objectives

- Simplify personal expense tracking.
- Help users create and manage monthly budgets.
- Provide a clear overview of monthly financial activity.
- Visualize spending patterns and category-wise expenses.
- Secure user data through authentication and authorization.

## Features

### Authentication and User Management

- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Restore authenticated sessions using the stored JWT.
- User-specific financial records.

### Expense Management

- Add new expenses.
- Edit existing expenses.
- Delete expenses.
- Categorize transactions.
- Filter expenses by category.
- Filter expenses by date range.
- Paginated expense retrieval.

### Budget Management

- Create monthly budgets by category.
- Update existing budgets.
- Delete budgets.
- Track actual spending against budget limits.
- Identify over-budget categories.
- Prevent duplicate budgets for the same user, category, and month.

### Dashboard and Analytics

- Monthly financial summary.
- Total spending and configured budget overview.
- Budget utilization and remaining budget.
- Daily spending trends.
- Category-wise spending visualization.
- Budget versus actual spending comparison.
- Weekly spending analysis.
- Six-month spending comparison.
- Highest-spending category insights.
- Average daily spending.
- Unbudgeted spending overview.
- Recent transaction overview.

Analytics use the application's backend summary and expense data.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Validation | express-validator |
| Security | Helmet, CORS, express-rate-limit |
| API Logging | Morgan |
| Testing | Jest, Supertest |
| Test Database | MongoDB Memory Server |
| Development | Git, GitHub, VS Code |

## System Architecture

SpendWise follows a client-server architecture.

```text
                 USER
                   |
                   v
            REACT FRONTEND
                (Vite)
                   |
             HTTP Requests
          JWT Authorization
                   |
                   v
            EXPRESS BACKEND
                   |
          +--------+--------+
          |        |        |
        Routes  Middleware Controllers
                            |
                            v
                         MONGOOSE
                            |
                            v
                         MONGODB
```

### Frontend

The React application provides the user interface for authentication, expense management, budgeting, and financial analytics.

The frontend API service is located at:

`client/src/services/api.js`

It uses the Fetch API to communicate with the backend, attach JWT authorization headers, handle API errors, and process JSON responses.

### Backend

The Express application handles API requests, authentication, validation, and financial operations.

- Entry point: `server/server.js`
- Application configuration: `server/src/app.js`
- MongoDB connection: `server/src/config/db.js`

### Database Design

The application uses three Mongoose models.

| Model | Purpose |
|---|---|
| User | Stores registered user information and authentication details. |
| Expense | Stores user-specific expense records, including amount, category, date, and description. |
| Budget | Stores monthly category-based budget information. |

**Database relationships and indexing:**

- Each expense belongs to an authenticated user.
- Each budget belongs to an authenticated user.
- Expense records are indexed by `(user, date)` and `(user, category, date)`.
- Budgets use a unique compound index on `(user, category, month)` to prevent duplicate category budgets for the same user and month.
- Password fields are excluded from normal User model queries by default.

## Project Structure

```text
spendwise/
│
├── client/
│   ├── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── BudgetPanel.jsx
│   │   │   ├── ExpenseForm.jsx
│   │   │   └── ExpenseList.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   └── DashboardPage.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── server/
│   ├── server.js
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── budgetController.js
│   │   │   ├── expenseController.js
│   │   │   └── summaryController.js
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   │
│   │   ├── models/
│   │   │   ├── Budget.js
│   │   │   ├── Expense.js
│   │   │   └── User.js
│   │   │
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── budgetRoutes.js
│   │   │   ├── expenseRoutes.js
│   │   │   └── summaryRoutes.js
│   │   │
│   │   ├── utils/
│   │   │   ├── AppError.js
│   │   │   ├── asyncHandler.js
│   │   │   └── categories.js
│   │   │
│   │   └── app.js
│   │
│   ├── tests/
│   │   └── api.test.js
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── docs/
│   ├── login.png
│   ├── dashboard.png
│   └── budgets.png
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB local installation or MongoDB Atlas account
- Git
- VS Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/Sumeet1021/SpendWise.git
cd SpendWise
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

**Important:**

- Replace the MongoDB connection string with your own.
- Use a strong, private JWT secret.
- Never commit your `.env` file or expose database credentials.
- The backend reads `MONGO_URI`, not `MONGODB_URI`.

### 4. Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend should run at:

`http://localhost:5000`

### 5. Install Frontend Dependencies

Open a new terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the Vite development URL:

`http://localhost:5173`

The frontend uses relative `/api` requests. Vite proxies these requests to the backend at `http://localhost:5000`. A separate frontend API URL environment variable is not required for the documented local setup.

## API Documentation

Base URL:

`http://localhost:5000/api`

### Health and Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend health. |
| GET | `/categories` | Retrieve available expense categories. |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user. |
| POST | `/auth/login` | Authenticate an existing user. |
| GET | `/auth/me` | Retrieve the currently authenticated user. |

### Expenses

| Method | Endpoint | Description |
|---|---|---|
| GET | `/expenses` | Retrieve expenses. |
| POST | `/expenses` | Create an expense. |
| PUT | `/expenses/:id` | Update an expense. |
| DELETE | `/expenses/:id` | Delete an expense. |

Supported expense query parameters:

- `from` – Start date.
- `to` – End date.
- `category` – Expense category.
- `page` – Page number.
- `limit` – Number of records per page, up to 100.

### Budgets

| Method | Endpoint | Description |
|---|---|---|
| GET | `/budgets` | Retrieve user budgets. |
| PUT | `/budgets` | Create or update a category budget. |
| DELETE | `/budgets/:id` | Delete a budget. |

### Financial Summary

| Method | Endpoint | Description |
|---|---|---|
| GET | `/summary` | Retrieve financial summary and spending analytics. |

Example:

```text
GET /api/summary?month=2026-12
```

The `month` parameter uses the `YYYY-MM` format. If omitted, the backend defaults to the current month.

### Authentication Header

Protected endpoints require a valid JWT:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Error Response Format

The API uses a consistent error response structure:

```json
{
  "success": false,
  "message": "Error message",
  "details": []
}
```

The `details` field is optional.

## Security Implementation

| Security Measure | Implementation |
|---|---|
| Password Security | Password hashing using bcryptjs with a cost factor of 12. |
| Authentication | JWT-based authentication. |
| Authorization | Protected routes using authentication middleware. |
| User Data Isolation | Expense and budget queries scoped to the authenticated user. |
| HTTP Security Headers | Helmet. |
| Cross-Origin Protection | CORS restricted through `CLIENT_ORIGIN`. |
| Authentication Rate Limiting | 50 requests per 15 minutes on authentication routes. |
| Request Size Limit | JSON request body limited to 10 KB. |
| Input Validation | express-validator. |
| Account Enumeration Protection | Same error message for incorrect email and password. |

## Testing

SpendWise includes backend API tests using Jest and Supertest, with MongoDB Memory Server providing an isolated database for testing.

### Running Tests

From the `server` directory:

```bash
npm test
```

The first test run may download the MongoDB binary required by MongoDB Memory Server, so an internet connection may be necessary.

### Test Coverage

The backend test suite covers:

| Area | Test Coverage |
|---|---|
| User Registration | Successful registration and duplicate email validation. |
| Password Validation | Short password rejection. |
| Login | Successful and unsuccessful authentication. |
| Protected Routes | Unauthorized access rejection. |
| Current User | Retrieve authenticated user details. |
| Expense Creation | Expense creation and validation. |
| Expense Listing | Listing and filtering expenses. |
| Expense Updates | Updating expenses and preventing cross-user updates. |
| Expense Deletion | Preventing deletion of another user's expense. |
| Invalid IDs | Handling malformed expense IDs. |
| Budget Management | Budget creation, upsert, and deletion. |
| Budget Ownership | Preventing cross-user budget deletion. |
| Summary | Monthly summary and invalid month handling. |

### Latest Recorded Test Result

The latest recorded backend test execution:

```text
Test Suites: 1 passed, 1 total
Tests:       20 passed, 20 total
Snapshots:   0 total
Time:        14.034 s
```

All 20 backend API tests passed.

Jest displayed a force-exit warning after execution. This did not indicate a failed test.

**Testing scope:** Backend API tests are implemented. Dedicated frontend component tests and end-to-end browser tests are not currently implemented.

## Code0 AI-Assisted Development

Code0 was used as a development assistant during the project for architecture understanding, test-gap analysis, and automated test implementation.

### Activity 1: Backend Architecture Review

**Task:** Understand the existing backend architecture and how the frontend communicates with the backend.

**What I asked Code0:**

- Inspect the actual repository structure.
- Explain React-to-Express communication.
- Identify MongoDB models and their responsibilities.
- Explain JWT authentication.
- Review expense and budget CRUD operations.
- Verify actual file paths, function names, and API endpoints.

**What I verified:**

- The frontend API service is located at `client/src/services/api.js`.
- The backend entry point is `server/server.js`.
- Database configuration and Mongoose models were checked.
- Authentication flow was traced through `authController.js` and `middleware/auth.js`.
- Expense and budget controllers were mapped to their corresponding routes.

**Outcome:** Improved understanding of the existing application architecture and authenticated data flow.

### Activity 2: Automated Test Coverage Review and Improvement

**Task:** Review existing backend API tests and improve coverage for authentication, authorization, and budget-management scenarios.

**What I asked Code0:**

- Inspect `server/tests/api.test.js`.
- Identify existing test coverage.
- Find missing test scenarios.
- Propose additional tests before editing.
- Preserve all existing tests and assertions.

**What Code0 helped implement:**

Six additional test blocks were implemented, covering:

1. Retrieving the current user using a valid JWT.
2. Preventing another user from updating someone else's expense.
3. Budget deletion and malformed budget ID handling.
4. Preventing another user from deleting someone else's budget.
5. Rejecting unauthorized GET requests to `/api/budgets`.
6. Rejecting unauthorized GET requests to `/api/summary`.

**What I verified and corrected:**

- Reviewed the proposed test scenarios.
- Corrected incomplete authentication helper calls and invalid test syntax.
- Corrected test data and email reuse issues.
- Removed an unnecessary login call.
- Ensured test-created expense data was cleaned up.
- Preserved the existing tests and assertions.
- Verified that the test implementation changes were limited to `server/tests/api.test.js`.

**Outcome:** The test suite reached 20 tests, and the latest recorded execution reported all 20 passing.

### Code0 Tool

Code0 is an AI-powered development assistant used during the project for codebase analysis, test planning, and development support.

Extension: https://marketplace.visualstudio.com/items?itemName=frigga.code0

## Known Limitations

1. JWT tokens are stored in browser localStorage.
2. Dashboard expense retrieval is limited to 100 records per month, so some daily or weekly visualizations may be partial.
3. Month-boundary calculations use UTC.
4. The six-month comparison retrieves summaries through separate requests for previous months.
5. Automated tests currently focus on backend APIs; frontend and end-to-end testing are not implemented.
6. The application currently supports a single currency: INR.
7. Password reset, email verification, and refresh-token functionality are not implemented.

## Future Enhancements

- Add frontend component and end-to-end testing.
- Introduce exportable monthly financial reports.
- Add recurring expense management.
- Add financial goal tracking.
- Support multiple currencies.
- Introduce password reset and email verification.
- Improve analytics performance for larger transaction histories.

## Application Screenshots

### Login and Registration



![SpendWise Login and Registration](docs/login.png)

### Dashboard

![SpendWise Dashboard](docs/dashboard.png)

### Budget Management

![SpendWise Budget Management](docs/budgets.png)

## Author

**Sumeet Gupta**

B.Tech – Artificial Intelligence and Data Science  
Vishwakarma University, Pune

- GitHub: https://github.com/Sumeet1021
- LinkedIn: https://www.linkedin.com/in/sumeet-gupta-577a66289/

---

## Project Summary

SpendWise demonstrates the development of a full-stack personal finance management system using the MERN stack. The project combines user authentication, expense and budget management, financial analytics, secure API development, database design, and automated backend testing.

AI-assisted development with Code0 supported architecture understanding, test coverage analysis, and test implementation.

**Built with React, Node.js, Express.js, and MongoDB, with a focus on practical financial management.**