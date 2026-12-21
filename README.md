# Car Traders

A secure automotive marketplace for Costa Rica. Car Traders brings together used-vehicle shopping, vehicle sales, verified inspections, financing requests, workshop operations, and administrative moderation in one web experience.

The platform is designed so that every submitted vehicle goes through a review before publication. Sensitive documents remain private, and commercial contact is centralized through Car Traders rather than exposed on public vehicle listings.

## Project status

- Public used-vehicle catalog with search, filters, sorting, and detailed vehicle pages.
- Authenticated workflow for submitting vehicles for sale.
- Mandatory administrative review before a vehicle appears in the public catalog.
- Private approval documents available only to the owner and authorized administrators.
- Separate workshop registration and dashboard for authorized mechanics.
- Inspection reports linked to vehicles and exportable as PDF files.
- Costa Rica financing applications with credit-consultation consent and supporting documents.
- Administrative dashboard for vehicles, workshops, financing applications, comments, stages, and audit history.
- Admin-managed public contact settings for email, phone, and WhatsApp.
- Direct WhatsApp contact through `wa.me` links and a floating chat icon.
- Gold, Platinum, and Black promotion packages prepared as payment requests.
- PayPal and Google Pay are prepared but not active in production. The current promotion form does not capture money until a payment provider is configured and server-side confirmation is implemented.

## Main features

### Buy vehicles

The `/vehiculos` route displays only approved and published vehicles. The catalog supports filtering by make, model, body type, fuel, transmission, location, and price range. When applicable, active paid promotions influence the catalog order.

Each vehicle has a dedicated page at `/vehiculos/:id` with:

- Photo gallery.
- Make, model, year, and mileage.
- Engine displacement.
- Color, fuel type, transmission, and body type.
- Price in Costa Rican colones.
- Location and description.
- Publication status.
- Inspection information when available.
- Actions to request financing or contact Car Traders.

The seller's personal information is not displayed on the public vehicle page. Car Traders manages the sales contact process.

### Sell a vehicle

The `/vender` route requires authentication. The form collects vehicle information, photographs, optional video, and the owner's private contact and approval documents.

The form includes:

- Make, model, and year.
- Mileage and engine displacement.
- Color, fuel type, transmission, and body type.
- Location, price, and description.
- Vehicle photographs.
- Optional video.
- Owner type: individual or legal entity.
- Primary phone number and optional secondary phone number.
- Owner identification card photograph.
- DEKRA document.
- Legal-personhood document when the owner is a legal entity.

After submission, the vehicle enters `pending_approval` status. It is not shown in the public catalog until an administrator approves it and the required documents are present.

Owners can review their submissions and document status at `/mis-vehiculos`. Approval documents never become part of the catalog or the public vehicle page.

### Administrative verification

The `/admin` dashboard lets authorized administrators review three request types:

- Vehicles.
- Workshops.
- Financing applications.

Each review can move through these stages:

1. `received`
2. `initial_review`
3. `validation`
4. `final_decision`

Available review statuses are:

- `pending`
- `approved`
- `rejected`
- `requires_information`

Administrators can add comments, record decisions, and inspect the review history. A vehicle cannot be approved for publication if the required identification, DEKRA, or legal-personhood documents are missing.

Administrative access is restricted to users with the `admin` role and the project's authorized administrative account: `diegommacr@gmail.com`.

### Workshops and inspections

Workshop registration is separated from the rest of the marketplace at `/talleres/registro`. A workshop can provide:

- Workshop name.
- Contact name.
- Phone number and email address.
- Location.
- Map coordinates.
- Photograph.
- Service description.
- Availability for appointments.

The `/talleres` route displays available workshops. Authenticated customers can select an available time and request an appointment to inspect a vehicle.

The workshop dashboard is available at `/talleres/dashboard`. Only authorized workshop users and administrators can create or edit inspection reports.

Inspection reports can be linked to a vehicle listing and include:

- Vehicle identification.
- VIN, license plate, and mileage.
- Inspection date.
- Mechanic name.
- Overall assessment.
- Inspection checklist.
- Technical notes.
- Photo evidence.

Reports can be downloaded as PDF files using `jsPDF`.

### Financing

The `/credito` route starts a financing application associated with a vehicle. The form supports:

- Full name and identification number.
- Phone number and email address.
- Employment type.
- Employer or economic activity.
- Monthly income.
- Requested amount.
- Term in months.
- Consent to a credit-bureau review.
- Signed SUGEF form.
- Identification card.
- Employer certificate or other income evidence, as applicable.

