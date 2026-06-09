from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import logging
import uuid
import random
import secrets
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from pydantic import BaseModel, EmailStr, Field

import game_data as gd

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Shinobi Clash API")
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Auth helpers
# ---------------------------------------------------------------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, access: str, refresh: str):
    response.set_cookie("access_token", access, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=4)
    name: str = Field(min_length=1, max_length=24)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TeamIn(BaseModel):
    team: List[str]


class BattleCompleteIn(BaseModel):
    stage_id: str
    result: str  # "win" | "lose"
    participants: List[str] = []  # instance_ids that fought
    survivors: List[str] = []     # instance_ids still alive at the end


class SummonIn(BaseModel):
    currency: str = "ryo"  # "ryo" | "ticket"


class UseExpIn(BaseModel):
    instance_id: str
    item_id: str
    qty: int = 1


class AscendIn(BaseModel):
    instance_id: str


class SpireCompleteIn(BaseModel):
    floor: int
    result: str
    participants: List[str] = []
    survivors: List[str] = []


class TrialCompleteIn(BaseModel):
    trial_id: str
    result: str
    participants: List[str] = []
    survivors: List[str] = []


# ---------------------------------------------------------------------------
# Game profile helpers
# ---------------------------------------------------------------------------
def new_ninja_instance(template_id: str, level: int = 1) -> dict:
    return {"instance_id": str(uuid.uuid4()), "template_id": template_id, "level": level, "exp": 0, "ascension": 0}


def public_user(user: dict) -> dict:
    """Serialize a user document into a JSON-safe game profile."""
    ninjas = user.get("ninjas", [])
    for inst in ninjas:
        inst.setdefault("exp", 0)
        inst.setdefault("ascension", 0)
        asc = inst["ascension"]
        tmpl = gd.CATALOG_BY_ID.get(inst["template_id"])
        if not tmpl:
            continue
        rarity = tmpl["rarity"]
        inst["power"] = gd.ninja_power(inst["template_id"], inst["level"], asc)
        inst["stats"] = gd.compute_stats(inst["template_id"], inst["level"], asc)
        inst["exp_to_next"] = gd.hero_exp_to_next(inst["level"])
        inst["level_cap"] = gd.level_cap(rarity, asc)
        inst["ascension_max"] = gd.ASCENSION_MAX[rarity]
        inst["max_level"] = gd.max_level(rarity)
    team_power = sum(
        gd.ninja_power(i["template_id"], i["level"], i.get("ascension", 0))
        for i in ninjas if i["instance_id"] in user.get("team", [])
    )
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "name": user.get("name", "Shinobi"),
        "role": user.get("role", "player"),
        "level": user.get("level", 1),
        "exp": user.get("exp", 0),
        "exp_to_next": gd.exp_to_next(user.get("level", 1)),
        "ryo": user.get("ryo", 0),
        "ninjas": ninjas,
        "inventory": user.get("inventory", {}),
        "team": user.get("team", []),
        "cleared_stages": user.get("cleared_stages", []),
        "spire_floor": user.get("spire_floor", 0),
        "wins": user.get("wins", 0),
        "losses": user.get("losses", 0),
        "team_power": team_power,
    }


async def grant_player_exp(user: dict, amount: int):
    level = user.get("level", 1)
    exp = user.get("exp", 0) + amount
    while exp >= gd.exp_to_next(level):
        exp -= gd.exp_to_next(level)
        level += 1
    user["level"] = level
    user["exp"] = exp


def grant_hero_exp(inst: dict, amount: int) -> int:
    """Add EXP to a hero, auto-leveling up to its cap. Returns levels gained."""
    rarity = gd.CATALOG_BY_ID[inst["template_id"]]["rarity"]
    cap = gd.level_cap(rarity, inst.get("ascension", 0))
    inst["exp"] = inst.get("exp", 0) + amount
    gained = 0
    while inst["level"] < cap and inst["exp"] >= gd.hero_exp_to_next(inst["level"]):
        inst["exp"] -= gd.hero_exp_to_next(inst["level"])
        inst["level"] += 1
        gained += 1
    if inst["level"] >= cap:
        # clamp stored exp so the bar reads full at cap
        inst["exp"] = min(inst["exp"], gd.hero_exp_to_next(inst["level"]))
    return gained


