# BRACU OCW Backend API Documentation

## Overview

This document provides comprehensive documentation for all API endpoints and flows in the BRACU Open Courseware (OCW) backend system. The system supports course management, material sharing, user scoring, moderation, and leaderboards.

## Base URL
```
http://localhost:3000
```

## Authentication

The system uses JWT-based authentication with magic links:
- Users authenticate using `@g.bracu.ac.bd` email addresses only
- Magic links are sent via email for authentication
- JWT tokens are required for protected endpoints

### Authentication Flow
1. `POST /auth/send-magic-link` - Request magic link
2. `GET /auth/verify-magic-link?token=<token>` - Verify and get JWT
3. Include JWT in `Authorization: Bearer <token>` header for protected endpoints

---

## User Requirements & API Flows

### 1. **Admin Course Management**

#### ✅ **As an admin I should be able to add courses**

**Endpoint:** `POST /courses`
**Auth:** Admin required
**Request:**
```json
{
  "code": "CSE110",
  "name": "Programming Language I", 
  "department": "CSE",
  "credits": 3,
  "description": "Introduction to programming using C language"
}
```
**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "code": "CSE110",
  "name": "Programming Language I",
  "department": "CSE", 
  "credits": 3,
  "description": "Introduction to programming using C language",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### ✅ **As an admin I should be able to edit courses**

**Endpoint:** `PATCH /courses/:id`
**Auth:** Admin required
**Request:**
```json
{
  "name": "Updated Course Name",
  "description": "Updated description"
}
```
**Response:** Updated course object

#### ✅ **As an admin I should be able to delete courses**

**Endpoint:** `DELETE /courses/:id`
**Auth:** Admin required
**Response:** `204 No Content`

---

### 2. **Course Discovery & Search**

#### ✅ **As a user I should be able to search for and filter courses**

**Endpoint:** `GET /courses/search`
**Auth:** None required
**Query Parameters:**
- `q` - Search term (searches name, code, description)
- `department` - Filter by department (e.g., "CSE", "MAT")
- `credits` - Filter by credit hours (1-10)
- `limit` - Results per page (default: 20)
- `offset` - Skip results (default: 0)

**Examples:**
```
GET /courses/search?q=programming
GET /courses/search?department=CSE&credits=3
GET /courses/search?q=data&department=CSE&limit=10&offset=0
```

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "code": "CSE110", 
    "name": "Programming Language I",
    "department": "CSE",
    "credits": 3,
    "description": "Introduction to programming using C language"
  }
]
```

**Additional Course Endpoints:**
- `GET /courses` - Get all courses
- `GET /courses/:id` - Get course by ID
- `GET /courses/code/:code` - Get course by code

---

### 3. **Material Management**

#### ✅ **As a user I should be able to find all the materials for a particular course**

**Endpoint:** `GET /materials?courseId=<courseId>`
**Auth:** None required
**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439013",
    "courseId": "507f1f77bcf86cd799439012",
    "semester": "Spring 2024",
    "faculty": "Dr. Sarah Johnson", 
    "title": "Week 1: Introduction to Programming",
    "type": "notes",
    "description": "Introduction to programming concepts",
    "files": [
      {
        "name": "Week1_Notes.pdf",
        "url": "https://example.com/week1-notes.pdf",
        "size": "1.2MB"
      }
    ],
    "uploadedBy": "507f1f77bcf86cd799439011",
    "reportCount": 0,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### ✅ **As a logged in user I should be able to upload materials**

**Endpoint:** `POST /materials`
**Auth:** JWT required + Not banned
**Request:**
```json
{
  "courseId": "507f1f77bcf86cd799439012",
  "semester": "Spring 2024", 
  "faculty": "Dr. Sarah Johnson",
  "title": "Assignment 1: Basic Programming",
  "type": "assignment",
  "description": "First programming assignment",
  "files": [
    {
      "name": "Assignment1.pdf",
      "url": "https://example.com/assignment1.pdf", 
      "size": "180KB"
    }
  ]
}
```

**Flow:**
1. User uploads material
2. System awards 10 points to user automatically
3. User's `score` and `uploadCount` are incremented
4. Material is saved and returned

**Response:** Created material object

#### ✅ **As a logged in user I should be able to report materials**

**Endpoint:** `POST /materials/:id/report`
**Auth:** JWT required
**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "reportCount": 1,
  "reportedBy": ["507f1f77bcf86cd799439011"],
  // ... other material fields
}
```

---

### 4. **Moderation**

#### ✅ **As a moderator I should be able to view reported materials**

