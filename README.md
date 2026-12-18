# ReviewIQ

**AI-Powered Intelligent Code Review Platform**

ReviewIQ is an AI-powered code review platform designed to help software development teams improve code quality, identify potential defects, detect security vulnerabilities, and maintain consistent engineering standards.

The platform aims to combine deterministic code analysis with AI-assisted reasoning to provide contextual, actionable feedback on pull requests.

---

## 1. Project Status

**Current Phase: Phase 01 — Foundation**

ReviewIQ is under active development. The current focus is establishing the application architecture, authentication, organization management foundations, and development infrastructure.

### Implemented

- pnpm monorepo using Turborepo
- Next.js frontend scaffold
- NestJS backend application
- PostgreSQL database integration
- Prisma ORM and initial database migration
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Organization creation during registration
- Organization membership management foundations
- Organization-level authorization
- Role-based access control (RBAC)
- Request validation using class-validator
- Docker Compose configuration for PostgreSQL and Redis
- Background worker scaffold
- Shared TypeScript package foundations

### Planned

- Complete organization management
- GitHub App integration
- Repository connection and management
- Pull request and code diff processing
- Repository context retrieval
- AST-based code analysis
- Static security analysis
- AI-powered code review
- Asynchronous review processing
- Review findings and feedback management
- Code quality metrics and dashboard
- Additional Git provider integrations

---

## 2. Project Objectives

ReviewIQ aims to address common challenges in software development:

- **Defect Detection:** Identify logical errors, potential bugs, and problematic code patterns.
- **Security Analysis:** Detect common security vulnerabilities and unsafe coding practices.
- **Code Quality:** Evaluate maintainability, readability, and design practices.
- **Contextual Reviews:** Understand related repository files instead of analysing changed lines in isolation.
- **Developer Productivity:** Reduce repetitive manual review work.
- **Team Insights:** Provide visibility into code quality and review trends.

---

## 3. Core Features

The following describes the intended platform capabilities.

| Feature | Description | Status |
|---|---|---|
| Authentication | Secure user registration and login | Implemented |
| Organization Management | Manage organizations and memberships | Implemented |
| Role-Based Access | Restrict access based on organization roles | Foundation Implemented |
| GitHub Integration | Connect repositories through GitHub Apps | In-Progress |
| Pull Request Analysis | Retrieve and analyse pull request changes | Planned |
| AI Code Review | Generate contextual review findings | Planned |
| Security Analysis | Detect security-related issues | Planned |
| Review Dashboard | Display findings and code quality metrics | Planned |

---

## 4. Technology Stack

### Frontend

- **Next.js:** React framework for the web application.
- **React:** Component-based user interface development.
- **TypeScript:** Static typing and maintainable application code.
- **Tailwind CSS:** Utility-first styling.

### Backend

- **Node.js:** JavaScript runtime.
- **NestJS:** Modular and scalable backend framework.
- **TypeScript:** Type-safe backend development.
- **JWT:** Token-based authentication.
- **bcrypt:** Password hashing.
- **class-validator:** Request validation.

### Database and Infrastructure

- **PostgreSQL:** Relational database.
- **Prisma ORM:** Database access and schema management.
- **Redis:** Planned queue and background-processing infrastructure.
- **BullMQ:** Planned asynchronous job processing.
- **Docker Compose:** Local infrastructure management.

### AI and Code Analysis — Planned

- **Ollama / LLM APIs:** Language model integration.
- **Tree-sitter:** Syntax and AST-based code analysis.
- **Semgrep Community:** Static application security testing.
- **pgvector:** Vector-based repository context retrieval.

### Development Tools

- pnpm
- Turborepo
- Git and GitHub
- Postman
- Docker Desktop

---

## 5. System Architecture

ReviewIQ follows a **modular monolith architecture with asynchronous background workers**.

This approach keeps related functionality within a single backend application while maintaining clear module boundaries. Background processing is handled separately to support resource-intensive code analysis.

### High-Level Architecture

```text
                  Developer
                      |
                      v
                Next.js Web App
                      |
                      v
                NestJS API
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
       Auth       Organization  Git Provider
      Module       Module        Module
          |           |           |
          +-----------+-----------+
                      |
                      v
                  PostgreSQL
                      |
                      v
                 Redis Queue
                      |
                      v
                Worker Process
                      |
                      v
                AI Review Engine
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
       AST /       Security     LLM-Based
       Parsing     Analysis     Reasoning
          |           |           |
          +-----------+-----------+
                      |
                      v
               Review Findings
                      |
                      v
                Web Dashboard
```

