from datetime import date
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, model_validator

class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    mobile: str = Field(pattern=r"^[6-9]\d{9}$")
    password: str = Field(min_length=8, max_length=72)
    confirm_password: str
    village: str = Field(min_length=2)
    gram_panchayat: str = Field(min_length=2)
    district: str = Field(min_length=2)
    state: str = Field(min_length=2)
    address: str = Field(min_length=3)
    @model_validator(mode="after")
    def match(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")
        if not (any(c.isalpha() for c in self.password) and any(c.isdigit() for c in self.password)):
            raise ValueError("Password must contain letters and numbers")
        return self

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class ProfileIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    mobile: str = Field(pattern=r"^[6-9]\d{9}$")
    village: Optional[str] = None; district: Optional[str] = None; state: Optional[str] = None
    address: Optional[str] = None

class StatusIn(BaseModel):
    status: str
    remarks: Optional[str] = None

class FeedbackIn(BaseModel):
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=3)
    rating: Optional[int] = Field(default=None, ge=1, le=5)

class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    lang: str = "en"

class SchemeIn(BaseModel):
    name: str = Field(min_length=2); category: str = Field(min_length=2)
    description: Optional[str] = None; eligibility: Optional[str] = None; documents: Optional[str] = None
    benefits: Optional[str] = None; process: Optional[str] = None; website: Optional[str] = None

class NoticeIn(BaseModel):
    title: str = Field(min_length=2); description: str = Field(min_length=2)
    category: str = "General"; attachment_path: Optional[str] = None

class ProjectIn(BaseModel):
    name: str = Field(min_length=2); description: Optional[str] = None
    budget: float = Field(default=0, ge=0)
    start_date: Optional[date] = None; expected_end: Optional[date] = None
    status: str = "Planned"; progress: int = Field(default=0, ge=0, le=100)
    photo_path: Optional[str] = None

class LocationIn(BaseModel):
    name: str = Field(min_length=2); category: Optional[str] = None
    lat: float = Field(ge=-90, le=90); lng: float = Field(ge=-180, le=180)
    description: Optional[str] = None

class PanchayatIn(BaseModel):
    name: str = Field(min_length=2); village: Optional[str] = None
    district: Optional[str] = None; state: Optional[str] = None; contact_email: Optional[str] = None

class AdminIn(BaseModel):
    full_name: str = Field(min_length=2); email: EmailStr
    mobile: str = Field(pattern=r"^[6-9]\d{9}$")
    password: str = Field(min_length=8, max_length=72); panchayat_id: int

class UserPatch(BaseModel):
    is_active: Optional[bool] = None
    role: Optional[str] = None
