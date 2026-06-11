# SHINOBI CLASH — Product Requirements Document

## Original Problem Statement
"I would like to create a ninja game similar to Naruto Online."

User choices: Turn-based battle game · Single-player vs AI enemies · Login + save team & progress · Anime/Naruto-inspired art with character images · Fictional (non-copyright) ninja characters.

## Architecture
- **Frontend**: React 19 (CRA/craco), TailwindCSS, shadcn/ui, framer-motion, lucide-react. Contexts: AuthContext (JWT cookie session), GameContext (catalog/stages). Client-side turn-based battle engine; rewards validated server-side.
- **Backend**: FastAPI + MongoDB (motor). JWT auth (httpOnly cookies, bcrypt). Static game catalog & campaign in `game_data.py`.
- **Art**: 12 fictional anime ninja portraits + login/battle scene art generated via Gemini Nano Banana, served statically from `/frontend/public/ninjas` and `/art`.

## User Persona
Casual mobile/web gamer who enjoys anime gacha RPGs (collect heroes, build a team, clear stages).

## Core Requirements (static)
- Account login + persistent progress (team, roster, Ryo, level, cleared stages, W/L).
- Roster of fictional ninja with rarity (R/SR/SSR/UR), elements, stats, jutsu.
- Turn-based battles (speed-ordered turns, chakra costs, element advantage, AoE/heal/shield) vs AI.
- Campaign progression with unlock gating + first-clear rewards/recruits.
- Summon (gacha) and per-ninja level-up economy. Leaderboard.

## Implemented (2026-06-09 — MVP)
- JWT auth: register/login/logout/me/refresh; admin seed (admin@shinobi.com/admin123).
- 12 ninja catalog + 12-stage campaign (4 chapters). Starter team of 3.
- Endpoints: catalog, stages, profile, set team, battle/complete, summon, levelup, leaderboard.
- Screens: Login, Lobby (bento), Roster + detail/level-up, Team Builder, Campaign map, Battle (full combat HUD + result overlay), Summon altar, Leaderboard.
- Tested: 23/23 backend pytest pass; all frontend flows incl. a full battle to VICTORY with rewards.

## Implemented (2026-06-10 — Admin Panel & AI Hero Generator)
- **Dynamic catalog**: `game_data.py` static heroes + admin-added custom heroes / portrait overrides, merged at runtime and persisted in Mongo (`db.game_config`, `_id="catalog"`), reloaded on startup.
- **Admin API** (role=admin only): `GET /api/admin/heroes`, `POST /api/admin/hero/generate` (AI: gpt-4o-mini for stats/lore/element + Gemini Nano Banana `gemini-3.1-flash-image-preview` for portrait, via EMERGENT_LLM_KEY), `POST /api/admin/hero/save`, `POST /api/admin/hero/portrait` (upload/replace, PNG/JPEG ≤6MB), `DELETE /api/admin/hero/{id}` (custom only).
- **Live sync**: new/edited heroes & portraits flow into Summon, Gallery, Roster, Battle via `GameContext.refreshCatalog()` — no reboot.
- Generated/uploaded portraits saved to `/app/frontend/public/custom/<id>.png`, served at `/custom/<id>.png?v=…`.
- **Frontend** `/admin` (AdminOnly route, gated nav link): AI Generator tab (form → draft preview → edit → save) + Manage Heroes tab (grid, portrait replace, edit/delete custom heroes).
- Tested: 16/16 admin pytest pass (incl. 1 real AI gen), persistence-after-restart, auth gating (401/403), frontend gating confirmed.

## Implemented (2026-06-10 — Admin Art Studio)
- New `/admin` **Art Studio** tab: generate **4 high-quality 3:4 portrait variations** per run from name + AI/manual description + element + art style + pose, with a **selectable quality model** (Pro `gemini-3-pro-image-preview` / Fast `gemini-3.1-flash-image-preview`).
- **Auto-describe**: `POST /api/admin/art/describe` (gpt-4o-mini) writes a vivid visual description from name/element/style/notes.
- `POST /api/admin/art/generate` returns 4 base64 variations (parallel via asyncio.gather, partial-failure tolerant). Each is **downloadable client-side**, and any one can be applied as a hero's portrait in one click (reuses `/admin/hero/portrait`, live-synced via `refreshCatalog`).
- Tested: 9/9 art pytest + full frontend e2e (tab, auto-describe, generate, select, download, apply, live-sync) — 100%.

## Implemented (2026-06-10 — Team fixes & expansion)
- **Fixed squad-save bug**: `TeamBuilder` initialized `team` state only once → empty squad + disabled SAVE on hard page load. Now synced from profile via `useEffect`.
- **Level-gated 5-slot squad**: `max_team_size(level) = min(5, 3 + level//10)` → 3 base, **4th slot at Lv.10**, **5th at Lv.20**. Profile exposes `team_cap` + `next_slot_level`; `set_team` enforces the cap; UI shows dynamic counter + "unlock at Lv.X" hint. Battle uses `user.team` directly (any size).
- **AI generator improvement**: Art Studio "Surprise Me" randomizer (random name/element/style/pose) for instant varied concepts.
- Tested: e2e 5-cap (sent 6 → saved 5 at Lv.20), hard-reload save now 200, 17/17 fast pytest pass.

## Implemented (2026-06-11 — Rarity art detail + animated auras)
- **Rarity-tiered AI art**: `RARITY_ART` detail map scales prompt ornamentation/effects (R clean → LR god-tier splash art). Wired into Art Studio (new Rarity dropdown) and Hero Generator (uses hero's rarity).
- **Rarity card auras (frontend-only, no credits)**: `RarityFx.jsx` + CSS aura tiers — SSR/UR/LR cards get an animated pulsing glow, UR/LR add a shine sweep, and UR/LR float sparkle particles. Applied in `NinjaCard` and the Summon reveal so high-rarity heroes pop. Base R/SR stay clean.

## Implemented (2026-06-11 — Rate-up Summon banner)
- **Featured banner**: admin features an **SSR+** hero (HeroManager "Feature on Summon" button; Manage tab shows status + Clear). Endpoints: `GET/POST/DELETE /api/admin/banner` (POST rejects sub-SSR with 400). Persisted in `db.game_config` `_id="banner"`, loaded at startup, auto-cleared if the featured hero is deleted.
- **Rate-up odds**: while active, each summon has a flat `FEATURED_CHANCE` (0.35) to yield the featured hero (verified ~47% incl. base pool).
- **Summon altar UI**: `FeaturedBanner` card with rarity aura, "RATE-UP" badge, name/rarity/element/role and "% chance per pull". Exposed via `/api/game/catalog.banner` → GameContext.
- Tested: self-cleaning `test_banner.py` (set/reject/clear + admin-gate) + e2e curl + UI screenshot; full suite 54/54 + 2 banner tests pass.

## Backlog
- **P1**: Arena/PvP (async), daily missions/energy, equipment/skill upgrades, more chapters & bosses, awakening/evolution. Admin: custom jutsu editor, summon-rate tuning, grant Ryo/items to players, campaign-stage editor.
- **P2**: Sound/music + jutsu VFX, entrance/turn animations, friends/guild, multi-pull summon + pity, auto/speed battle toggle.
- **Tech debt**: split `server.py` into routers (admin/game/auth); migrate FastAPI startup→lifespan; uniform API response wrappers; leaderboard caching/index; production cookie hardening.

## Next Tasks
1. Daily energy + missions for retention.
2. Arena (PvP vs snapshot of other players' teams).
3. Jutsu cast VFX + battle SFX for "juice".