Applications move through administrative review statuses, and their documents remain private.

### Promotion packages

After a vehicle and its approval documents have been submitted successfully, the owner can optionally select a promotion package:

| Package | Price | Prepared benefit |
| --- | ---: | --- |
| Gold | US$20 | Increased visibility in the catalog. It can include promotional video when the listing is approved and payment is confirmed. |
| Platinum | US$30 | Priority placement above standard listings in the catalog. |
| Black | US$50 | Featured presence on the home page and the highest prepared priority. |

At present, package selection is stored as a `pending` order. No vehicle is marked as promoted until payment is captured and confirmed on the server.

See [`PAYPAL_ACTIVATION.md`](./PAYPAL_ACTIVATION.md) for the PayPal activation flow, webhook requirements, credentials, and Sandbox testing plan.

## Technical architecture

Car Traders is a full-stack application with a React frontend and an Express backend.

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, TypeScript |
| Styling | Tailwind CSS 4, Radix UI components |
| Routing | Wouter |
| State and data fetching | TanStack React Query and tRPC 11 |
| Backend | Express 4, Node.js, TypeScript |
| Database | MySQL/TiDB with Drizzle ORM |
| Validation | Zod and React Hook Form |
| Files | S3-backed storage through file references |
| Maps | Google Maps through the project's map component |
| PDF generation | jsPDF |
| Authentication | OAuth configured for Google, email, and available sign-in providers |
| Testing | Vitest and Playwright |
| Deployment | Manus Webdev with a custom domain |

The backend exposes procedures under `/api/trpc`. Input and output types are shared between the frontend and backend through tRPC.

## Repository structure

```text
client/
  public/
    manus-routes.json  Source-of-truth route manifest for Preview and deployment tooling
  src/
    components/       Reusable components and interface controls
    pages/            Public pages, forms, and dashboards
    contexts/         Global contexts, including theme state
    hooks/            React hooks
    lib/              tRPC client and utilities
    App.tsx           Main application routes
    index.css         Global tokens and styles

drizzle/
  schema.ts           Database tables and types
  relations.ts        Drizzle relations
  migrations/         Generated migrations

server/
  db.ts               Persistent queries and database operations
  routers.ts          tRPC procedures
  storage.ts          Storage operations
  _core/              Server, OAuth, context, and runtime integration

shared/
  Shared types and utilities

e2e/
  Playwright tests for navigation, responsive behavior, and layout

PAYPAL_ACTIVATION.md  Guide for enabling real payments
WHATSAPP_CHAT.md       Direct WhatsApp contact documentation
LOGO_REVIEW.md         Responsive logo validation notes
todo.md                Project feature and delivery tracker
```

## Data model

The main tables are defined in `drizzle/schema.ts`:

- `users`: identity, email, sign-in method, and role.
- `vehicles`: vehicle details, media, private documents, review status, and promotion data.
- `inspectionReports`: technical reports with checklists, assessments, and photographs.
- `workshops`: workshop profiles, location, and availability.
- `workshopAvailability`: appointment slots enabled by each workshop.
- `appointments`: inspection appointments and their statuses.
- `notifications`: notifications for appointments, inspections, financing, and promotions.
- `creditApplications`: financing applications and associated documents.
- `promotionOrders`: selected package, price, provider, and payment status.
- `adminReviews`: review status and stage for each administrative request.
- `adminReviewComments`: comments and audit events.
- `contactSettings`: administrator-managed public email, phone, and WhatsApp settings.

File URLs are stored as references. Business tables do not store file bytes directly.

## Security and privacy

The platform applies the following rules:

- Authentication is required to submit vehicles, access private areas, and use dashboards.
- Public publication depends on administrative approval.
- Identification cards, DEKRA files, legal-personhood documents, SUGEF forms, and income evidence are handled as private documents.
- A seller's email address and phone numbers never appear in the public catalog.
- Administrative procedures are protected on the server by role.
- Owners can access only the private documents belonging to their own vehicles.
- Files are validated before they are registered.
- PayPal cannot activate a promotion from the browser. Activation depends on a confirmed capture and a validated webhook.
- The current WhatsApp chat opens a conversation through `wa.me` and does not store message contents.
- Credentials and secrets must live in environment variables or the environment's secret manager. They must never be committed to the repository.

## Requirements

- Node.js compatible with the project runtime.
- pnpm 10.
- MySQL or TiDB accessible through `DATABASE_URL`.
- Authentication and runtime environment variables.
- Storage credentials for file uploads when running outside the managed environment.

