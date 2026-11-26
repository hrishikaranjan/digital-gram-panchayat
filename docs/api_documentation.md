# API (base /api). Interactive docs: http://localhost:8000/docs
Auth: POST /auth/register, POST /auth/login, GET|PUT /auth/me
Public: GET /schemes /notices /projects /locations /emergency /funds /health
Citizen: POST /applications (multipart), GET /applications/mine, GET /applications/track/{id}, POST /complaints (multipart), GET /complaints/mine, GET /complaints/track/{id}, POST /feedback, GET /notifications, GET /stats/me, POST /chat
Admin: GET /admin/citizens|applications|complaints|feedback|stats, PATCH /admin/applications/{id}/status, PATCH /admin/complaints/{id}, POST|PUT|DELETE /schemes|/notices|/projects|/locations
Super admin: GET /super/stats|users, POST /super/admins, PATCH /super/users/{id}, CRUD /super/panchayats
Send `Authorization: Bearer <token>` for protected routes.
