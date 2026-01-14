from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

# Thread Schemas
class ThreadBase(BaseModel):
    title: Optional[str] = "New Conversation"

class ThreadCreate(ThreadBase):
    pass

class ThreadUpdate(BaseModel):
    title: Optional[str] = None

class ThreadResponse(ThreadBase):
    id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class ThreadListResponse(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    last_message: Optional[str] = None
    
    class Config:
        from_attributes = True

# Message Schemas
class MessageBase(BaseModel):
    content: str

class MessageCreate(MessageBase):
    enable_web_search: bool = False

class SourceInfo(BaseModel):
    type: str  # 'document' or 'web'
    title: str
    content: str
    url: Optional[str] = None

class MessageResponse(BaseModel):
    id: str
    thread_id: str
    role: str
    content: str
    sources: Optional[List[SourceInfo]] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Document Schemas
class DocumentBase(BaseModel):
    filename: str
    file_type: str

class DocumentResponse(DocumentBase):
    id: str
    chunk_count: int
    uploaded_at: datetime
    
    class Config:
        from_attributes = True

# Chat Schemas
class ChatRequest(BaseModel):
    message: str
    enable_web_search: bool = False

class ChatStreamResponse(BaseModel):
    type: str  # 'token', 'sources', 'done', 'error', 'status'
    content: Optional[str] = None
    sources: Optional[List[SourceInfo]] = None
    status: Optional[str] = None