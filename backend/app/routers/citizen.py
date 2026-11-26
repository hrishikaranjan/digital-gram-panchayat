import uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from ..database.database import get_db
from ..core.deps import citizen_only, current_user
from ..models import *
from ..schemas import FeedbackIn, ChatIn
from ..services.files import save_upload
from ..services import gemini

router = APIRouter(tags=["Citizen"])
APP_TYPES = ["Birth Certificate", "Death Certificate", "Income Certificate", "Residence Certificate", "Other Panchayat Service"]
CATEGORIES = ["Water Supply", "Road Damage", "Electricity", "Drainage", "Garbage and Sanitation", "Streetlight", "Other"]

def cols(o):
    return {c.name: getattr(o, c.name) for c in o.__table__.columns}

def app_out(a, full=False):
    d = cols(a)
    if full:
        d["history"] = [cols(h) for h in a.history]
    return jsonable_encoder(d)

def cmp_out(c, full=False):
    d = cols(c)
    if full:
        d["remarks"] = [cols(r) for r in c.remarks]
    return jsonable_encoder(d)

@router.post("/applications", status_code=201)
async def apply(applicant_name: str = Form(..., min_length=2), app_type: str = Form(...), mobile: str = Form(..., pattern=r"^[6-9]\d{9}$"),
                address: str = Form(..., min_length=3), details: str = Form(""), document: Optional[UploadFile] = File(None),
                u: User = Depends(citizen_only), db: Session = Depends(get_db)):
    if app_type not in APP_TYPES:
        raise HTTPException(422, "Choose a valid application type")
    path = await save_upload(document)
    a = CertificateApplication(app_id=f"APP-{datetime.utcnow().year}-{uuid.uuid4().hex[:6].upper()}", user_id=u.id,
                               panchayat_id=u.panchayat_id, applicant_name=applicant_name, app_type=app_type, mobile=mobile,
                               address=address, details=details, document_path=path)
    a.history.append(ApplicationStatusHistory(status="Submitted", remarks="Application submitted", changed_by=u.id))
    db.add(a); db.commit(); db.refresh(a)
    return app_out(a, True)

@router.get("/applications/mine")
def my_apps(u: User = Depends(citizen_only), db: Session = Depends(get_db)):
    rows = db.query(CertificateApplication).filter_by(user_id=u.id).order_by(CertificateApplication.id.desc()).all()
    return [app_out(a) for a in rows]

@router.get("/applications/track/{app_id}")
def track_app(app_id: str, u: User = Depends(current_user), db: Session = Depends(get_db)):
    a = db.query(CertificateApplication).filter_by(app_id=app_id.strip().upper()).first()
    if not a or (u.role == "citizen" and a.user_id != u.id) or (u.role == "admin" and a.panchayat_id != u.panchayat_id):
        raise HTTPException(404, "No application found with this ID")
    return app_out(a, True)

@router.post("/complaints", status_code=201)
async def complain(title: str = Form(..., min_length=3), category: str = Form(...), description: str = Form(..., min_length=5),
                   location: str = Form(""), photo: Optional[UploadFile] = File(None),
                   u: User = Depends(citizen_only), db: Session = Depends(get_db)):
    if category not in CATEGORIES:
        raise HTTPException(422, "Choose a valid category")
    path = await save_upload(photo, images_only=True)
    c = Complaint(complaint_id=f"CMP-{datetime.utcnow().year}-{uuid.uuid4().hex[:6].upper()}", user_id=u.id, panchayat_id=u.panchayat_id,
                  title=title, category=category, description=description, location=location, photo_path=path)
    db.add(c); db.commit(); db.refresh(c)
    return cmp_out(c, True)

@router.get("/complaints/mine")
def my_complaints(u: User = Depends(citizen_only), db: Session = Depends(get_db)):
    return [cmp_out(c, True) for c in db.query(Complaint).filter_by(user_id=u.id).order_by(Complaint.id.desc()).all()]

@router.get("/complaints/track/{cid}")
def track_complaint(cid: str, u: User = Depends(current_user), db: Session = Depends(get_db)):
    c = db.query(Complaint).filter_by(complaint_id=cid.strip().upper()).first()
    if not c or (u.role == "citizen" and c.user_id != u.id) or (u.role == "admin" and c.panchayat_id != u.panchayat_id):
        raise HTTPException(404, "No complaint found with this ID")
    return cmp_out(c, True)

@router.post("/feedback", status_code=201)
def feedback(d: FeedbackIn, u: User = Depends(citizen_only), db: Session = Depends(get_db)):
    db.add(Feedback(user_id=u.id, panchayat_id=u.panchayat_id, **d.model_dump())); db.commit()
    return {"message": "Thank you for your feedback"}

@router.get("/notifications")
def notifications(u: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(Notification).filter_by(user_id=u.id).order_by(Notification.id.desc()).limit(20).all()
    return jsonable_encoder([cols(n) for n in rows])

@router.get("/stats/me")
def my_stats(u: User = Depends(citizen_only), db: Session = Depends(get_db)):
    A, C = CertificateApplication, Complaint
    return {"applications": db.query(A).filter_by(user_id=u.id).count(),
            "approved": db.query(A).filter_by(user_id=u.id, status="Approved").count(),
            "complaints": db.query(C).filter_by(user_id=u.id).count(),
            "resolved": db.query(C).filter_by(user_id=u.id, status="Resolved").count()}

@router.post("/chat")
async def chat(d: ChatIn, u: User = Depends(current_user)):
    return await gemini.ask(d.message, d.lang)