**Endpoint:** `GET /materials/reports`
**Auth:** Moderator/Admin required
**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439013",
    "title": "Reported Material",
    "reportCount": 3,
    "reportedBy": [
      {
        "email": "reporter1@g.bracu.ac.bd"
      }
    ],
    "uploadedBy": {
      "email": "uploader@g.bracu.ac.bd"  
    },
    "courseId": {
      "code": "CSE110",
      "name": "Programming Language I"
    }
  }
]
```

#### ✅ **As a moderator I should be able to remove inappropriate materials**

**Endpoint:** `DELETE /materials/:id`
**Auth:** Moderator/Admin required
**Response:** `204 No Content`

**Additional Moderation Endpoints:**
- `PATCH /materials/:id` - Edit materials (Moderator/Admin)
- `GET /materials/:id` - View specific material

#### ✅ **As a moderator I should be able to ban users from uploading**

**Endpoint:** `POST /users/:id/ban`
**Auth:** Moderator/Admin required
**Request:**
```json
{
  "reason": "Inappropriate content uploads"
}
```
**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "email": "user@g.bracu.ac.bd",
  "isBanned": true,
  "bannedAt": "2024-01-01T00:00:00.000Z",
  "bannedBy": "507f1f77bcf86cd799439014"
}
```

**Unban User:**
**Endpoint:** `DELETE /users/:id/ban`
**Auth:** Moderator/Admin required

**Ban Enforcement:**
- Banned users cannot upload materials (protected by `NotBannedGuard`)
- Returns `403 Forbidden: User is banned from uploading materials`

---

### 5. **Scoring System**

#### ✅ **As a user I should get scores for uploading content**

**Automatic Flow:**
1. User uploads material via `POST /materials`
2. System automatically:
   - Awards 10 points to user
   - Increments user's `uploadCount` by 1
   - Updates user's total `score`

**User Profile with Scoring:**
**Endpoint:** `GET /auth/profile`
**Auth:** JWT required
**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "user@g.bracu.ac.bd", 
  "role": "student",
  "score": 50,
  "uploadCount": 5,
  "isBanned": false,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

### 6. **Leaderboard**

#### ✅ **The system should show a leaderboard of all users scores**

**Endpoint:** `GET /users/leaderboard`
**Auth:** None required
**Query Parameters:**
- `limit` - Number of users to return (default: 10)
- `offset` - Skip users (default: 0) 

**Examples:**
```
GET /users/leaderboard
GET /users/leaderboard?limit=20&offset=10
```

**Response:**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "email": "topuser@g.bracu.ac.bd",
    "score": 150,
    "uploadCount": 15
  },
  {
    "id": "507f1f77bcf86cd799439012", 
    "email": "user2@g.bracu.ac.bd",
    "score": 120,
    "uploadCount": 12
  }
]
```

**Sorting:** Users are sorted by:
1. Score (descending)
2. Upload count (descending, as tiebreaker)

---

## Authentication & Authorization

### User Roles
- **regular** (default) - Can view, upload, report materials
- **moderator** - Can moderate materials, ban users  
- **admin** - Full access including course management

### Guards
- `JwtAuthGuard` - Requires valid JWT token
- `AdminGuard` - Requires admin role
- `ModeratorGuard` - Requires moderator or admin role
- `NotBannedGuard` - Prevents banned users from uploading

### Authentication Endpoints
```
POST /auth/send-magic-link    # Send magic link to email
GET /auth/verify-magic-link   # Verify magic link, get JWT
GET /auth/profile             # Get current user profile
```

---

## Database Seeding

**Endpoint:** `POST /courses/database/seed`
**Auth:** None required
**Purpose:** Seeds database with sample courses and materials for development

---

## Error Responses

### Common HTTP Status Codes
- `400 Bad Request` - Invalid input/validation errors
- `401 Unauthorized` - Missing or invalid JWT token
- `403 Forbidden` - Insufficient permissions or banned user
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists

### Example Error Response
```json
{
  "statusCode": 403,
  "message": "User is banned from uploading materials",
  "error": "Forbidden"
}
```

---

## Material Types

The system supports various material types:
- `outline` - Course outlines
- `notes` - Lecture notes
- `slides` - Presentation slides  
- `assignment` - Assignments
- `quiz` - Quizzes
- `midterm` - Midterm exams
- `final` - Final exams
- `code` - Code samples
- `video` - Video content

---

## Rate Limiting & Validation

- Email addresses must end with `@g.bracu.ac.bd`
- Course codes must be unique
- Credits must be between 0-10
- File uploads include name, URL, and size
- All inputs are validated using DTOs with class-validator

This completes the API documentation covering all user requirements and system flows.