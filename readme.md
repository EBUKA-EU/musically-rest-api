# 🎵 Musically REST API

A production-style REST API for managing music catalog data across **Artists**, **Albums**, **Tracks**, and **UI Themes**.

This project delivers full CRUD support, search capabilities, input validation, and modular route organization to support a complete frontend client experience.

---

## 📌 Project Description

Musically REST API is a backend service built to power a music management application end-to-end.

It supports the full lifecycle of key music entities:

- Creating
- Updating
- Retrieving
- Deleting

Artists, albums, and tracks are fully managed, while theme data is exposed for frontend personalization.

The codebase is structured for maintainability with:

- Clear route separation
- Validation-driven request handling
- Compatibility with an updated database schema (including album release years and themes table)

---

## 🚀 Features

- Full CRUD operations for Artists, Albums, and Tracks
- Artist search endpoint with case-insensitive partial matching
- Database-aware cascade delete behavior
- Validation schemas for create and update operations
- Theme retrieval for frontend styling
- Modular routing using Express Routers
- Consistent error handling and API responses
- Frontend-ready endpoint design

---

## 📊 API Capabilities Overview

### 🎤 Artist Operations

- Create new artists
- Update existing artists
- Delete artists
- Search artists by name (case-insensitive, partial match)

### 💿 Album Operations

- Create new albums
- Update existing albums (including release year support)
- Delete albums

### 🎧 Track Operations

- Create new tracks
- Update existing tracks
- Delete tracks

### 🎨 Theme Operations

- Retrieve available themes for frontend selection

---

## ⚙️ How to Run

### 1. Clone the repository

    git clone <your-repo-url>
    cd musically-api

### 2. Install dependencies

    npm install

### 3. Configure environment variables

Create a `.env` file in the project root:

    PORT=5000
    DB_HOST=
    DB_USER=
    DB_PASSWORD=
    DB_NAME=

### 4. Ensure database is ready

- artists
- albums (with release_year column)
- tracks
- themes

### 5. Start the server

    npm run dev

or

    npm start

### 6. Test endpoints

Use tools such as:

- Thunder Client
- Postman
- Browser DevTools (for frontend integration testing)

---

## 🧰 Tech Stack

- Node.js
- Express.js
- SQL Database (Chinook-style schema)
- Validation library (e.g., Joi or Zod)
- JavaScript

---

## 🎯 Project Purpose

This project began as an academic backend milestone and was completed, refined, and presented to portfolio standard.

### Key Objectives

- Demonstrate practical REST API architecture for real client integration
- Showcase robust CRUD and validation patterns
- Illustrate maintainable route refactoring and modular server structure
- Prove readiness to work with evolving database requirements
- Present clean, production-quality backend engineering

---

### Suggested placeholders

- Artist creation endpoint test
- Album update with release year
- Track deletion request
- Artist search response example
- Theme list response example
- Frontend page consuming API data

---

## 🔮 Future Improvements

- Add comprehensive automated tests for all endpoints
- Add pagination, sorting, and filtering across list endpoints
- Add authentication and role-based authorization
- Add API documentation with OpenAPI specification
- Add centralized logging and request tracing
- Add rate limiting and security hardening middleware
- Add CI pipeline for linting, tests, and deployment checks

---

## 📝 Notes

- Frontend files are treated as finalized and unchanged
- Backend logic aligns with frontend expectations and updated database structures
- Focus on backend reliability, maintainability, and clean API design
- Built to meet portfolio-level production standards