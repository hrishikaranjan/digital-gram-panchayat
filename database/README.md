Tables are created automatically on backend start (`Base.metadata.create_all`).
- `python -m app.export_schema` (from `backend/`) writes `schema.sql` here.
- `python -m app.seed` loads the demo data (there is no separate seed.sql; the seed is a Python script so passwords are bcrypt-hashed).
