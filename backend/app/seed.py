"""Create tables and load clearly-labelled DEMONSTRATION data.  Run: python -m app.seed"""
from datetime import date, datetime, timedelta
from .database.database import Base, engine, SessionLocal
from .core.security import hash_password
from .models import *

def run():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    if db.query(User).first():
        print("Database already has data - skipping seed."); return
    gp = Panchayat(name="Sample Gram Panchayat", village="Sample Village", district="Sample District", state="Odisha", contact_email="sample@example.com")
    gp2 = Panchayat(name="Demo Gram Panchayat Two", village="Demo Village", district="Demo District", state="Odisha")
    db.add_all([gp, gp2]); db.flush()
    pw = hash_password("Demo@1234")
    db.add(User(email="super@demo.local", mobile="9000000001", full_name="Demo Super Admin", role="super_admin", password_hash=pw))
    db.add(User(email="admin@demo.local", mobile="9000000002", full_name="Demo Panchayat Admin", role="admin", password_hash=pw, panchayat_id=gp.id))
    c = User(email="citizen@demo.local", mobile="9000000003", full_name="Demo Citizen", role="citizen", password_hash=pw, panchayat_id=gp.id)
    c.profile = CitizenProfile(village="Sample Village", district="Sample District", state="Odisha", address="Ward 1, Sample Village (demo)")
    db.add(c); db.flush()
    note = "Sample entry for demonstration - verify details on the official website before relying on it."
    S = [("PM Awas Yojana - Gramin", "Housing", "https://pmayg.nic.in"), ("Samagra Shiksha", "Education", "https://samagra.education.gov.in"),
         ("PM-KISAN", "Agriculture", "https://pmkisan.gov.in"), ("Ayushman Bharat PM-JAY", "Healthcare", "https://pmjay.gov.in"),
         ("National Social Assistance Programme", "Pension", "https://nsap.nic.in"), ("MGNREGA", "Employment", "https://nrega.nic.in")]
    for n, cat, url in S:
        db.add(GovernmentScheme(name=n, category=cat, description=note, eligibility="Eligibility rules are set by the scheme. Check the official website or ask the Panchayat office.",
                                documents="See official website.", benefits="See official website.", process="Apply as described on the official website or through the Gram Panchayat office.", website=url))
    for t, cat in [("Gram Sabha meeting (demo notice)", "Meeting"), ("Water tank cleaning schedule (demo notice)", "Water"), ("Health camp announcement (demo notice)", "Health")]:
        db.add(VillageNotice(panchayat_id=gp.id, title=t, description="Demonstration notice. " + note, category=cat))
    P = [("Village Road Construction", 1200000, 60, 800000), ("Water Supply Pipeline", 800000, 35, 250000), ("Drainage Development", 500000, 80, 420000),
         ("Streetlight Installation", 300000, 100, 290000), ("School Infrastructure", 900000, 20, 150000), ("Public Sanitation Blocks", 400000, 50, 190000)]
    for i, (n, b, pr, sp) in enumerate(P):
        p = DevelopmentProject(panchayat_id=gp.id, name=n, description="Demonstration project (sample data).", budget=b, progress=pr,
                               status="Completed" if pr == 100 else "In Progress", start_date=date.today() - timedelta(days=120), expected_end=date.today() + timedelta(days=150))
        p.funds.append(FundAllocation(panchayat_id=gp.id, allocated=b, spent=sp, fiscal_year="2026-27", is_demo=True))
        db.add(p)
    for n, cat, la, ln in [("Gram Panchayat Office", "Office", 20.2700, 85.8400), ("Government School", "Education", 20.2720, 85.8430), ("Hospital", "Health", 20.2680, 85.8370),
                           ("Community Hall", "Community", 20.2710, 85.8380), ("Water Tank", "Utility", 20.2740, 85.8410)]:
        db.add(ProjectLocation(panchayat_id=gp.id, name=n, category=cat, lat=la, lng=ln, description="Sample coordinates - editable by admin."))
    a = CertificateApplication(app_id="APP-DEMO-0001", user_id=c.id, panchayat_id=gp.id, applicant_name="Demo Citizen", app_type="Residence Certificate",
                               mobile="9000000003", address="Ward 1, Sample Village", details="Demo application")
    a.history.append(ApplicationStatusHistory(status="Submitted", remarks="Application submitted"))
    db.add(a)
    db.add(Complaint(complaint_id="CMP-DEMO-0001", user_id=c.id, panchayat_id=gp.id, title="Streetlight not working (demo)", category="Streetlight", description="Demo complaint", location="Near school"))
    db.commit(); print("Seeded. Demo password for all accounts: Demo@1234")

if __name__ == "__main__":
    run()
