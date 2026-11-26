# Database design (PostgreSQL via SQLAlchemy)
users(role: citizen|admin|super_admin, panchayat_id) -> panchayats; citizen_profiles(user_id unique);
certificate_applications(app_id unique, status check) -> application_status_history; complaints(complaint_id unique, status check) -> complaint_remarks;
government_schemes; village_notices; development_projects(progress 0-100) -> fund_allocations; project_locations; feedback; notifications.
All main tables have created_at/updated_at, foreign keys and indexes on lookup columns. Run `python -m app.export_schema` for full DDL.
