# UNITED 42: Database & Authentication Implementation Plan

This plan outlines the steps to build a production-ready database architecture and secure authentication system for the UNITED 42 premium liquor platform.

## Database Architecture

### 1. Schema Expansion

Expand the existing PostgreSQL schema to support the full commerce lifecycle:

- **Product Details**: `product_images` and `product_specifications` tables for granular data.
- **Inventory Tracking**: `inventory_transactions` table to audit stock changes.
- **Shopping Cart**: `carts` and `cart_items` tables for server-side persistence (replacing local-only carts).
- **Payment & Verification**: `payments` and `payment_proofs` tables to handle KBZ Pay manual verification workflows.
- **Order Lifecycle**: `order_status_history` table to track order progress.
- **Content & Support**: `article_categories` for the editorial section, and `support_conversations`/`support_messages` for AI customer assistance.
- **Settings**: Specialized tables for `kbz_pay_settings`, `seo_settings`, and `contact_settings`.

### 2. Role-Based Access Control (RBAC)

- Update `app_role` enum to: `customer`, `admin`, `super_admin`.
- Implement `permissions` and `role_permissions` tables for fine-grained authorization.
- Enforce strict Row Level Security (RLS) policies to isolate customer data.

### 3. Performance Optimization

- Add database indexes on frequently queried fields: `email`, `phone`, `sku`, `slug`, `order_number`, `status`, and timestamps.
- Ensure unique constraints on business identifiers.

## Authentication & Security

### 1. Secure Authentication

- Integrate Supabase Auth with custom `profiles` synchronization.
- Implement server-side session validation to ensure the browser never becomes the source of truth for identity.
- Add `attachSupabaseAuth` middleware to TanStack Start to securely pass bearer tokens to server functions.

### 2. Authorization & Privacy

- Create a `requireRole` server function middleware to protect administrative actions.
- Implement data isolation: Customers can only access their own orders, addresses, and favorites via RLS.
- Admin dashboard access restricted strictly to `admin` and `super_admin` roles.

### 3. Validation & Safety

- Use Zod for strict input validation on all server functions.
- Implement safe error handling to prevent leaking internal database structures to the client.

## Technical Details

- **Framework**: TanStack Start v1
- **Database**: PostgreSQL (Lovable Cloud / Supabase)
- **Auth**: Supabase Auth + custom RBAC
- **Validation**: Zod
- **ORM**: Raw SQL migrations for schema (standard for Supabase integration)

### Migration Steps

1. Update roles and permissions schema.
2. Create commerce-related tables (Cart, Payment, Order History).
3. Create content and settings tables.
4. Apply RLS policies and GRANTS for all new tables.
5. Update application entry point (`src/start.ts`) with auth middleware.
