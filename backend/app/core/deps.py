import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
from .config import settings
from ..database.database import get_db
from ..models import User

bearer = HTTPBearer(auto_error=False)

def current_user(cred=Depends(bearer), db: Session = Depends(get_db)) -> User:
    if not cred:
        raise HTTPException(401, "Please log in to continue")
    try:
        data = jwt.decode(cred.credentials, settings.SECRET_KEY, algorithms=["HS256"])
        user = db.get(User, int(data["sub"]))
    except (jwt.PyJWTError, ValueError):
        raise HTTPException(401, "Session expired. Please log in again")
    if not user or not user.is_active:
        raise HTTPException(401, "Account not found or disabled")
    return user

def roles(*allowed):
    def dep(u: User = Depends(current_user)) -> User:
        if u.role not in allowed:
            raise HTTPException(403, "You do not have permission for this action")
        return u
    return dep

citizen_only = roles("citizen")
admin_only = roles("admin", "super_admin")
super_only = roles("super_admin")
