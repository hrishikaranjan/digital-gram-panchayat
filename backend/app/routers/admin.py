from typing import Type
from fastapi import APIRouter, Depends, HTTPException
from fastapi.encoders import jsonable_encoder
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..database.database import get_db
from ..core.deps import admin_only, super_only
from ..core.security import hash_password
from ..core.config import settings
from ..models import *
from ..schemas import *
from .citizen import cols, app_out, cmp_out

router = APIRouter(tags=["Admin"])
APP_STATUSES = ["Submitted", "Under Review", "Correction Required", "Approved", "Rejected"]
CMP_STATUSES = ["Submitted", "In Progress", "Resolved", "Rejected"]

def scope(q, M, u):
    return q.filter(M.panchayat_id == u.panchayat_id) if u.role == "admin" else q

def crud(path, M, S, order, read_dep=None, write_dep=admin_only):
    """Public list + admin create/update/delete for a resource."""
    @router.get(path, tags=["Public"])
    def lst(db: Session = Depends(get_db)):
        return jsonable_encoder([cols(o) for o in db.query(M).order_by(order).all()])

    @router.post(path, status_code=201)
    def add(d: S, u: User = Depends(write_dep), db: Session = Depends(get_db)):
        o = M(**d.model_dump())
        if hasattr(M, "panchayat_id") and u.panchayat_id:
            o.panchayat_id = u.panchayat_id
        db.add(o); db.commit(); db.refresh(o)
        return jsonable_encoder(cols(o))

    @router.put(path + "/{oid}")
    def upd(oid: int, d: S, u: User = Depends(write_dep), db: Session = Depends(get_db)):
        o = db.get(M, oid)
        if not o:
            raise HTTPException(404, "Record not found")
        for k, v in d.model_dump().items():
            setattr(o, k, v)
        db.commit(); db.refresh(o)
        return jsonable_encoder(cols(o))

    @router.delete(path + "/{oid}")
    def rm(oid: int, u: User = Depends(write_dep), db: Session = Depends(get_db)):
        o = db.get(M, oid)
        if not o:
            raise HTTPException(404, "Record not found")
        db.delete(o); db.commit()
        return {"message": "Deleted"}

crud("/schemes", GovernmentScheme, SchemeIn, GovernmentScheme.category)
crud("/notices", VillageNotice, NoticeIn, VillageNotice.published_at.desc())
crud("/projects", DevelopmentProject, ProjectIn, DevelopmentProject.id)
crud("/locations", ProjectLocation, LocationIn, ProjectLocation.id)
crud("/super/panchayats", Panchayat, PanchayatIn, Panchayat.id, write_dep=super_only)

@router.get("/emergency", tags=["Public"])
def emergency():
    return settings.EMERGENCY

@router.get("/funds", tags=["Public"])
def funds(db: Session = Depends(get_db)):
    rows = db.query(DevelopmentProject.name, FundAllocation.allocated, FundAllocation.spent, FundAllocation.is_demo)\
             .join(FundAllocation, FundAllocation.project_id == DevelopmentProject.id).all()
    a = float(sum(r.allocated for r in rows)); s = float(sum(r.spent for r in rows))
    return {"allocated": a, "spent": s, "remaining": a - s, "is_demo": all(r.is_demo for r in rows) if rows else True,
            "projects": [{"name": r.name, "allocated": float(r.allocated), "spent": float(r.spent)} for r in rows]}

@router.get("/admin/citizens")
def citizens(u: User = Depends(admin_only), db: Session = Depends(get_db)):
    q = scope(db.query(User).filter(User.role == "citizen"), User, u)
    return [{"id": c.id, "full_name": c.full_name, "email": c.email, "mobile": c.mobile, "is_active": c.is_active,
             "village": c.profile.village if c.profile else None, "created_at": c.created_at.isoformat()} for c in q.order_by(User.id.desc())]

@router.get("/admin/applications")
def admin_apps(status: str | None = None, u: User = Depends(admin_only), db: Session = Depends(get_db)):
    q = scope(db.query(CertificateApplication), CertificateApplication, u)
    if status:
        q = q.filter_by(status=status)
    return [app_out(a, True) for a in q.order_by(CertificateApplication.id.desc())]

@router.patch("/admin/applications/{aid}/status")
def set_app_status(aid: int, d: StatusIn, u: User = Depends(admin_only), db: Session = Depends(get_db)):
    if d.status not in APP_STATUSES:
        raise HTTPException(422, "Invalid status")
    a = scope(db.query(CertificateApplication).filter_by(id=aid), CertificateApplication, u).first()
    if not a:
        raise HTTPException(404, "Application not found")
    a.status, a.admin_remarks = d.status, d.remarks
    a.history.append(ApplicationStatusHistory(status=d.status, remarks=d.remarks, changed_by=u.id))
    db.add(Notification(user_id=a.user_id, message=f"Application {a.app_id} is now: {d.status}"))
    db.commit(); db.refresh(a)
    return app_out(a, True)

