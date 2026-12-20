# Mission 2027

An AI-powered learning and career development dashboard
designed to track engineering skills, practical projects,
and professional milestones.

Built with Next.js, TypeScript, Supabase, and Google Gemini.

## Overview

Mission 2027 transforms a structured engineering roadmap
into an interactive, measurable learning experience.

The application combines traditional task management
with natural-language AI processing, allowing users to
describe their daily activities and receive intelligent
progress suggestions.

## Dashboard

![Mission 2027 Dashboard](docs/screenshots/overview.png)

## AI-Powered Check-in

![AI Check-in](docs/screenshots/ai-checkin.png)

The Gemini integration interprets natural-language learning
summaries and matches them against predefined objectives.

The system generates structured suggestions for:

- Task completion
- Learning progress
- Study-time tracking
- Project status
- Learning journal entries
- Challenges and blockers

Users review and approve suggestions before they are
committed to the database.

## Engineering Roadmap

![Engineering Roadmap](docs/screenshots/roadmap.png)

The application includes 193 learning objectives across
seven engineering phases:

| Phase | Focus |
|---|---|
| 1 | Workflow automation with n8n |
| 2 | Programming and databases |
| 3 | Agentic AI |
| 4 | Retrieval-Augmented Generation |
| 5 | Production engineering |
| 6 | Forward Deployed Engineering |
| 7 | Portfolio and career preparation |

## Key Features

- AI-assisted progress tracking
- Roadmap and milestone management
- Calendar-based task management
- Daily study-time tracking
- Learning journal
- Practical project management
- Weekly progress reviews
- Responsive desktop and mobile interface
- Cloud-synchronized data
- Secure user authentication
- Database-level access control
- Human-in-the-loop AI approval

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web application |
| TypeScript | Type-safe application development |
| Tailwind CSS | Responsive user interface |
| Supabase | PostgreSQL database and authentication |
| Google Gemini | Structured AI analysis |
| GitHub | Version control |
| Vercel | Deployment platform |

## System Architecture

```mermaid
flowchart TD
    A[User Interface] --> B[Next.js Application]
    B --> C[Supabase Authentication]
    B --> D[AI Check-in API]
    D --> E[Google Gemini API]
    E --> F[Structured Suggestions]
    F --> G[Validation and Review]
    G --> H[User Approval]
    H --> I[Supabase PostgreSQL]
    I --> A
```

## AI Engineering Approach

The AI integration follows a controlled workflow:

1. Receive a non-confidential learning summary.
2. Verify the authenticated user.
3. Provide relevant roadmap objectives to Gemini.
4. Generate structured JSON suggestions.
5. Validate task identifiers and supporting evidence.
6. Present suggested changes for human approval.
7. Persist approved updates to PostgreSQL.

The language model does not receive direct database
write access.

## Security

- Supabase authentication
- Row Level Security policies
- User-owned database records
- Server-side Gemini API integration
- Owner-restricted AI endpoint
- Environment-based secret management
- Validation of AI-generated suggestions
- Human approval before AI-suggested updates

Sensitive environment variables are excluded from
version control.

## Database Structure

The application uses three primary tables:

| Table | Responsibility |
|---|---|
| mission_tasks | Learning objectives and task progress |
| daily_checkins | Study hours and journal entries |
| phase_projects | Practical project progress |

## Getting Started

### Prerequisites

- Node.js
- npm
- Supabase account
- Gemini API key

### Clone the repository

```bash
git clone https://github.com/Sherazalee/mission-2027.git
cd mission-2027
npm install
```

### Environment Configuration

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
GEMINI_API_KEY=your_gemini_api_key
MISSION_OWNER_EMAIL=your_login_email
```

Configure the required Supabase database tables,
Row Level Security policies, and authentication
before running the application.

Never commit `.env.local` or private credentials.

### Start Development Server

```bash
npm run dev
```

Visit:

http://localhost:3000

### Production Build

```bash
npm run build
```

## Future Improvements

- Public demonstration mode with sample data
- Progress analytics and learning insights
- Automated weekly learning reports
- GitHub activity integration
- AI-assisted learning recommendations
- Progressive Web App support
- Automated integration tests
- Transactional progress updates

## Project Objective

This project demonstrates practical experience in:

- Full-stack development
- LLM API integration
- AI-generated structured outputs
- Database design
- Authentication and authorization
- Human-in-the-loop AI systems
- Responsive application development

## Developer

**Sheraz Ali**

IT Graduate | SEO Strategist | Aspiring AI Solutions Engineer

[GitHub Profile](https://github.com/Sherazalee)

---

Built as part of a structured journey toward
Forward Deployed Engineering.