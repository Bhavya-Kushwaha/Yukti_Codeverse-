# CivicSnap

<p align="center">
  <strong>Report. Track. Fix.</strong><br />
  <em>An AI-assisted civic accountability platform for documenting neighborhood hazards, connecting reports to the right public authority, and tracking action.</em>
</p>

<p align="center">
  <a href="https://civicsnap-teal.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-civicsnap--teal.vercel.app-8855F5?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo" /></a>
  <img src="https://img.shields.io/badge/Next.js-15.3-black?style=for-the-badge&logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel" alt="Deployed on Vercel" />
</p>

<p align="center">
  <a href="https://github.com/Bhavya-Kushwaha/Yukti_Codeverse-">Repository</a>
  ·
  <a href="https://civicsnap-teal.vercel.app">Live application</a>
</p>

---

## The idea

Civic issues are often easy to spot but difficult to follow through on. A damaged road, overflowing bin, open manhole, or waterlogged street may be reported through disconnected channels, with little visibility into what happens next.

**CivicSnap turns a photograph into a structured civic report.** It combines image-based hazard triage, location context, authority recommendations, community visibility, SLA tracking, and before/after verification in one interface.

The goal is simple: make local problems easier to document, easier to route, and harder to forget.

## How it works

1. **Capture** — A citizen takes or uploads a photograph of a possible civic hazard.
2. **Triage** — Gemini Vision analyses the image and returns a structured assessment, including the detected subject, possible issue category, confidence, visual evidence, and recommended action.
3. **Route** — CivicSnap uses location context and a regional authority directory to suggest a relevant department and complaint channel.
4. **Track** — The report appears in the Civic Wall with status, an SLA countdown, and community interaction tools.
5. **Verify** — A follow-up photograph can be checked against the original to help assess whether the issue has been fixed.

> AI output is decision support, not an official inspection or confirmation that a municipal authority has received or acted on a complaint. Citizens should review report details before sharing or escalating them.

## Features

### 📸 AI Visual Triage
- Capture a photo with the device camera or upload an existing image.
- Client-side image compression before analysis.
- Gemini Vision returns structured JSON rather than an unstructured paragraph.
- Detects supported civic categories and describes visible evidence.
- Includes confidence, priority, recommended department, and next action.
- Drafts complaint text in English and Hindi.
- Includes an explicit non-civic / uncertain path so unrelated or unclear images should not be forced into a hazard category.
- Manual category selection remains available when AI is not configured or a result needs correction.

### 🧭 Location-aware authority suggestions
- Browser geolocation for report context and distance calculations.
- Reverse geocoding through OpenStreetMap Nominatim.
- Regional department and authority mappings for supported Indian locations.
- National CPGRAMS fallback in the authority directory.
- Complaint and escalation drafts that citizens can review and send through the suggested channel.

Authority mappings are application guidance. Verify the current jurisdiction, contact details, and grievance process before relying on them for an official submission.

### 🧱 Civic Wall — public accountability ledger
- Search reports by title, location, reference ID, or department.
- Filter by issue category, status, and nearby distance.
- SLA countdowns and overdue indicators.
- Community priority boosts and comments.
- Share report details through WhatsApp.
- Prepare email drafts and copyable RTI / escalation letters.
- View incident photographs and before/after evidence.
- Delete reports authored by the current local profile.

### 🗺️ Live Hazard Map
- Interactive maps powered by Leaflet and React Leaflet.
- OpenStreetMap tiles are the default provider; no map API key is needed for the default configuration.
- Optional CARTO basemap configuration.
- User-location and incident markers.
- Status colours for active, overdue, and resolved reports.
- Category and status filters, plus an incident detail panel.

### ✅ Before/after repair verification
- Submit an after photograph for an open report.
- The Gemini-powered verification endpoint can compare the before and after images.
- Returns a verification decision, confidence score, and short summary.
- A verified fix updates the report state and contributes Civic Points.

### 🏅 Citizen profile and civic participation
- Editable citizen and ward details.
- Report history and contribution statistics.
- Civic Points, levels, and achievement badges.
- Transparent score formula:

  `25 × reports filed + 50 × fixes verified + 5 × boosts given + 10 × comments posted`

