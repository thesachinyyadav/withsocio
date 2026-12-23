# With Socio - Creative Agency Website

Premium video production, personal branding, and web development services.

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

## Build for Production

```bash
npm run build
npm start
```

## Maintenance Mode

Use this to put the site on hold while keeping `careers` and `panel` available.

1. Set environment variable `MAINTENANCE_MODE=true`.
2. Restart the app.

When enabled, all routes return `Site Unavailable` except:

- `/socio/careers/*`
- `/interns/*`
- `/panel/*`
- `/api/apply/*`
- `/api/admin/*`
- `/api/interns/*`

## SOCIO Workspace

New route: `/interns`

- Intern login: hired intern email
- Admin login: `socio2026`
- Intern features: submit work logs, submit feature/bug/issue/problem reports, view shared activity
- Admin features: command-center summary, status updates, filters, CSV/XLSX exports

## Internship Openings

The careers form and applicant dashboard read roles from `internship_openings`.
To set up or update the opening records, run `lib/supabase-openings-migration.sql`
after the base schema in `lib/supabase-schema.sql`. Admins can open or close
applications for each role from `/socio/panel`; closed roles are hidden from the
careers form and rejected by the application API.

## SOCIO Accounts Module

New route: `/accounts`

- Direct links (no password):
	- `/accounts?user=sachin`
	- `/accounts?user=surya`
- Workflow: `pending_approval` -> `purchased` -> `settled`
- Purchase is blocked until both Sachin and Surya approvals are recorded
- New expense notifications are sent to `thesocio.blr@gmail.com` with optional extra CC emails
- Settled expenses include a printable bill view with section toggles

Setup notes:

1. Ensure `RESEND_API_KEY` is configured for notifications.
2. Optional `RESEND_FROM_EMAIL` can override sender identity.
3. Create a Supabase storage bucket named `accounts-expense-receipts` for file uploads.
4. Run the latest SQL in `lib/supabase-schema.sql` to create `accounts_expenses`.

To switch the full site back on, set `MAINTENANCE_MODE=false` (or remove it) and restart.

## Tech Stack

- **Next.js 15** - React Framework
- **React 19** - UI Library
- **Tailwind CSS 4** - Styling
- **TypeScript** - Type Safety

## Features

- Modern, responsive design
- Animated hero section
- Interactive service tabs
- Pricing packages
- Process steps
- Client testimonials
- Contact information

## Services

1. **Video Production** - Professional video content
2. **Personal Branding** - Build your digital presence
3. **Website Development** - Custom web solutions

## Contact

- **Email**: withsocio@gmail.com
- **Phone**: +91 8056178520
- **WhatsApp**: [wa.me/918056178520](https://wa.me/918056178520)
- **Location**: Bangalore, India

---

© With Socio. All rights reserved.
# withsocio