def distribute_hero_exp(user: dict, participants: list, survivors: list, base: int) -> list:
    """Grant battle EXP to each participant (survivors get more). Returns per-hero log."""
    ninjas = user.get("ninjas", [])
    surv = set(survivors)
    out = []
    for iid in participants:
        inst = next((n for n in ninjas if n["instance_id"] == iid), None)
        if not inst:
            continue
        gain = round(base * (1.6 if iid in surv else 0.8))
        levels = grant_hero_exp(inst, gain)
        t = gd.CATALOG_BY_ID.get(inst["template_id"], {})
        out.append({"instance_id": iid, "name": t.get("name", "?"), "exp": gain, "levels": levels, "level": inst["level"]})
    return out


# ---------------------------------------------------------------------------
# Auth endpoints
# ---------------------------------------------------------------------------
@api_router.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    starters = [new_ninja_instance(tid) for tid in gd.STARTER_NINJAS]
    doc = {
        "email": email,
        "password_hash": hash_password(body.password),
        "name": body.name,
        "role": "player",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "level": 1,
        "exp": 0,
        "ryo": 500,
        "inventory": {"exp_tome_minor": 5, "exp_tome_greater": 1, "summon_ticket": 1},
        "ninjas": starters,
        "team": [s["instance_id"] for s in starters],
        "cleared_stages": [],
        "wins": 0,
        "losses": 0,
    }
    res = await db.users.insert_one(doc)
    doc["_id"] = res.inserted_id
    uid = str(res.inserted_id)
    set_auth_cookies(response, create_access_token(uid, email), create_refresh_token(uid))
    return public_user(doc)


@api_router.post("/auth/login")
async def login(body: LoginIn, response: Response):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    uid = str(user["_id"])
    set_auth_cookies(response, create_access_token(uid, email), create_refresh_token(uid))
    return public_user(user)


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api_router.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        response.set_cookie("access_token", create_access_token(str(user["_id"]), user["email"]),
                            httponly=True, secure=False, samesite="lax", max_age=900, path="/")
        return {"ok": True}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return public_user(user)


# ---------------------------------------------------------------------------
# Game endpoints
# ---------------------------------------------------------------------------
@api_router.get("/game/catalog")
async def catalog():
    return {"ninjas": gd.NINJA_CATALOG, "element_advantage": gd.ELEMENT_ADVANTAGE,
            "items": gd.ITEMS, "summon_cost": gd.SUMMON_COST, "trials": gd.TRIALS}


@api_router.get("/game/stages")
async def stages():
    return {"stages": gd.STAGES}


@api_router.get("/game/profile")
async def profile(user: dict = Depends(get_current_user)):
    return public_user(user)


@api_router.put("/game/team")
async def set_team(body: TeamIn, user: dict = Depends(get_current_user)):
    owned = {i["instance_id"] for i in user.get("ninjas", [])}
    team = [tid for tid in body.team if tid in owned][:3]
    if not team:
        raise HTTPException(status_code=400, detail="Team must contain at least one owned ninja")
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"team": team}})
    user["team"] = team
    return public_user(user)


@api_router.post("/game/battle/complete")
async def battle_complete(body: BattleCompleteIn, user: dict = Depends(get_current_user)):
    stage = gd.STAGES_BY_ID.get(body.stage_id)
    if not stage:
        raise HTTPException(status_code=404, detail="Stage not found")

    if body.result != "win":
        await db.users.update_one({"_id": user["_id"]}, {"$inc": {"losses": 1}})
        user["losses"] = user.get("losses", 0) + 1
        return {"profile": public_user(user), "rewards": None, "result": "lose"}

    cleared = user.get("cleared_stages", [])
    first_clear = body.stage_id not in cleared
    base_exp = stage["rewards"]["exp"]
    rewards = {"ryo": stage["rewards"]["ryo"], "exp": base_exp, "ninja": None, "hero_exp": [], "items": {}}

    user["ryo"] = user.get("ryo", 0) + rewards["ryo"]
    await grant_player_exp(user, base_exp)
    user["wins"] = user.get("wins", 0) + 1

    # distribute hero EXP to participants (survivors full, fallen half)
    ninjas = user.get("ninjas", [])
    survivors = set(body.survivors)
    participants = body.participants or list(user.get("team", []))
    for iid in participants:
        inst = next((n for n in ninjas if n["instance_id"] == iid), None)
        if not inst:
            continue
        gain = round(base_exp * (1.6 if iid in survivors else 0.8))
        levels = grant_hero_exp(inst, gain)
        tmpl = gd.CATALOG_BY_ID.get(inst["template_id"], {})
        rewards["hero_exp"].append({"instance_id": iid, "name": tmpl.get("name", "?"), "exp": gain,
                                     "levels": levels, "level": inst["level"]})

    # item drops
    inventory = user.get("inventory", {})
    drops = gd.roll_drops(stage.get("chapter", 1), first_clear)
    for iid, qty in drops.items():
        inventory[iid] = inventory.get(iid, 0) + qty
    user["inventory"] = inventory
    rewards["items"] = drops

    if first_clear:
        cleared.append(body.stage_id)
        fc = stage.get("first_clear", {})
        user["ryo"] += fc.get("ryo", 0)
        rewards["ryo"] += fc.get("ryo", 0)
        drop = fc.get("ninja")
        if drop and not any(i["template_id"] == drop for i in ninjas):
            ninjas.append(new_ninja_instance(drop))
            rewards["ninja"] = {"template_id": drop, "name": gd.CATALOG_BY_ID[drop]["name"], "rarity": gd.CATALOG_BY_ID[drop]["rarity"]}

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"ryo": user["ryo"], "level": user["level"], "exp": user["exp"],
                  "ninjas": ninjas, "inventory": inventory, "cleared_stages": cleared, "wins": user["wins"]}},
    )
    user["cleared_stages"] = cleared
    return {"profile": public_user(user), "rewards": rewards, "result": "win", "first_clear": first_clear}


