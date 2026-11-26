from datetime import datetime
from sqlalchemy import (Column, Integer, String, Text, Boolean, DateTime, Date, ForeignKey,
                        Numeric, Float, CheckConstraint)
from sqlalchemy.orm import relationship
from ..database.database import Base

class TS:
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

class Panchayat(TS, Base):
    __tablename__ = "panchayats"
    id = Column(Integer, primary_key=True)
    name = Column(String(150), nullable=False, unique=True, index=True)
    village = Column(String(150)); district = Column(String(100)); state = Column(String(100))
    contact_email = Column(String(150))

class User(TS, Base):
    __tablename__ = "users"
    __table_args__ = (CheckConstraint("role in ('citizen','admin','super_admin')", name="ck_role"),)
    id = Column(Integer, primary_key=True)
    email = Column(String(150), nullable=False, unique=True, index=True)
    mobile = Column(String(15), nullable=False)
    password_hash = Column(String(200), nullable=False)
    full_name = Column(String(150), nullable=False)
    role = Column(String(20), nullable=False, default="citizen", index=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    panchayat = relationship("Panchayat")
    profile = relationship("CitizenProfile", uselist=False, back_populates="user", cascade="all,delete-orphan")

class CitizenProfile(TS, Base):
    __tablename__ = "citizen_profiles"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    village = Column(String(150)); district = Column(String(100)); state = Column(String(100))
    address = Column(Text)
    user = relationship("User", back_populates="profile")

class CertificateApplication(TS, Base):
    __tablename__ = "certificate_applications"
    __table_args__ = (CheckConstraint("status in ('Submitted','Under Review','Correction Required','Approved','Rejected')", name="ck_app_status"),)
    id = Column(Integer, primary_key=True)
    app_id = Column(String(30), unique=True, nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    applicant_name = Column(String(150), nullable=False)
    app_type = Column(String(60), nullable=False)
    mobile = Column(String(15), nullable=False)
    address = Column(Text, nullable=False)
    details = Column(Text)
    document_path = Column(String(255))
    status = Column(String(30), default="Submitted", nullable=False, index=True)
    admin_remarks = Column(Text)
    history = relationship("ApplicationStatusHistory", order_by="ApplicationStatusHistory.id", cascade="all,delete-orphan")

class ApplicationStatusHistory(Base):
    __tablename__ = "application_status_history"
    id = Column(Integer, primary_key=True)
    application_id = Column(Integer, ForeignKey("certificate_applications.id", ondelete="CASCADE"), index=True, nullable=False)
    status = Column(String(30), nullable=False)
    remarks = Column(Text)
    changed_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class Complaint(TS, Base):
    __tablename__ = "complaints"
    __table_args__ = (CheckConstraint("status in ('Submitted','In Progress','Resolved','Rejected')", name="ck_cmp_status"),)
    id = Column(Integer, primary_key=True)
    complaint_id = Column(String(30), unique=True, nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    title = Column(String(200), nullable=False)
    category = Column(String(60), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(String(255))
    photo_path = Column(String(255))
    status = Column(String(30), default="Submitted", nullable=False, index=True)
    remarks = relationship("ComplaintRemark", order_by="ComplaintRemark.id", cascade="all,delete-orphan")

class ComplaintRemark(Base):
    __tablename__ = "complaint_remarks"
    id = Column(Integer, primary_key=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id", ondelete="CASCADE"), index=True, nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"))
    remark = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class GovernmentScheme(TS, Base):
    __tablename__ = "government_schemes"
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    category = Column(String(60), nullable=False, index=True)
    description = Column(Text); eligibility = Column(Text); documents = Column(Text)
    benefits = Column(Text); process = Column(Text); website = Column(String(255))

class VillageNotice(TS, Base):
    __tablename__ = "village_notices"
    id = Column(Integer, primary_key=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(60), default="General")
    attachment_path = Column(String(255))
    published_at = Column(DateTime, default=datetime.utcnow, index=True)

class DevelopmentProject(TS, Base):
    __tablename__ = "development_projects"
    __table_args__ = (CheckConstraint("progress between 0 and 100", name="ck_progress"),)
    id = Column(Integer, primary_key=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    budget = Column(Numeric(14, 2), default=0)
    start_date = Column(Date); expected_end = Column(Date)
    status = Column(String(30), default="Planned")
    progress = Column(Integer, default=0, nullable=False)
    photo_path = Column(String(255))
    funds = relationship("FundAllocation", cascade="all,delete-orphan")

class FundAllocation(TS, Base):
    __tablename__ = "fund_allocations"
    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("development_projects.id", ondelete="CASCADE"), index=True, nullable=False)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    allocated = Column(Numeric(14, 2), default=0, nullable=False)
    spent = Column(Numeric(14, 2), default=0, nullable=False)
    fiscal_year = Column(String(9))
    is_demo = Column(Boolean, default=True)

class ProjectLocation(TS, Base):
    __tablename__ = "project_locations"
    id = Column(Integer, primary_key=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    name = Column(String(150), nullable=False)
    category = Column(String(60))
    lat = Column(Float, nullable=False); lng = Column(Float, nullable=False)
    description = Column(Text)

class Feedback(TS, Base):
    __tablename__ = "feedback"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), index=True)
    subject = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    rating = Column(Integer)
    user = relationship("User")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
