# Overview

TechEvents is a German-language event management system designed for technical events. The application allows administrators to create and manage events with associated tasks, while providing viewers with read-only access to event information. The system features a clean, modern interface built with React and TypeScript, focusing on simplicity and user experience.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built as a single-page application using:
- **React 18** with TypeScript for component development
- **Vite** as the build tool and development server
- **Wouter** for client-side routing instead of React Router
- **shadcn/ui** component library with Radix UI primitives
- **TailwindCSS** for styling with a custom design system
- **TanStack Query** for server state management and API caching

The application follows a component-based architecture with:
- Shared UI components in `/components/ui/`
- Feature-specific components like `EventCard` and `EventModal`
- Custom hooks for mobile detection and toast notifications
- Centralized authentication state management

## Backend Architecture

The backend uses a Node.js/Express architecture with:
- **Express.js** server with middleware for logging and error handling
- **TypeScript** throughout the entire stack
- **In-memory storage** implementation as the primary data layer
- Session-based authentication with simple username/password login
- RESTful API design with role-based access control (admin vs viewer)

The server structure includes:
- Route handlers in `/server/routes.ts`
- Storage abstraction layer in `/server/storage.ts`
- Development-specific Vite integration for hot reloading

## Data Storage Solutions

The application currently uses:
- **In-memory storage** (`MemStorage` class) for development and demonstration
- **Drizzle ORM** configuration prepared for PostgreSQL migration
- **Schema definitions** using Drizzle with Zod validation
- Database schema supports users, events, tasks with proper relationships

The storage interface (`IStorage`) provides abstraction for:
- User management (authentication, role-based access)
- Event CRUD operations
- Task management with event associations
- Combined operations for events with tasks

## Authentication and Authorization

Simple but effective authentication system:
- **Session-based authentication** using in-memory session storage
- **Role-based access control** with admin and viewer roles
- **Bearer token** authentication for API requests
- Client-side auth state management with automatic session validation
- Protected routes and admin-only functionality

Default credentials:
- Admin: `admin` / `admin123`
- Viewer: `viewer` / `viewer123`

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless** - PostgreSQL serverless driver
- **drizzle-orm** and **drizzle-kit** - Database ORM and migrations
- **@tanstack/react-query** - Server state management
- **@radix-ui/** components - Accessible UI primitives
- **class-variance-authority** - Component variant management
- **wouter** - Lightweight routing library

### Development Tools
- **Vite** with React plugin for development and building
- **@replit/** plugins for Replit environment integration
- **tsx** for TypeScript execution in development
- **esbuild** for production builds

### UI and Styling
- **TailwindCSS** with PostCSS for styling
- **Lucide React** for icons
- **Inter font family** loaded from Google Fonts
- Custom CSS variables for theming and design tokens

The application is configured for easy deployment on Replit with development-specific features like runtime error overlays and cartographer integration for debugging.