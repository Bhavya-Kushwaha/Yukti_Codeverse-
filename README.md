# CivicSnap

Autonomous civic accountability platform & hyperlocal feed ("Instagram meets Waze for neighborhood fixes"). Built with Next.js App Router, React, TypeScript (strict), Tailwind CSS, `lucide-react`, Leaflet (`react-leaflet`), and `@google/genai`.

## Features

1. **Multi-Modal AI Visual Triage (`/api/analyze`)**: Capture or upload a hazard photo. Uses `gemini-2.5-flash` with a strict visual-evidence rubric (or category-synchronized fallback templates in `src/lib/hazardTemplates.ts`) to classify `electrical`, `waterlogging`, `pothole`, `water_leak`, `garbage`, `streetlight`, `encroachment`, or `other`, estimate physical dimensions, compute early-fix vs. delayed-damage ₹ costs, and draft a bilingual (English + Hindi) complaint.
2. **Verified Municipal Authority Directory (`src/lib/authorityDirectory.ts`)**: Maps Nominatim `addressdetails=1` location metadata (`state`, `district`, `city`, `suburb`) to regional Indian municipal authorities (MP / Bhopal / Sehore / Indore, Karnataka / Bengaluru, Maharashtra / Mumbai / Pune, Delhi NCR, Tamil Nadu / Chennai, Telangana / Hyderabad) with national **CPGRAMS** fallback.
3. **100m Haversine Duplicate Merger**: Detects open reports of the same category within 100 meters and merges them into a single high-priority dossier.
4. **Civic Wall & Statutory SLA Escalation**: Live SLA countdowns, community priority boosts, comments, WhatsApp sharing, official `mailto:` & `.txt` evidence brief generator, and RTI + Municipal Commissioner escalation letters when SLAs breach.
5. **Crowdsourced Before/After Verification (`/api/verify-fix`)**: Upload an "After" photo on any open report; dual-image AI verifies physical repair, turns the pin emerald, and awards `+50` Civic Points.
6. **Citizen Profile & Transparent Civic Score**: Detailed point ledger (`25×Filed + 50×Verified + 5×Boosts + 10×Comments`), editable ward identity, and chronological report history with author delete controls.
7. **How It Works & Emergency SOS**: 4-stage accountability blueprint, interactive FAQ, and high-contrast Emergency SOS (`112`, `101`, `1091`) with live GPS beacons.
8. **Light & Dark Mode**: Persistent theme toggle (`civicsnap_theme_v1`) with adaptive Leaflet map tiles.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Copy `.env.example` to `.env.local` if you want live Gemini Vision triage:

```env
GEMINI_API_KEY=your_server_only_key
GEMINI_MODEL=gemini-2.5-flash
```

- `GEMINI_API_KEY` is **server-only** (never `NEXT_PUBLIC_`).
- The app **fully works with no API key** using category-accurate fallback templates and an 8000ms timeout guard.
