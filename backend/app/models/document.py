import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Integer
from app.database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    filename = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    chunk_count = Column(Integer, default=0)

    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)
