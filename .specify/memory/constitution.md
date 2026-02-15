<!--
  Sync Impact Report
  ─────────────────────────────────────────────────────
  Version change: 1.0.0 → 1.0.1
  Modified principles: None
  Added sections: None
  Removed sections: None
  Changes: Renamed project from "Homy" to "EstateVista"
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ no changes needed
    - .specify/templates/spec-template.md ✅ no changes needed
    - .specify/templates/tasks-template.md ✅ no changes needed
  Follow-up TODOs: None
-->

# EstateVista Constitution

## Core Principles

### I. DRY & Best Practices (NON-NEGOTIABLE)

- Code MUST follow the DRY (Don't Repeat Yourself) principle at all times.
- Duplicated logic MUST be extracted into shared utilities, custom hooks,
  or helper functions.
- Every piece of reusable logic MUST live in a single source of truth.
- Follow established React and Next.js best practices for performance,
  accessibility, and maintainability.

### II. Arrow Functions & Named Exports

- All React components (except `page.tsx` files) MUST use arrow function
  syntax with named exports:
  ```tsx
  export const MyComponent = () => { ... };
  ```
- `page.tsx` files MUST use `export default` as required by Next.js:
  ```tsx
  const HomePage = () => { ... };
  export default HomePage;
  ```
- Utility functions and helpers MUST also use arrow function syntax.

### III. Custom Hooks & Logic Separation (NON-NEGOTIABLE)

- Components and JSX MUST contain zero business logic, data fetching,
  or state transformation code.
- All logic MUST be extracted into custom hooks located in a co-located
  `hooks/` directory.
- The component file MUST only destructure values from hooks and render
  JSX — nothing else.
- Example structure:
  ```
  src/app/home/
  ├── page.tsx            # Default export, renders UI only
  ├── hooks/
  │   ├── useHomeData.ts  # Data fetching / state logic
  │   └── useHomeFilters.ts
  └── validation.ts       # Zod schemas for this route
  ```

### IV. Co-located Feature Structure

- Each route/feature MUST follow the co-location pattern:
  ```
  src/app/<feature>/
  ├── page.tsx
  ├── hooks/              # Custom hooks for this feature
  ├── validation.ts       # Zod schemas + react-hook-form config
  └── components/         # Feature-specific components (if needed)
  ```
- Shared components live in `src/components/`.
- Shared hooks live in `src/hooks/`.
- Shared utilities live in `src/utils/`.

### V. Form Validation with Zod & React Hook Form

- All form validation MUST use Zod schemas paired with React Hook Form.
- Zod schemas MUST be defined in a dedicated `validation.ts` file
  co-located with the feature that uses them.
- Shared/reusable schemas MUST live in `src/utils/validation/` or a
  shared validation module.
- Form components MUST use `useForm` with `zodResolver` — no inline
  validation logic in components.

### VI. Simplicity & YAGNI

- Start with the simplest solution that meets current requirements.
- Do NOT add abstractions, configuration options, or features for
  hypothetical future needs.
- Three similar lines of code are preferable to a premature abstraction.
- Complexity MUST be justified with a concrete, immediate need.

### VII. Type Safety

- TypeScript strict mode MUST be respected.
- All component props MUST have explicit type definitions.
- Shared types live in `src/types/`.
- Avoid using `any` — use `unknown` with type guards when the type
  is genuinely uncertain.

## Project Structure & Conventions

- **Framework**: Next.js 14 (App Router) with TypeScript
- **State Management**: Redux Toolkit (`src/redux/`)
- **Styling**: Bootstrap 5 + custom SCSS (`src/styles/`)
- **Forms**: React Hook Form + Zod (`@hookform/resolvers`)
- **Package Manager**: pnpm (preferred) or npm
- **Source Root**: `src/`
  ```
  src/
  ├── app/          # Next.js App Router pages
  ├── components/   # Shared reusable components
  ├── hooks/        # Shared custom hooks
  ├── layouts/      # Layout components
  ├── modals/       # Modal components
  ├── redux/        # Redux Toolkit store, slices
  ├── data/         # Static data / constants
  ├── styles/       # Global and module styles
  ├── types/        # Shared TypeScript types
  ├── ui/           # Base UI primitives
  └── utils/        # Shared utility functions
  ```

## Development Workflow

- All PRs and code reviews MUST verify compliance with this
  constitution before approval.
- New components MUST be created with arrow function + named export
  pattern (except page.tsx).
- New features with forms MUST include a `validation.ts` with Zod
  schemas.
- New features with any logic MUST extract that logic into `hooks/`
  directory custom hooks.
- Refactoring existing code to match these principles is encouraged
  when touching a file for other reasons, but NOT required as a
  standalone effort unless explicitly requested.

## Governance

- This constitution supersedes all other coding conventions for
  the EstateVista project.
- Amendments require documentation of the change, rationale, and
  version bump.
- Version follows semantic versioning:
  - MAJOR: Principle removed or fundamentally redefined.
  - MINOR: New principle added or existing one materially expanded.
  - PATCH: Clarifications, typo fixes, non-semantic refinements.

**Version**: 1.0.1 | **Ratified**: 2026-02-14 | **Last Amended**: 2026-02-14