@router.get("/admin/complaints")
def admin_complaints(u: User = Depends(admin_only), db: Session = Depends(get_db)):
    return [cmp_out(c, True) for c in scope(db.query(Complaint), Complaint, u).order_by(Complaint.id.desc())]

@router.patch("/admin/complaints/{cid}")
def set_complaint(cid: int, d: StatusIn, u: User = Depends(admin_only), db: Session = Depends(get_db)):
    if d.status not in CMP_STATUSES:
        raise HTTPException(422, "Invalid status")
    c = scope(db.query(Complaint).filter_by(id=cid), Complaint, u).first()
    if not c:
        raise HTTPException(404, "Complaint not found")
    c.status = d.status
    if d.remarks:
        c.remarks.append(ComplaintRemark(author_id=u.id, remark=d.remarks))
    db.add(Notification(user_id=c.user_id, message=f"Complaint {c.complaint_id} is now: {d.status}"))
    db.commit(); db.refresh(c)
    return cmp_out(c, True)

@router.get("/admin/feedback")
def admin_feedback(u: User = Depends(admin_only), db: Session = Depends(get_db)):
    rows = scope(db.query(Feedback), Feedback, u).order_by(Feedback.id.desc()).all()
    return jsonable_encoder([{**cols(f), "user_name": f.user.full_name if f.user else None} for f in rows])

@router.get("/admin/stats")
def admin_stats(u: User = Depends(admin_only), db: Session = Depends(get_db)):
    A, C, P = CertificateApplication, Complaint, DevelopmentProject
    cnt = lambda q: q.count()
    apps, cmps = scope(db.query(A), A, u), scope(db.query(C), C, u)
    projects = scope(db.query(P), P, u).all()
    f = scope(db.query(func.coalesce(func.sum(FundAllocation.allocated), 0), func.coalesce(func.sum(FundAllocation.spent), 0)), FundAllocation, u).one()
    by = lambda q, col: {k: n for k, n in q.with_entities(col, func.count()).group_by(col).all()}
    return {"citizens": cnt(scope(db.query(User).filter(User.role == "citizen"), User, u)),
            "applications": cnt(apps),
            "pending": cnt(apps.filter(A.status.in_(["Submitted", "Under Review", "Correction Required"]))),
            "approved": cnt(apps.filter(A.status == "Approved")),
            "complaints": cnt(cmps), "resolved": cnt(cmps.filter(C.status == "Resolved")),
            "applications_by_status": by(apps, A.status), "complaints_by_status": by(cmps, C.status),
            "complaints_by_category": by(cmps, C.category),
            "projects": [{"name": p.name, "progress": p.progress} for p in projects],
            "avg_progress": round(sum(p.progress for p in projects) / len(projects), 1) if projects else 0,
            "allocated": float(f[0]), "spent": float(f[1])}

@router.get("/super/stats")
def super_stats(u: User = Depends(super_only), db: Session = Depends(get_db)):
    return {"panchayats": db.query(Panchayat).count(), "admins": db.query(User).filter_by(role="admin").count(),
            "citizens": db.query(User).filter_by(role="citizen").count(),
            "applications": db.query(CertificateApplication).count(), "complaints": db.query(Complaint).count(),
            "per_panchayat": [{"name": n, "citizens": c} for n, c in db.query(Panchayat.name, func.count(User.id))
                              .outerjoin(User, (User.panchayat_id == Panchayat.id) & (User.role == "citizen")).group_by(Panchayat.name)]}

@router.get("/super/users")
def all_users(u: User = Depends(super_only), db: Session = Depends(get_db)):
    return [{"id": x.id, "full_name": x.full_name, "email": x.email, "role": x.role, "is_active": x.is_active,
             "panchayat": x.panchayat.name if x.panchayat else None} for x in db.query(User).order_by(User.id.desc())]

@router.post("/super/admins", status_code=201)
def create_admin(d: AdminIn, u: User = Depends(super_only), db: Session = Depends(get_db)):
    if db.query(User).filter(func.lower(User.email) == d.email.lower()).first():
        raise HTTPException(409, "Email already registered")
    if not db.get(Panchayat, d.panchayat_id):
        raise HTTPException(404, "Panchayat not found")
    a = User(email=d.email.lower(), mobile=d.mobile, full_name=d.full_name, role="admin",
             password_hash=hash_password(d.password), panchayat_id=d.panchayat_id)
    db.add(a); db.commit()
    return {"message": "Administrator created", "id": a.id}

@router.patch("/super/users/{uid}")
def patch_user(uid: int, d: UserPatch, u: User = Depends(super_only), db: Session = Depends(get_db)):
    t = db.get(User, uid)
    if not t or t.role == "super_admin":
        raise HTTPException(404, "User not found or cannot be modified")
    if d.is_active is not None:
        t.is_active = d.is_active
    if d.role is not None:
        if d.role not in ("citizen", "admin"):
            raise HTTPException(422, "Role must be citizen or admin")
        t.role = d.role
    db.commit()
    return {"message": "User updated"}
