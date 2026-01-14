from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models.thread import Thread
from app.models.message import Message
from app.schemas.schemas import (
    ThreadCreate, ThreadUpdate, ThreadResponse, ThreadListResponse
)

router = APIRouter(prefix="/threads", tags=["threads"])

@router.post("/", response_model=ThreadResponse)
def create_thread(thread: ThreadCreate, db: Session = Depends(get_db)):
    """Create a new conversation thread."""
    db_thread = Thread(title=thread.title or "New Conversation")
    db.add(db_thread)
    db.commit()
    db.refresh(db_thread)
    return db_thread

@router.get("/", response_model=List[ThreadListResponse])
def list_threads(db: Session = Depends(get_db)):
    """List all conversation threads with last message preview."""
    threads = db.query(Thread).order_by(desc(Thread.updated_at)).all()
    
    result = []
    for thread in threads:
        # Get last message for preview
        last_message = db.query(Message).filter(
            Message.thread_id == thread.id
        ).order_by(desc(Message.created_at)).first()
        
        result.append({
            "id": thread.id,
            "title": thread.title,
            "created_at": thread.created_at,
            "updated_at": thread.updated_at,
            "last_message": last_message.content[:100] if last_message else None
        })
    
    return result

@router.get("/{thread_id}", response_model=ThreadResponse)
def get_thread(thread_id: str, db: Session = Depends(get_db)):
    """Get a specific thread by ID."""
    thread = db.query(Thread).filter(Thread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    return thread

@router.patch("/{thread_id}", response_model=ThreadResponse)
def update_thread(
    thread_id: str,
    thread_update: ThreadUpdate,
    db: Session = Depends(get_db)
):
    """Update a thread's title."""
    thread = db.query(Thread).filter(Thread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    
    if thread_update.title:
        thread.title = thread_update.title
        thread.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(thread)
    return thread

@router.delete("/{thread_id}")
def delete_thread(thread_id: str, db: Session = Depends(get_db)):
    """Delete a conversation thread and all its messages."""
    thread = db.query(Thread).filter(Thread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    
    db.delete(thread)
    db.commit()
    return {"message": "Thread deleted successfully"}