*Note: This diagram represents the planned overall architecture. Several components are not implemented yet.*

### Architectural Approach

- **API Layer:** Handles HTTP requests, authentication, authorization, and application operations.
- **Business Modules:** Separate responsibilities such as authentication, organizations, repositories, and reviews.
- **Database Layer:** Stores users, organizations, memberships, repositories, and review data.
- **Worker Layer:** Executes background tasks without blocking API requests.
- **AI Engine:** Coordinates code analysis and language model reasoning.
- **Git Provider Layer:** Abstracts integrations with external Git platforms.

---

## 6. Planned AI Code Review Pipeline

The intended review process consists of several stages.

1. **Pull Request Extraction:** Retrieve pull request metadata, changed files, and code diffs.
2. **Repository Context Retrieval:** Identify related functions, dependencies, and relevant files.
3. **Deterministic Analysis:** Perform syntax analysis and static security checks.
4. **AI Reasoning:** Use an LLM to evaluate logic, architecture, maintainability, and potential defects.
5. **Finding Validation:** Validate file paths, line references, severity, and confidence.
6. **Result Generation:** Produce structured review findings.
7. **Feedback and Reporting:** Present findings through the dashboard and eventually Git provider integrations.

The combination of deterministic analysis and AI reasoning is intended to reduce unsupported or irrelevant review comments.

---

## 7. Database Design

ReviewIQ currently uses PostgreSQL with Prisma ORM.

### Current Models

**User**
- `id`
- `email`
- `name`
- `passwordHash`
- `createdAt`
- `updatedAt`

**Organization**
- `id`
- `name`
- `slug`
- `createdAt`
- `updatedAt`

**Membership**
- `id`
- `userId`
- `organizationId`
- `role`
- `createdAt`

### Relationships

- A user can belong to multiple organizations.
- An organization can have multiple members.
- Membership connects users and organizations.
- Each membership has an organization-level role.
- The combination of `userId` and `organizationId` must be unique.

### Organization Roles

| Role | Intended Responsibility |
|---|---|
| OWNER | Full organization control |
| ADMIN | Organization administration |
| MEMBER | Standard organization access |

The current database schema defines these roles. Additional permission rules can be introduced as organization management develops.

---

## 8. Authentication and Authorization

ReviewIQ uses JWT-based authentication and organization-level authorization.

### Registration

The registration process:

1. Validates the submitted information.
2. Checks whether the email is already registered.
3. Hashes the password using bcrypt.
4. Creates the user.
5. Creates an organization.
6. Creates an OWNER membership.
7. Stores the related records within a database transaction.

### Login

The login process:

1. Finds the user using their email address.
2. Compares the submitted password against the stored bcrypt hash.
3. Retrieves the user's organization membership.
4. Generates a signed JWT access token.
5. Returns the authenticated user and organization details.

### Authorization Layers

- **JwtAuthGuard:** Validates the JWT and authenticates the user.
- **OrganizationGuard:** Verifies the user's organization membership.
- **RolesGuard:** Checks whether the user's role is permitted.
- **Roles Decorator:** Defines the roles allowed to access an endpoint.

### Security Practices

- Passwords are never stored in plaintext.
- Passwords are hashed using bcrypt.
- JWT secrets are stored in environment variables.
- Protected endpoints require authentication.
- Organization membership is checked before accessing protected organization resources.
- DTO validation is applied to incoming requests.

---

## 9. Project Structure

```text
ReviewIQ/
│
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   └── schema.prisma
│   │   └── src/
│   │       ├── auth/
│   │       │   ├── decorators/
│   │       │   ├── dto/
│   │       │   ├── guards/
│   │       │   ├── auth.controller.ts
│   │       │   ├── auth.module.ts
│   │       │   └── auth.service.ts
│   │       ├── prisma/
│   │       │   ├── prisma.module.ts
│   │       │   └── prisma.service.ts
│   │       ├── app.controller.ts
│   │       ├── app.module.ts
│   │       ├── app.service.ts
│   │       └── main.ts
│   │
│   ├── web/
│   │   └── src/
│   │
│   └── worker/
│       └── src/
│           └── index.ts
│
├── packages/
│   ├── shared-types/
│   ├── ai-engine/
│   ├── code-analysis/
│   └── git-providers/
│
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
├── package.json
├── pnpm-lock.yaml
└── README.md
```

