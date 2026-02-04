# Job Scheduler & Automation System

A full-stack job scheduling and automation dashboard built for Dotix Technologies skill test.

## 🛠️ Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS
- Shadcn/ui components
- React Query for data fetching
- React Router for navigation

### Backend
- Node.js with Express
- TypeScript
- MySQL database
- Prisma ORM

## 📁 Project Structure

```
/frontend          # React + Tailwind + Shadcn UI
/backend           # Node.js + Express + Prisma + MySQL
/README.md         # This file
```

## 🗄️ Database Schema

### ER Diagram

```
┌─────────────────────────────────────┐
│              jobs                    │
├─────────────────────────────────────┤
│ id          VARCHAR(36) PK          │
│ taskName    VARCHAR(255) NOT NULL   │
│ payload     JSON                    │
│ priority    ENUM(LOW,MEDIUM,HIGH)   │
│ status      ENUM(pending,running,   │
│             completed,failed)       │
│ createdAt   DATETIME                │
│ updatedAt   DATETIME                │
│ completedAt DATETIME NULL           │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│          webhook_logs               │
├─────────────────────────────────────┤
│ id          VARCHAR(36) PK          │
│ jobId       VARCHAR(36) FK          │
│ url         VARCHAR(500)            │
│ payload     JSON                    │
│ response    JSON NULL               │
│ statusCode  INT NULL                │
│ success     BOOLEAN                 │
│ createdAt   DATETIME                │
└─────────────────────────────────────┘
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8+
- npm or yarn

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your MySQL credentials
# DATABASE_URL="mysql://user:password@localhost:3306/job_scheduler"

# Run Prisma migrations
npx prisma migrate dev

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

## 📡 API Documentation

### Base URL
`http://localhost:3001/api`

### Endpoints

#### Create Job
```http
POST /jobs
Content-Type: application/json

{
  "taskName": "Send Welcome Email",
  "payload": { "to": "user@example.com", "template": "welcome" },
  "priority": "HIGH"
}

Response: 201 Created
{
  "id": "uuid",
  "taskName": "Send Welcome Email",
  "payload": {...},
  "priority": "HIGH",
  "status": "pending",
  "createdAt": "2025-02-04T10:00:00Z",
  "updatedAt": "2025-02-04T10:00:00Z"
}
```

#### List Jobs
```http
GET /jobs
GET /jobs?status=pending
GET /jobs?priority=HIGH
GET /jobs?status=completed&priority=MEDIUM

Response: 200 OK
{
  "jobs": [...],
  "total": 10
}
```

#### Get Job Detail
```http
GET /jobs/:id

Response: 200 OK
{
  "id": "uuid",
  "taskName": "...",
  ...
}
```

#### Run Job
```http
POST /run-job/:id

Response: 200 OK
{
  "message": "Job started",
  "jobId": "uuid"
}

# After 3 seconds, job status changes to "completed"
# and webhook is triggered
```

#### Webhook Test Receiver
```http
POST /webhook-test

# Receives webhook payloads for local testing
```

## 🔗 Webhook Behavior

When a job completes:

1. Status is set to `completed`
2. `completedAt` timestamp is recorded
3. POST request sent to configured webhook URL

### Webhook Payload
```json
{
  "jobId": "uuid",
  "taskName": "Task Name",
  "priority": "HIGH",
  "payload": { ... },
  "completedAt": "2025-02-04T10:00:03Z"
}
```

### Webhook Configuration
Set `WEBHOOK_URL` in backend `.env` file:
```
WEBHOOK_URL=https://webhook.site/your-unique-id
```

## 🤖 AI Usage Disclosure

### Tools Used
- **Claude 3.5 Sonnet** (Anthropic) via Lovable

### What AI Helped With
1. **Project Structure**: Initial folder organization and architecture design
2. **Code Generation**: Boilerplate code for Express routes, Prisma schema, React components
3. **Documentation**: README structure and API documentation
4. **UI Components**: Tailwind styling patterns and Shadcn component usage

### Prompts Used
1. "Create a job scheduler system with React frontend, Node.js backend, and MySQL database"
2. "Generate Prisma schema for jobs table with status, priority, and webhook logging"
3. "Create React components for job dashboard with filtering and status tracking"

### Human Contributions
- Architecture decisions and trade-offs
- Error handling logic
- Business logic for job state transitions
- Testing and debugging
- Final code review and refinements

## 📸 Screenshots

(Add screenshots of your running application here)

## 🌐 Live Demo

(Add your deployed URL here if applicable)

## 📝 License

MIT
