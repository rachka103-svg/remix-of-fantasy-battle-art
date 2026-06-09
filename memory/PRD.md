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

## Backlog
- **P1**: Arena/PvP (async), daily missions/energy system, equipment/skill upgrades, more chapters & bosses, ninja awakening/evolution.
- **P2**: Sound/music + jutsu VFX polish, animations for entrance/turn transitions, friends/guild, multi-pull summon + pity, in-battle auto/speed toggle.
- **Tech debt**: migrate FastAPI startup→lifespan; uniform API response wrappers; extract Battle `Fighter` into own file; leaderboard caching/index; production cookie hardening (Secure/SameSite=None).

## Next Tasks
1. Add daily energy + missions for retention.
2. Build Arena (PvP vs snapshot of other players' teams).
3. Add jutsu cast VFX + battle SFX for "juice".