### 🚨 Emergency SOS and guidance
- Dedicated SOS screen with quick access to emergency calling options.
- Live GPS context where browser permissions allow it.
- A How It Works page explaining the reporting and accountability flow.

### 🌗 Light and dark themes
- Persistent theme preference.
- Map tiles adapt to the selected map configuration.

## Issue categories

CivicSnap currently supports these categories:

| Category | Example |
| --- | --- |
| Pothole | Road surface damage or a deep crater |
| Waterlogging | Accumulated rainwater or local flooding |
| Garbage | Uncollected waste or dumping |
| Overflowing dustbin | A public bin spilling over |
| Open manhole | Missing or exposed manhole cover |
| Streetlight | Broken or non-functional street lighting |
| Damaged infrastructure | Damaged public property or structures |
| Fallen tree | Tree blocking a road or footpath |
| Electrical hazard | Exposed wires or electrical danger |
| Water leak | Visible water-supply leakage |
| Sewage leak | Sewage overflow or leakage |
| Construction debris | Debris obstructing public space |
| Traffic signal | Damaged or non-functional signal |
| Encroachment | Obstruction of public right-of-way |
| Other | Civic issue requiring manual review |

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 App Router |
| UI | React 19 |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Maps | Leaflet 1.9, React Leaflet 5 |
| Map data | OpenStreetMap by default; optional CARTO |
| AI | Google Gemini via `@google/genai` |
| Reverse geocoding | OpenStreetMap Nominatim |
| Client-side persistence | Browser Local Storage |
| Hosting | Vercel |

## Getting started

### Prerequisites

- Node.js (20 LTS recommended).
- npm.
- A Google Gemini API key for live AI triage and before/after verification.

### 1. Clone the repository

```bash
git clone https://github.com/Bhavya-Kushwaha/Yukti_Codeverse-.git
cd Yukti_Codeverse-
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a file named `.env.local` in the project root:

```env
# Required for live Gemini image analysis and repair verification
GEMINI_API_KEY=your_gemini_api_key

# Optional: defaults to gemini-3-flash-preview in the API routes
GEMINI_MODEL=gemini-3-flash-preview

# Optional map configuration.
# OpenStreetMap is used by default and does not require a key.
NEXT_PUBLIC_MAP_PROVIDER=osm

# Optional: only needed when deliberately choosing CARTO.
# Use a restricted, map-only public key; NEXT_PUBLIC values are visible in the browser.
# NEXT_PUBLIC_MAP_PROVIDER=carto
# NEXT_PUBLIC_CARTO_API_KEY=your_restricted_carto_key
```

Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

**Key handling**
- Keep `GEMINI_API_KEY` server-side. Never rename it to `NEXT_PUBLIC_GEMINI_API_KEY`.
- Never commit `.env.local` or paste API keys into source files, screenshots, issues, or chat.
- `NEXT_PUBLIC_CARTO_API_KEY`, if used, is intentionally exposed to the browser. Use only a restricted map-specific key.
- The repository's `.gitignore` ignores `.env*` files.

If `GEMINI_API_KEY` is not configured, the live AI API routes return a configuration error. Users can still use manual category selection where the interface offers it.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Geolocation and camera permissions are controlled by the browser. They work in secure contexts such as HTTPS and localhost; an ordinary HTTP LAN address may be blocked by the browser.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server after building |
| `npm run lint` | Run ESLint |

### Optional AI triage test suite

The repository includes a repeatable 10-case test script covering hazard photos, non-hazard objects, an unclear image, and an unrelated image.

With the app running and `GEMINI_API_KEY` configured in the server environment:

```bash
node scripts/test-ai-triage.mjs
```

You can also target a running deployment:

```bash
node scripts/test-ai-triage.mjs https://your-deployment.vercel.app
```

The test sends real requests to `/api/analyze`, downloads its sample images, and consumes Gemini API quota. Run it intentionally, not as a routine page-load check. A passing result on this sample set is not a guarantee of general model accuracy.

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Redirects to Capture |
| `/capture` | Photo capture, upload, and AI visual triage |
| `/civic-wall` | Searchable public accountability feed |
| `/live-map` | Interactive hazard map |
| `/how-it-works` | Product workflow and guidance |
| `/profile` | Citizen profile, points, and report history |
| `/sos` | Emergency SOS information |

## API routes

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/analyze` | Analyse an uploaded image and return structured civic-hazard triage |
| `POST` | `/api/verify-fix` | Assess before/after evidence for a reported repair |

