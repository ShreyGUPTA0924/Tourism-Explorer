# Tourism Explorer

A [hyperDart](https://hyperdart.com) component: given a location-aware query like
`Sights near Tokyo` or `Landmarks in Rome`, it resolves the place, maps the query's
intent to a Geoapify category, and renders nearby points of interest as a sortable,
filterable list plus a clustered map — with photo/description enrichment pulled from
Wikipedia in the background.

## Stack

- **Frontend** — React 19 + Vite, MUI, React Router, Leaflet + `leaflet.markercluster`
- **Backend** — Express on Cloudflare Workers (`wrangler`), proxying Geoapify Places
  and the Wikimedia REST API so the API key never reaches the browser

## Local development

Two servers run at once:

```bash
# terminal 1 — frontend (http://localhost:5173)
npm install
npm start

# terminal 2 — backend (http://127.0.0.1:3001)
cd src/backend
npm install
npm start
```

Create `src/backend/.dev.vars` (gitignored) with your own Geoapify key:

```
GEOAPIFY_API_KEY=your-key-here
```

## Project structure

- `src/backend/` — the Express API: `/api/tourism` (Geoapify proxy, cached, radius
  auto-expand), `/api/enrich` (Wikipedia proxy)
- `src/frontend/lib/` — pure logic: location resolution, query→category mapping,
  the fetch client, Geoapify response transform, Haversine/route sort
- `src/frontend/theme/` — light/dark theme tokens and provider
- `src/frontend/components/` — the UI: results list, map, detail view, toolbar

## Trigger queries

This component responds to queries matching one of six phrasings, each followed by
`in`/`near` and a place name: **tourist attraction(s)**, **things to do**,
**places to visit**, **landmarks**, **sights**, **points of interest**.
