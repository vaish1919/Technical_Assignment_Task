# Overview

This is a full-stack student management system built with React frontend and Express backend. The application provides dual access for administrators and students, with role-based authentication and comprehensive CRUD operations for student management. Administrators can register, view, edit, and manage students, while students have their own dashboard and profile management capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: TanStack Query (React Query) for server state management and API calls
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with separate routes for admin and student operations
- **Authentication**: Dual authentication system:
  - Replit Auth for admin users using OpenID Connect
  - Custom session-based authentication for students with bcrypt password hashing
- **File Handling**: Multer middleware for profile photo uploads with file validation and storage

## Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL with connection pooling
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple

## Authentication and Authorization
- **Admin Authentication**: Replit's OpenID Connect integration with mandatory user operations
- **Student Authentication**: Custom username/password system with bcrypt hashing
- **Session Management**: Express sessions with PostgreSQL storage for persistence
- **Authorization**: Role-based access control with separate endpoints and middleware

## External Dependencies
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit OAuth/OpenID Connect for admin authentication
- **File Storage**: Local file system for profile photo uploads
- **UI Framework**: Radix UI primitives for accessible component foundations
- **Validation**: Zod for runtime type validation and schema definition
- **Password Security**: bcrypt for secure password hashing and verification