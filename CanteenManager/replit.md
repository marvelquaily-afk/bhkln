# Overview

This is a Progressive Web App (PWA) called "Cantine Scolaire" designed to facilitate meal management in a school environment. The application is built as a full-stack TypeScript solution with a React frontend and Express backend, featuring role-based access control for students, admins, and high admins. The app handles menu management, order processing, user account management, and blog announcements with a clean, mobile-first interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **UI Library**: Custom design system built on Radix UI primitives with Tailwind CSS
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for client-side routing
- **PWA Features**: Service worker for offline functionality, web app manifest for installability
- **Styling**: Tailwind CSS with CSS variables for theming, role-based color schemes

## Backend Architecture
- **Runtime**: Node.js with Express framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with role-based authorization middleware
- **Session Management**: Express sessions with PostgreSQL storage
- **File Structure**: Modular design with separate route handlers and storage layer

## Authentication & Authorization
- **Primary Auth**: Replit OAuth integration for seamless development environment login
- **Role System**: Three-tier hierarchy (student, admin, highadmin) with progressive permissions
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Account Creation**: Admin-approved registration workflow for new users

## Data Storage
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema**: Shared TypeScript schema between frontend and backend
- **Migrations**: Drizzle Kit for database schema management

## Key Design Patterns
- **Monorepo Structure**: Shared types and utilities between client/server
- **Type Safety**: End-to-end TypeScript with Zod validation
- **Component Architecture**: Reusable UI components with consistent theming
- **Progressive Enhancement**: Works offline with cached data and service worker
- **Role-Based UI**: Dynamic interface elements based on user permissions

# External Dependencies

## Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database queries and schema management

## Authentication
- **Replit OAuth**: Primary authentication provider for development environment
- **Express Session**: Session management with PostgreSQL store

## UI & Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography

## Development & Build
- **Vite**: Frontend build tool with HMR and optimization
- **ESBuild**: Backend bundling for production deployment
- **TypeScript**: Static typing across the entire stack

## Core Libraries
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with validation
- **Wouter**: Lightweight client-side routing
- **Zod**: Runtime type validation for API boundaries