import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .core.config import settings
from .database.database import Base, engine
from .middleware.security import SecurityHeaders
from .routers import auth, citizen, admin

app = FastAPI(title="Digital Gram Panchayat API", version="1.0.0",
              description="Academic demo portal. Application workflows are simulated; no real certificates are issued.")
app.add_middleware(CORSMiddleware, allow_origins=settings.CORS_ORIGINS, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])
app.add_middleware(SecurityHeaders)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")
for r in (auth.router, citizen.router, admin.router):
    app.include_router(r, prefix="/api")

@app.on_event("startup")
def init():
    Base.metadata.create_all(bind=engine)

@app.get("/api/health")
def health():
    return {"status": "ok"}