*This structure highlights the current application layout. Individual packages and modules will expand as development progresses.*

---

## 10. Prerequisites

Install the following before running the project:

- Node.js 24 or later
- pnpm 12.29.0
- Docker Desktop
- Git

---

## 11. Getting Started

### Step 1 — Clone the Repository

```bash
git clone https://github.com/Chandula2324/ReviewIQ-AI-powered-code-review-assistance-.git

cd ReviewIQ-AI-powered-code-review-assistance-
```

### Step 2 — Install Dependencies

```bash
pnpm install
```

### Step 3 — Start Infrastructure

Start PostgreSQL and Redis:

```bash
docker compose up -d
```

Verify the containers:

```bash
docker compose ps
```

### Step 4 — Configure Environment Variables

Create a `.env` file inside `apps/api` using `apps/api/.env.example` as the template.

Example:

```env
DATABASE_URL="postgresql://reviewiq:reviewiq_dev@localhost:5432/reviewiq?schema=public"

JWT_SECRET="replace-with-a-secure-random-secret"

JWT_EXPIRES_IN="1d"

PORT=4000
```

Generate your own secure JWT secret. Never commit actual secrets or environment files to Git.

### Step 5 — Run Database Migrations

From the project root:

```bash
cd apps/api

pnpm exec prisma migrate dev

pnpm exec prisma generate
```

### Step 6 — Start the Applications

Return to the project root:

```bash
cd ../..

pnpm dev
```

Expected development addresses:

| Application | Address |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:4000 |

---

## 12. Authentication API

Base URL:

```text
http://localhost:4000
```

### Register

`POST /auth/register`

Request body:

```json
{
  "name": "Developer",
  "organizationName": "Example Organization",
  "email": "developer@example.com",
  "password": "StrongPassword123"
}
```

Creates a user, organization, and OWNER membership.

### Login

`POST /auth/login`

Request body:

```json
{
  "email": "developer@example.com",
  "password": "StrongPassword123"
}
```

Returns an access token and authenticated user and organization details.

### Get Profile

`GET /auth/profile`

Requires a valid JWT access token.

Authorization header:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Returns authenticated user and organization information.

### Test Role-Based Authorization

`GET /auth/admin-test`

Requires a valid JWT and an OWNER or ADMIN role.

### API Summary

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/profile` | Retrieve authenticated profile |
| GET | `/auth/admin-test` | Test OWNER/ADMIN access |

---

## 13. Testing

The authentication endpoints have been manually tested using Postman.

Verified scenarios include:

- Successful user registration.
- Organization creation during registration.
- Password hashing.
- Successful login.
- JWT generation.
- Access to protected endpoints with a valid token.
- Rejection of requests without a token.
- Role-based authorization.
- Request validation.
- Database connectivity.

Automated unit and integration test coverage will expand as additional modules are implemented.

---

## 14. Development Roadmap

| Phase | Focus | Status |
|---|---|---|
| Phase 01 | Monorepo, infrastructure, authentication foundations | Completed |
| Phase 02 | Organization and user management | Completed |
| Phase 03 | GitHub integration and repository management | In Progress |
| Phase 04 | Pull request extraction and diff processing | Planned |
| Phase 05 | Static analysis and repository context | Planned |
| Phase 06 | AI-powered review engine | Planned |
| Phase 07 | Background processing and review orchestration | Planned |
| Phase 08 | Dashboard, metrics, and feedback | Planned |
| Phase 09 | Testing, optimization, and deployment | Planned |

---

## 15. Engineering Principles

ReviewIQ is being developed with the following principles:

- **Modularity:** Keep application responsibilities separated into well-defined modules.
- **Type Safety:** Use TypeScript throughout the application.
- **Security First:** Apply secure authentication, authorization, and input validation.
- **Scalability:** Use asynchronous processing for resource-intensive operations.
- **Maintainability:** Prefer readable, testable, and maintainable code.
- **Reliability:** Combine deterministic analysis with AI-generated insights.

---

## 16. License

License information will be added when the project licensing model is finalized.

---

**ReviewIQ — Making Code Reviews More Intelligent.**