Both endpoints use `GEMINI_API_KEY` on the server. They validate image data and return structured error codes for configuration, invalid input, timeout, quota, and service failures.

## Project structure

```text
.
├── public/                     # Static assets
├── scripts/
│   └── test-ai-triage.mjs      # 10-case Gemini triage test script
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/        # Gemini visual triage API
│   │   │   └── verify-fix/     # Before/after verification API
│   │   ├── capture/
│   │   ├── civic-wall/
│   │   ├── live-map/
│   │   ├── how-it-works/
│   │   ├── profile/
│   │   └── sos/
│   ├── components/
│   │   ├── capture/
│   │   ├── feed/
│   │   ├── layout/
│   │   ├── map/
│   │   ├── profile/
│   │   └── sos/
│   ├── context/                # Civic and theme state
│   ├── lib/                    # Geospatial, authority, image, and seed-data helpers
│   └── types/                  # Shared TypeScript types
├── .gitignore
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Deploying to Vercel

CivicSnap uses the Next.js App Router, including Next.js Route Handlers for its API endpoints, so the frontend and these API routes can be deployed together on Vercel.

1. Import this GitHub repository into [Vercel](https://vercel.com/new).
2. Keep the framework preset set to **Next.js**.
3. Add `GEMINI_API_KEY` under **Project → Settings → Environment Variables** for the environments you intend to use (Production, Preview, and/or Development).
4. Optionally add `GEMINI_MODEL` or the CARTO map variables if you use those configurations.
5. Deploy, then test the deployed `/capture`, `/civic-wall`, `/live-map`, `/api/analyze`, and `/api/verify-fix` flows.

The standard Next.js settings are normally sufficient:

- **Build command:** `npm run build`
- **Install command:** `npm ci`
- **Output directory:** leave the Vercel default for Next.js (do not set a custom static output directory).

After changing environment variables, create a new deployment so the functions receive the updated values.

## Important prototype and data notes

CivicSnap is an evolving project. The current repository has some important implementation boundaries:

- **Browser-local data:** Reports, comments, boosts, and profile state are persisted in the browser's `localStorage`. They are not currently synchronized through a central database, so activity in one browser/device is not automatically shared with another.
- **Seed content:** The app initializes with sample reports for demonstration. Treat seeded content as demo data, not live municipal complaints.
- **Profile flow:** The current profile flow is client-side application state, not a production identity/authentication provider.
- **Authority handoff:** The authority directory and generated complaint/escalation drafts help prepare a submission. They do not, by themselves, prove that a government office received or accepted a complaint.
- **AI limitations:** Gemini can make mistakes. Review the detected issue, confidence, location, and generated complaint before submitting or sharing it. AI verification is not a substitute for an on-site inspection.
- **Location:** GPS access requires browser permission and a secure context. If permission is unavailable, confirm the displayed location before relying on distance or nearby filters.
- **External services:** Gemini, OpenStreetMap tiles, and Nominatim are third-party services and remain subject to their availability, quotas, terms, and usage policies.

For a production multi-user civic platform, the next infrastructure step would be a shared database, durable image storage, and real authentication/authorization.

## Responsible use and attribution

- **OpenStreetMap:** Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/) when using the public tile service.
- **Nominatim:** Follow the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/), including its rate limits and identification requirements.
- **Google Gemini:** AI analysis depends on the Google AI service, API key, model availability, and applicable quota/terms.
- Do not upload photographs containing private or sensitive information unless you have the right to do so.
- Do not use CivicSnap to make emergency reports in place of contacting local emergency services directly.

## Contributing

Ideas, bug reports, and improvements are welcome.

1. Open an issue describing the bug or proposed change.
2. For code changes, create a focused branch.
3. Keep changes scoped and include clear reproduction or testing steps.
4. Open a pull request describing what changed and how it was verified.

Please avoid committing secrets, private citizen information, or real incident photographs without permission.

## License

No `LICENSE` file is currently included in this repository. Until a license is added, the project should not be assumed to be available for unrestricted reuse.
