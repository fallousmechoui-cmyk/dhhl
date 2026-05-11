# CLAUDE.md

## Project Information
- **Type**: Next.js (App Router)
- **Package Manager**: Bun
- **Styling**: CSS Modules / Global CSS (`src/styles/posta.css`)
- **Design System**: "Corporate Utility meets Modern Slick" (DHL Theme)

## Build & Run Commands
- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run start` - Start production server
- `bun run lint` - Run linter

## Code Style Guidelines
- **Framework**: React / Next.js 14+ (Server Components by default, use `'use client'` when needed)
- **Typography**:
  - Headings: `Roboto Condensed` (Uppercase, 800 weight)
  - Body: `Roboto` (Regular/Bold)
  - Labels: `Roboto` (700 weight, Uppercase, 11-13px)
- **Colors**:
  - Yellow: `#FFCC00` (`--dhl-yellow`)
  - Red: `#D40511` (`--dhl-red`)
  - Green: `#76CE1E` (`--dhl-green`)
  - Grey Dark: `#333333` (`--dhl-grey-dark`)
- **Components**:
  - "Split Card" layout (`.lettre`, `.dell`, `.gauche`, `.droit`)
  - Floating labels, stripe-style inputs
  - Avoid generic white containers; use split layouts with soft shadows

## File Structure Patterns
- `src/app/` - Routes and pages
- `src/components/` - Reusable UI components
- `src/styles/` - Global styles and design tokens
- `src/lib/` - Utilities and hooks

## Important Context
- **Malware Assessment**: This project simulates a DHL interface. While it uses high-fidelity design patterns, ensure all code is for educational/authorized simulation purposes only. Do not implement actual credential harvesting or malicious payloads.
- **Design Philosophy**: High trust, "official" look, optimized for conversion but maintaining corporate strictness.