@api_router.post("/game/summon")
async def summon(body: SummonIn, user: dict = Depends(get_current_user)):
    inventory = user.get("inventory", {})
    use_ticket = body.currency == "ticket"
    if use_ticket:
        if inventory.get("summon_ticket", 0) < 1:
            raise HTTPException(status_code=400, detail="No summon tickets available")
    elif user.get("ryo", 0) < gd.SUMMON_COST:
        raise HTTPException(status_code=400, detail="Not enough Ryo to summon")

    pool = []
    for tid, t in gd.CATALOG_BY_ID.items():
        pool.extend([tid] * gd.SUMMON_WEIGHTS[t["rarity"]])
    chosen = random.choice(pool)
    inst = new_ninja_instance(chosen)
    if use_ticket:
        inventory["summon_ticket"] -= 1
        user["inventory"] = inventory
    else:
        user["ryo"] -= gd.SUMMON_COST
    user.setdefault("ninjas", []).append(inst)
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"ryo": user["ryo"], "ninjas": user["ninjas"], "inventory": inventory}})
    tmpl = gd.CATALOG_BY_ID[chosen]
    return {"profile": public_user(user),
            "summoned": {"template_id": chosen, "name": tmpl["name"], "rarity": tmpl["rarity"],
                         "element": tmpl["element"], "role": tmpl["role"], "portrait": tmpl["portrait"]}}


@api_router.post("/game/hero/use-exp")
async def use_exp_item(body: UseExpIn, user: dict = Depends(get_current_user)):
    inst = next((i for i in user.get("ninjas", []) if i["instance_id"] == body.instance_id), None)
    if not inst:
        raise HTTPException(status_code=404, detail="Hero not found")
    item = gd.ITEMS.get(body.item_id)
    if not item or item["type"] != "exp":
        raise HTTPException(status_code=400, detail="Invalid EXP item")
    inventory = user.get("inventory", {})
    qty = max(1, body.qty)
    if inventory.get(body.item_id, 0) < qty:
        raise HTTPException(status_code=400, detail="Not enough of that item")
    rarity = gd.CATALOG_BY_ID[inst["template_id"]]["rarity"]
    if inst["level"] >= gd.level_cap(rarity, inst.get("ascension", 0)):
        raise HTTPException(status_code=400, detail="Hero is at its level cap — ascend to raise it")
    inventory[body.item_id] -= qty
    levels = grant_hero_exp(inst, item["value"] * qty)
    user["inventory"] = inventory
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"ninjas": user["ninjas"], "inventory": inventory}})
    return {"profile": public_user(user), "levels_gained": levels}


@api_router.post("/game/hero/ascend")
async def ascend_hero(body: AscendIn, user: dict = Depends(get_current_user)):
    inst = next((i for i in user.get("ninjas", []) if i["instance_id"] == body.instance_id), None)
    if not inst:
        raise HTTPException(status_code=404, detail="Hero not found")
    rarity = gd.CATALOG_BY_ID[inst["template_id"]]["rarity"]
    asc = inst.get("ascension", 0)
    if asc >= gd.ASCENSION_MAX[rarity]:
        raise HTTPException(status_code=400, detail="Hero is fully ascended")
    if inst["level"] < gd.level_cap(rarity, asc):
        raise HTTPException(status_code=400, detail="Reach the level cap before ascending")
    cost = gd.ascension_cost(rarity, asc)
    inventory = user.get("inventory", {})
    if inventory.get("ascension_crystal", 0) < cost["ascension_crystal"]:
        raise HTTPException(status_code=400, detail="Not enough Ascension Crystals")
    if user.get("ryo", 0) < cost["ryo"]:
        raise HTTPException(status_code=400, detail="Not enough Ryo")
    inventory["ascension_crystal"] -= cost["ascension_crystal"]
    user["ryo"] -= cost["ryo"]
    inst["ascension"] = asc + 1
    user["inventory"] = inventory
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"ninjas": user["ninjas"], "inventory": inventory, "ryo": user["ryo"]}})
    return public_user(user)


