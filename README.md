# Job Application Tracker API

A robust RESTful API built with Node.js, Express, and TypeScript to help users track their job applications, companies, and interview stages.

## 🚀 Features

- **Authentication**: Secure JWT-based authentication (Register, Login, Me).
- **Company Management**: Full CRUD for companies where users apply.
- **Application Tracking**: Detailed job application tracking including status, work type, salary, and notes.
- **Status History**: Automatic tracking of application status changes.
- **Reminders**: Create and manage reminders for follow-ups or interviews.
- **Statistics Dashboard**: Real-time stats including application counts, response rates, and offer rates.
- **File Uploads**: Support for uploading resumes (PDF/Word) for specific applications.
- **API Security**: 
  - Rate limiting (Global and Auth-specific).
  - Helmet for security headers.
  - CORS enabled.
- **API Documentation**: Interactive Swagger UI at `/api/docs`.

## 🛠️ Tech Stack

- **Runtime**: Node.js (ESM)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (via Mongoose)
- **Validation**: Express-Validator
- **Documentation**: Swagger/OpenAPI 3.0
- **Execution**: tsx (Modern TS executor)

## 📋 Prerequisites

- Node.js (v18+)
- MongoDB (Local or Atlas)
- npm or yarn

## ⚙️ Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and add the following:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## 📜 Available Scripts

- `npm run dev`: Starts the development server with hot-reload using `tsx`.
- `npm run build`: Compiles the TypeScript code to the `dist` folder.
- `npm run start`: Starts the compiled production server.
- `npm run test`: Runs the test suite using Jest.

## 📖 API Documentation

Once the server is running, visit:
[http://localhost:3000/api/docs](http://localhost:3000/api/docs)

You can explore all endpoints, schemas, and even test the API directly from the browser.

## 📁 Project Structure

- `src/config`: Configuration files (Database, Swagger).
- `src/controllers`: Request handlers for different modules.
- `src/middleware`: Custom middleware (Auth, Error, Upload, Rate Limit).
- `src/models`: Mongoose schemas and TypeScript interfaces.
- `src/routes`: API route definitions.
- `src/validators`: Request body validation logic.
- `src/utils`: Helper classes and functions.
- `src/constants`: Enums and shared constants.
