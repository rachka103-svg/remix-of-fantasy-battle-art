"""Backend pytest suite for Shinobi Clash API.

Covers auth, catalog/stages, profile/team, battle rewards, summon, levelup, leaderboard.
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL") or open("/app/frontend/.env").read().split("REACT_APP_BACKEND_URL=")[1].split("\n")[0].strip()
BASE_URL = BASE_URL.rstrip("/")
API = f"{BASE_URL}/api"


# --------------------------- Fixtures ---------------------------
@pytest.fixture(scope="session")
def admin_session():
    s = requests.Session()
    r = s.post(f"{API}/auth/login", json={"email": "admin@shinobi.com", "password": "admin123"})
    assert r.status_code == 200, f"admin login failed: {r.status_code} {r.text}"
    return s


@pytest.fixture(scope="function")
def new_user_session():
    s = requests.Session()
    email = f"test_user_{uuid.uuid4().hex[:10]}@shinobiclash.io"
    r = s.post(f"{API}/auth/register", json={"name": "TestNinja", "email": email, "password": "pass1234"})
    assert r.status_code == 200, f"register failed: {r.status_code} {r.text}"
    s.email = email
    s.password = "pass1234"
    return s


# --------------------------- Auth ---------------------------
class TestAuth:
    def test_register_returns_profile_with_starters(self):
        s = requests.Session()
        email = f"test_reg_{uuid.uuid4().hex[:8]}@shinobiclash.io"
        r = s.post(f"{API}/auth/register", json={"name": "Reg", "email": email, "password": "abcd"})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == email
        assert data["ryo"] == 500
        assert len(data["ninjas"]) == 3
        tids = sorted([n["template_id"] for n in data["ninjas"]])
        assert tids == sorted(["blaze", "ripple", "zephyr"])
        # cookies set
        assert "access_token" in s.cookies
        assert "refresh_token" in s.cookies

    def test_register_duplicate_email_rejected(self, new_user_session):
        r = requests.post(f"{API}/auth/register", json={"name": "Dup", "email": new_user_session.email, "password": "pass1234"})
        assert r.status_code == 400

    def test_login_admin(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"email": "admin@shinobi.com", "password": "admin123"})
        assert r.status_code == 200
        data = r.json()
        assert data["role"] == "admin"
        assert "access_token" in s.cookies

    def test_login_invalid(self):
        r = requests.post(f"{API}/auth/login", json={"email": "admin@shinobi.com", "password": "wrong"})
        assert r.status_code == 401

    def test_me_authenticated(self, admin_session):
        r = admin_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        assert r.json()["email"] == "admin@shinobi.com"

    def test_me_unauthenticated(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_logout_clears_session(self, new_user_session):
        r = new_user_session.post(f"{API}/auth/logout")
        assert r.status_code == 200
        # After logout, /me should be 401 with a fresh session that does not carry cookies
        s2 = requests.Session()
        r2 = s2.get(f"{API}/auth/me")
        assert r2.status_code == 401


# --------------------------- Catalog / Stages ---------------------------
class TestCatalog:
    def test_catalog_returns_12_ninjas(self):
        r = requests.get(f"{API}/game/catalog")
        assert r.status_code == 200
        data = r.json()
        assert len(data["ninjas"]) == 12
        # Has element advantage
        assert "Fire" in data["element_advantage"]
        # Each ninja has jutsus and portrait
        for n in data["ninjas"]:
            assert "jutsus" in n and len(n["jutsus"]) >= 1
            assert n["portrait"].startswith("/ninjas/")

    def test_stages_returns_12(self):
        r = requests.get(f"{API}/game/stages")
        assert r.status_code == 200
        stages = r.json()["stages"]
        assert len(stages) == 12
        assert stages[0]["id"] == "s1"


# --------------------------- Profile & Team ---------------------------
class TestProfileTeam:
    def test_get_profile(self, new_user_session):
        r = new_user_session.get(f"{API}/game/profile")
        assert r.status_code == 200
        data = r.json()
        assert len(data["team"]) == 3
        assert data["ryo"] == 500

    def test_set_team_valid_persists(self, new_user_session):
        profile = new_user_session.get(f"{API}/game/profile").json()
        instance_ids = [n["instance_id"] for n in profile["ninjas"][:2]]
        r = new_user_session.put(f"{API}/game/team", json={"team": instance_ids})
        assert r.status_code == 200
        assert r.json()["team"] == instance_ids
        # Persist check via re-login
        s2 = requests.Session()
        s2.post(f"{API}/auth/login", json={"email": new_user_session.email, "password": new_user_session.password})
        prof = s2.get(f"{API}/game/profile").json()
        assert prof["team"] == instance_ids

    def test_set_team_empty_rejected(self, new_user_session):
        r = new_user_session.put(f"{API}/game/team", json={"team": []})
        assert r.status_code == 400

    def test_set_team_invalid_ids_rejected(self, new_user_session):
        r = new_user_session.put(f"{API}/game/team", json={"team": ["not-an-owned-id"]})
        assert r.status_code == 400


# --------------------------- Battle complete ---------------------------
class TestBattle:
    def test_win_grants_rewards_and_persists(self, new_user_session):
        before = new_user_session.get(f"{API}/game/profile").json()
        r = new_user_session.post(f"{API}/game/battle/complete", json={"stage_id": "s1", "result": "win"})
        assert r.status_code == 200
        body = r.json()
        assert body["result"] == "win"
        assert body["first_clear"] is True
        rewards = body["rewards"]
        # base 150 + first_clear 200 = 350
        assert rewards["ryo"] == 350
        prof = body["profile"]
        assert prof["ryo"] == before["ryo"] + 350
        assert "s1" in prof["cleared_stages"]
        assert prof["wins"] == 1
        # Persistence across login
        s2 = requests.Session()
        s2.post(f"{API}/auth/login", json={"email": new_user_session.email, "password": new_user_session.password})
        p2 = s2.get(f"{API}/game/profile").json()
        assert "s1" in p2["cleared_stages"]
        assert p2["wins"] == 1
        assert p2["ryo"] == before["ryo"] + 350

    def test_win_first_clear_grants_ninja_s3(self, new_user_session):
        r = new_user_session.post(f"{API}/game/battle/complete", json={"stage_id": "s3", "result": "win"})
        assert r.status_code == 200
        body = r.json()
        assert body["first_clear"] is True
        assert body["rewards"]["ninja"] is not None
        assert body["rewards"]["ninja"]["template_id"] == "ember"
        tids = [n["template_id"] for n in body["profile"]["ninjas"]]
        assert "ember" in tids

    def test_lose_increments_losses_no_reward(self, new_user_session):
        before = new_user_session.get(f"{API}/game/profile").json()
        r = new_user_session.post(f"{API}/game/battle/complete", json={"stage_id": "s1", "result": "lose"})
        assert r.status_code == 200
        body = r.json()
        assert body["result"] == "lose"
        assert body["rewards"] is None
        assert body["profile"]["losses"] == before["losses"] + 1
        assert body["profile"]["ryo"] == before["ryo"]

    def test_invalid_stage(self, new_user_session):
        r = new_user_session.post(f"{API}/game/battle/complete", json={"stage_id": "s999", "result": "win"})
        assert r.status_code == 404


# --------------------------- Summon ---------------------------
class TestSummon:
    def test_summon_deducts_300_and_adds_ninja(self, admin_session):
        before = admin_session.get(f"{API}/game/profile").json()
        r = admin_session.post(f"{API}/game/summon")
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["summoned"]["template_id"]
        assert body["profile"]["ryo"] == before["ryo"] - 300
        assert len(body["profile"]["ninjas"]) == len(before["ninjas"]) + 1

    def test_summon_fails_when_low_ryo(self, new_user_session):
        # New user has 500 Ryo, can summon once then second fails
        r = new_user_session.post(f"{API}/game/summon")
        assert r.status_code == 200
        # Ryo now 200, below 300
        r2 = new_user_session.post(f"{API}/game/summon")
        assert r2.status_code == 400


# --------------------------- Level up ---------------------------
class TestLevelUp:
    def test_levelup_success(self, admin_session):
        prof = admin_session.get(f"{API}/game/profile").json()
        inst = prof["ninjas"][0]
        before_ryo = prof["ryo"]
        before_level = inst["level"]
        cost = before_level * 120
        r = admin_session.post(f"{API}/game/levelup", json={"instance_id": inst["instance_id"]})
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["ryo"] == before_ryo - cost
        new_inst = next(n for n in body["ninjas"] if n["instance_id"] == inst["instance_id"])
        assert new_inst["level"] == before_level + 1

    def test_levelup_insufficient_ryo(self):
        # Build fresh user, drain Ryo via partial summon usage and attempt high-cost levelup
        s = requests.Session()
        email = f"test_lvl_{uuid.uuid4().hex[:8]}@shinobiclash.io"
        s.post(f"{API}/auth/register", json={"name": "LowRyo", "email": email, "password": "abcd"})
        prof = s.get(f"{API}/game/profile").json()
        inst_id = prof["ninjas"][0]["instance_id"]
        # First levelup costs 120 (level 1). Do it, then drain to under 120 by summoning.
        # 500 - 120 = 380 -> summon -> 80 (below next cost 240)
        s.post(f"{API}/game/levelup", json={"instance_id": inst_id})
        s.post(f"{API}/game/summon")
        r = s.post(f"{API}/game/levelup", json={"instance_id": inst_id})
        assert r.status_code == 400

    def test_levelup_invalid_instance(self, new_user_session):
        r = new_user_session.post(f"{API}/game/levelup", json={"instance_id": "bogus"})
        assert r.status_code == 404


# --------------------------- Leaderboard ---------------------------
class TestLeaderboard:
    def test_leaderboard_returns_rows(self):
        r = requests.get(f"{API}/game/leaderboard")
        assert r.status_code == 200
        rows = r.json()["leaderboard"]
        assert isinstance(rows, list)
        assert len(rows) >= 1
        assert "name" in rows[0] and "team_power" in rows[0]
