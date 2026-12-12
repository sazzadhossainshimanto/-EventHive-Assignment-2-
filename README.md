# EventHive – Event Management API

A RESTful Event Management API built with **Node.js, Express.js, TypeScript, and PostgreSQL**. This API allows users to manage events, book tickets, and handle event-related operations with secure authentication and role-based authorization.

## Live Deployment

**Base URL:** https://event-hive-assignment-2-three.vercel.app/

## Features

- User Registration and Authentication
- JWT-Based Authentication
- Event Management (Create, Read, Update, Delete)
- Event Booking Management
- Role-Based Authorization
- PostgreSQL Database Integration
- Centralized Error Handling
- Input Validation and Business Rule Enforcement

## Technologies Used

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- JSON Web Token (JWT)
- bcrypt
- tsup

## Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd eventhive-assignment-2
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the required environment variables.

```env
PORT=5000
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

### 5. Run in Development Mode

```bash
npm run dev
```

### 6. Build the Project

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key used for JWT authentication |
| `NODE_ENV` | Application environment |

## API Documentation

**Base URL:**

```text
https://event-hive-assignment-2-three.vercel.app/
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/signup` | Register a new user |
| POST | `/api/v1/auth/login` | Authenticate an existing user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/events` | Retrieve all events |
| GET | `/api/v1/events/:id` | Retrieve a specific event |
| POST | `/api/v1/events` | Create a new event |
| PATCH | `/api/v1/events/:id` | Update an event |
| DELETE | `/api/v1/events/:id` | Delete an event |

### Bookings

Add the exact booking endpoints and their methods according to the assignment specification.

### Authentication Header

Protected endpoints require a JWT token in the Authorization header, according to the specified authentication format.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Request & Response Documentation

For each endpoint, document:

- Access permissions and required roles
- Required headers
- Request body structure
- Successful response structure
- HTTP status codes and error responses

All endpoints follow the assignment specification.

## Interview Questions & Answers (Video)

The following Google Drive folder contains my interview question and answer videos, where I explain the implementation, architecture, and key concepts of the EventHive API project.

**[Watch Interview Question & Answer Videos](https://drive.google.com/drive/folders/1zhlZj3wO686yCg4tNLcW7pWJP5zcAkXl?usp=sharing)**

## Author

**Sazzad Hossain Shimanto**