## Local installation

```bash
git clone https://github.com/jdicampo/car-traders-cr.git
cd car-traders-cr
pnpm install
pnpm db:push
pnpm dev
```

The development server uses port `3000` by default. If that port is occupied, the server searches for the next available port.

## Environment variables

The managed runtime supplies several variables. For a local environment, configure at least:

```bash
DATABASE_URL=mysql://username:password@host:3306/database
JWT_SECRET=a-long-random-secret
VITE_APP_ID=application-id
OAUTH_SERVER_URL=https://api.manus.im
OWNER_OPEN_ID=owner-identifier
OWNER_NAME=Owner name
BUILT_IN_FORGE_API_URL=https://...
BUILT_IN_FORGE_API_KEY=...
VITE_FRONTEND_FORGE_API_URL=https://...
VITE_FRONTEND_FORGE_API_KEY=...
```

Never copy real secrets into `.env`, the README, screenshots, or commits. In production, use the provider's secret manager.

To activate payments once a Business account is available, add the credentials only on the server side:

```bash
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_WEBHOOK_ID=...
PAYPAL_ENVIRONMENT=sandbox
```

The final variable names must match the payment implementation when the gateway is activated. Validate the full flow in PayPal Sandbox before enabling production payments.

## Available commands

```bash
pnpm dev       # Development server with hot reload
pnpm build     # Build the frontend and backend
pnpm start     # Run the production build
pnpm check     # Check TypeScript types
pnpm test      # Run Vitest tests
pnpm format    # Format files with Prettier
pnpm db:push   # Generate and apply Drizzle migrations
```

To run the logo layout check:

```bash
node e2e/logo-layout-check.mjs
```

To check the mobile navigation:

```bash
node e2e/mobile-header-check.mjs
```

## Testing

The test suite covers contracts, authentication, roles, public visibility, document privacy, vehicle approval, workshops, appointments, promotions, WhatsApp links, PDF reports, and dashboards.

Server and shared-logic tests run with Vitest:

```bash
pnpm test
```

End-to-end tests require a running application and a configured Playwright browser. Layout tests verify dimensions, visibility, and responsive behavior without exposing private documents.

## Application routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Home page and primary search |
| `/vehiculos` | Public | Approved vehicle catalog |
| `/vehiculos/:id` | Public | Vehicle details and photo gallery |
| `/vender` | Authenticated | Submit a vehicle for sale |
| `/mis-vehiculos` | Authenticated | Review personal submissions and private documents |
| `/inspecciones` | Public | Inspection information and reports |
| `/talleres` | Public | Workshop directory |
| `/talleres/registro` | Authenticated | Register a workshop |
| `/talleres/dashboard` | Authorized workshop or admin | Manage inspections and appointments |
| `/credito` | Authenticated | Submit a financing application |
| `/admin` | Admin | Moderate requests and manage contact settings |

## Contact settings and WhatsApp

Administrators can update the public email address, phone number, and WhatsApp number from the dashboard. The header, footer, contact buttons, and floating chat icon use these values.

The current integration is a direct WhatsApp link. It does not require the Meta API and does not store messages. Future automation would require WhatsApp Business Platform access, Meta credentials, a verified webhook, and consent for messaging.

See [`WHATSAPP_CHAT.md`](./WHATSAPP_CHAT.md) for more details.

## Deployment

The project is prepared for deployment through the project's Manus Webdev environment. Before publishing a version:

1. Run `pnpm check`.
2. Run `pnpm test`.
3. Run `pnpm build`.
4. Verify that database migrations are applied.
5. Confirm that no secrets are present in versioned files.
6. Review vehicle approval and public visibility behavior.
7. Verify the mobile navigation, logo, and WhatsApp link.
8. If payments are active, test order creation, approval, capture, cancellation, and invalid webhook signatures in Sandbox.

The configured production domain is `cartraderscr.com`, with `www.cartraderscr.com` also available.

## Future payment activation

Real PayPal activation requires a PayPal Business account, Sandbox credentials, a test buyer account, secure endpoints for creating and capturing orders, and webhook-signature validation.

Google Pay should not be added as an isolated form. It requires a compatible payment processor, merchant configuration, domain validation, and tokenization testing. It should be enabled together with a processor that confirms payment on the server.

Until those steps are complete, promotion packages remain in prepared mode and do not charge customers.

## License

The project declares the MIT license in `package.json`. Review the obligations of third-party dependencies before redistributing a commercial instance.