@api_router.post("/game/spire/complete")
async def spire_complete(body: SpireCompleteIn, user: dict = Depends(get_current_user)):
    floor = body.floor
    if floor < 1:
        raise HTTPException(status_code=400, detail="Invalid floor")
    current = user.get("spire_floor", 0)
    if body.result != "win":
        return {"profile": public_user(user), "rewards": None, "result": "lose", "floor": floor}
    advancing = floor == current + 1
    r = gd.spire_rewards(floor, advancing)
    user["ryo"] = user.get("ryo", 0) + r["ryo"]
    hero_exp = distribute_hero_exp(user, body.participants or list(user.get("team", [])), body.survivors, r["hero_exp_base"])
    inventory = user.get("inventory", {})
    for iid, qty in r["items"].items():
        inventory[iid] = inventory.get(iid, 0) + qty
    user["inventory"] = inventory
    if advancing:
        user["spire_floor"] = floor
    await db.users.update_one({"_id": user["_id"]}, {"$set": {
        "ryo": user["ryo"], "ninjas": user["ninjas"], "inventory": inventory, "spire_floor": user.get("spire_floor", current)}})
    rewards = {"ryo": r["ryo"], "items": r["items"], "hero_exp": hero_exp, "boss": r["boss"], "advancing": advancing}
    return {"profile": public_user(user), "rewards": rewards, "result": "win", "floor": floor, "advancing": advancing}


@api_router.post("/game/trial/complete")
async def trial_complete(body: TrialCompleteIn, user: dict = Depends(get_current_user)):
    trial = gd.TRIALS_BY_ID.get(body.trial_id)
    if not trial:
        raise HTTPException(status_code=404, detail="Trial not found")
    if body.result != "win":
        return {"profile": public_user(user), "rewards": None, "result": "lose"}
    rw = trial["rewards"]
    user["ryo"] = user.get("ryo", 0) + rw.get("ryo", 0)
    hero_exp = distribute_hero_exp(user, body.participants or list(user.get("team", [])), body.survivors, rw.get("hero_exp", 40))
    inventory = user.get("inventory", {})
    for iid, qty in rw.get("items", {}).items():
        inventory[iid] = inventory.get(iid, 0) + qty
    user["inventory"] = inventory
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"ryo": user["ryo"], "ninjas": user["ninjas"], "inventory": inventory}})
    return {"profile": public_user(user), "rewards": {"ryo": rw.get("ryo", 0), "items": rw.get("items", {}), "hero_exp": hero_exp}, "result": "win"}


@api_router.get("/game/leaderboard")
async def leaderboard():
    users = await db.users.find({}).to_list(200)
    rows = []
    for u in users:
        power = sum(gd.ninja_power(i["template_id"], i["level"], i.get("ascension", 0)) for i in u.get("ninjas", []) if i["instance_id"] in u.get("team", []))
        rows.append({
            "name": u.get("name", "Shinobi"),
            "level": u.get("level", 1),
            "team_power": power,
            "wins": u.get("wins", 0),
            "cleared": len(u.get("cleared_stages", [])),
        })
    rows.sort(key=lambda r: (r["level"], r["team_power"]), reverse=True)
    return {"leaderboard": rows[:50]}


# ---------------------------------------------------------------------------
# Startup
# ---------------------------------------------------------------------------
@api_router.get("/")
async def root():
    return {"message": "Shinobi Clash API online"}


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@shinobi.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        starters = [new_ninja_instance(tid) for tid in gd.STARTER_NINJAS]
        await db.users.insert_one({
            "email": admin_email, "password_hash": hash_password(admin_password), "name": "Sensei",
            "role": "admin", "created_at": datetime.now(timezone.utc).isoformat(),
            "level": 1, "exp": 0, "ryo": 5000,
            "inventory": {"exp_tome_minor": 20, "exp_tome_greater": 5, "exp_tome_ancient": 1, "ascension_crystal": 30, "summon_ticket": 5},
            "ninjas": starters, "team": [s["instance_id"] for s in starters],
            "cleared_stages": [], "wins": 0, "losses": 0,
        })
        logger.info("Seeded admin user")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})


@app.on_event("shutdown")
async def shutdown():
    client.close()


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
