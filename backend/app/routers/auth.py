from fastapi import APIRouter, Depends, HTTPException
from fastapi.encoders import jsonable_encoder
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..database.database import get_db
from ..core.security import hash_password, verify_password, create_token
from ..core.deps import current_user
from ..models import User, Panchayat, CitizenProfile
from ..schemas import RegisterIn, LoginIn, ProfileIn

router = APIRouter(prefix="/auth", tags=["Auth"])

def user_out(u: User):
    p = u.profile
    return {"id": u.id, "email": u.email, "full_name": u.full_name, "mobile": u.mobile, "role": u.role,
            "panchayat_id": u.panchayat_id, "panchayat": u.panchayat.name if u.panchayat else None,
            "village": p.village if p else None, "district": p.district if p else None,
            "state": p.state if p else None, "address": p.address if p else None}

@router.post("/register", status_code=201)
def register(d: RegisterIn, db: Session = Depends(get_db)):
    # Public registration can only ever create citizens.
    if db.query(User).filter(func.lower(User.email) == d.email.lower()).first():
        raise HTTPException(409, "This email is already registered")
    gp = db.query(Panchayat).filter(func.lower(Panchayat.name) == d.gram_panchayat.strip().lower()).first()
    if not gp:
        gp = Panchayat(name=d.gram_panchayat.strip(), village=d.village, district=d.district, state=d.state)
        db.add(gp); db.flush()
    u = User(email=d.email.lower(), mobile=d.mobile, full_name=d.full_name, role="citizen",
             password_hash=hash_password(d.password), panchayat_id=gp.id)
    u.profile = CitizenProfile(village=d.village, district=d.district, state=d.state, address=d.address)
    db.add(u); db.commit(); db.refresh(u)
    return {"message": "Registration successful. Please log in.", "user": user_out(u)}

@router.post("/login")
def login(d: LoginIn, db: Session = Depends(get_db)):
    u = db.query(User).filter(func.lower(User.email) == d.email.lower()).first()
    if not u or not verify_password(d.password, u.password_hash):
        raise HTTPException(401, "Incorrect email or password")
    if not u.is_active:
        raise HTTPException(403, "This account has been disabled")
    return {"access_token": create_token(u.id, u.role), "token_type": "bearer", "user": user_out(u)}

@router.get("/me")
def me(u: User = Depends(current_user)):
    return user_out(u)

@router.put("/me")
def update_me(d: ProfileIn, u: User = Depends(current_user), db: Session = Depends(get_db)):
    u.full_name, u.mobile = d.full_name, d.mobile
    if not u.profile:
        u.profile = CitizenProfile()
    for k in ("village", "district", "state", "address"):
        setattr(u.profile, k, getattr(d, k))
    db.commit(); db.refresh(u)
    return user_out(u)
