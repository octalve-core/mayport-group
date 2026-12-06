# Mayport Group feature structure

Public and protected pages are implemented as independent feature folders. Runtime page content is not supplied by a central page factory.

```text
src/features/services/upstream/
├── page.tsx
├── data.ts
├── types.ts
├── components/
│   ├── upstream-capability-card.tsx
│   └── upstream-process-step.tsx
└── sections/
    ├── upstream-hero.tsx
    ├── upstream-overview.tsx
    ├── upstream-capabilities.tsx
    ├── upstream-expertise.tsx
    ├── upstream-safety.tsx
    ├── upstream-process.tsx
    └── upstream-cta.tsx
```

The same principle is used for company, services, projects, sustainability, media, careers, contact, administration and staff-workspace modules. Shared files are limited to genuine system-level concerns such as navigation, layout, authentication, database access, validation and security controls.
