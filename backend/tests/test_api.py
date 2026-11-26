import os, tempfile
os.environ["DATABASE_URL"] = "sqlite:///" + os.path.join(tempfile.mkdtemp(), "t.db")
from fastapi.testclient import TestClient
from app.main import app
from app import seed

seed.run()
c = TestClient(app)
H = lambda t: {"Authorization": f"Bearer {t}"}
def login(e, p="Demo@1234"):
    r = c.post("/api/auth/login", json={"email": e, "password": p}); assert r.status_code == 200, r.text
    return r.json()["access_token"]

def test_register_and_login():
    body = dict(full_name="Test User", email="t@x.com", mobile="9876543210", password="Passw0rdX", confirm_password="Passw0rdX",
                village="V", gram_panchayat="Sample Gram Panchayat", district="D", state="Odisha", address="Addr 1")
    assert c.post("/api/auth/register", json=body).status_code == 201
    assert c.post("/api/auth/register", json=body).status_code == 409
    assert c.post("/api/auth/login", json={"email": "t@x.com", "password": "bad"}).status_code == 401
    login("t@x.com", "Passw0rdX")

def test_roles_and_workflow():
    cit, adm = login("citizen@demo.local"), login("admin@demo.local")
    assert c.get("/api/admin/stats", headers=H(cit)).status_code == 403
    assert c.post("/api/notices", json={"title": "x", "description": "yy"}, headers=H(cit)).status_code == 403
    r = c.post("/api/applications", data={"applicant_name": "Demo", "app_type": "Income Certificate", "mobile": "9000000003", "address": "Addr"}, headers=H(cit))
    assert r.status_code == 201, r.text
    app_id, pk = r.json()["app_id"], r.json()["id"]
    assert c.get(f"/api/applications/track/{app_id}", headers=H(cit)).json()["status"] == "Submitted"
    assert c.patch(f"/api/admin/applications/{pk}/status", json={"status": "Approved", "remarks": "ok"}, headers=H(adm)).status_code == 200
    assert c.get(f"/api/applications/track/{app_id}", headers=H(cit)).json()["status"] == "Approved"
    bad = c.post("/api/applications", data={"applicant_name": "D", "app_type": "Income Certificate", "mobile": "9000000003", "address": "Addr"},
                 files={"document": ("a.exe", b"MZ", "application/octet-stream")}, headers=H(cit))
    assert bad.status_code == 400
    r = c.post("/api/complaints", data={"title": "Pothole", "category": "Road Damage", "description": "Big pothole"}, headers=H(cit)).json()
    assert c.patch(f"/api/admin/complaints/{r['id']}", json={"status": "Resolved", "remarks": "Fixed"}, headers=H(adm)).json()["status"] == "Resolved"
    assert c.post("/api/notices", json={"title": "Notice", "description": "Body text"}, headers=H(adm)).status_code == 201
    pr = c.post("/api/projects", json={"name": "New Road", "budget": 1000, "progress": 10}, headers=H(adm)).json()
    assert c.put(f"/api/projects/{pr['id']}", json={"name": "New Road", "budget": 1000, "progress": 55}, headers=H(adm)).json()["progress"] == 55
    s = c.get("/api/admin/stats", headers=H(adm)).json()
    assert s["applications"] >= 2 and s["resolved"] >= 1

def test_super_admin():
    sa, cit = login("super@demo.local"), login("citizen@demo.local")
    assert c.get("/api/super/stats", headers=H(sa)).status_code == 200
    assert c.get("/api/super/users", headers=H(cit)).status_code == 403
    r = c.post("/api/super/admins", json={"full_name": "New Admin", "email": "na@x.com", "mobile": "9111111111", "password": "Passw0rdX", "panchayat_id": 1}, headers=H(sa))
    assert r.status_code == 201
