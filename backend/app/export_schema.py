"""Write database/schema.sql (PostgreSQL DDL) from the SQLAlchemy models.  Run: python -m app.export_schema"""
import os
from sqlalchemy.schema import CreateTable, CreateIndex
from sqlalchemy.dialects import postgresql
from .database.database import Base
from . import models  # noqa: F401

out = os.path.join(os.path.dirname(__file__), "..", "..", "database", "schema.sql")
with open(out, "w") as f:
    f.write("-- Generated from SQLAlchemy models. PostgreSQL DDL.\n\n")
    for t in Base.metadata.sorted_tables:
        f.write(str(CreateTable(t).compile(dialect=postgresql.dialect())).strip() + ";\n\n")
        for ix in t.indexes:
            f.write(str(CreateIndex(ix).compile(dialect=postgresql.dialect())).strip() + ";\n")
        f.write("\n")
print("Wrote", os.path.abspath(out))
