import json
from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import asc
from app.database import get_db
from app.models.thread import Thread
from app.models.message import Message
from app.schemas.schemas import MessageResponse, ChatRequest, SourceInfo
from app.services.rag_service import rag_service
from app.services.search_service import search_service
from app.services.llm_service import llm_service

router = APIRouter(prefix="/threads/{thread_id}/messages", tags=["messages"])

@router.get("/", response_model=List[MessageResponse])
def get_messages(thread_id: str, db: Session = Depends(get_db)):
    """Get all messages for a thread."""
    thread = db.query(Thread).filter(Thread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    
    messages = db.query(Message).filter(
        Message.thread_id == thread_id
    ).order_by(asc(Message.created_at)).all()
    
    result = []
    for msg in messages:
        sources = None
        if msg.sources:
            try:
                sources = json.loads(msg.sources)
            except:
                pass
        
        result.append({
            "id": msg.id,
            "thread_id": msg.thread_id,
            "role": msg.role,
            "content": msg.content,
            "sources": sources,
            "created_at": msg.created_at
        })
    
    return result

@router.post("/chat")
async def chat(
    thread_id: str,
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    """Send a message and get a streaming response."""
    # Verify thread exists
    thread = db.query(Thread).filter(Thread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    
    # Save user message
    user_message = Message(
        thread_id=thread_id,
        role="user",
        content=request.message
    )
    db.add(user_message)
    db.commit()
    
    # Check if this is the first message and generate title
    message_count = db.query(Message).filter(Message.thread_id == thread_id).count()
    if message_count == 1:
        try:
            new_title = await llm_service.generate_title(request.message)
            thread.title = new_title
            db.commit()
        except Exception as e:
            print(f"Error generating title: {e}")
    
    # Update thread timestamp
    thread.updated_at = datetime.utcnow()
    db.commit()
    
    # Get chat history
    history_messages = db.query(Message).filter(
        Message.thread_id == thread_id
    ).order_by(asc(Message.created_at)).all()
    
    chat_history = [
        {"role": msg.role, "content": msg.content}
        for msg in history_messages[:-1]  # Exclude current message
    ]
    
    # Collect sources
    all_sources = []
    
    # Get RAG context
    rag_context = rag_service.retrieve_relevant_context(request.message)
    if rag_context:
        for doc in rag_context:
            all_sources.append({
                "type": "document",
                "title": doc["source"],
                "content": doc["content"][:200] + "..." if len(doc["content"]) > 200 else doc["content"],
                "url": None
            })
    
    # Get web search context if enabled
    search_context = None
    if request.enable_web_search:
        search_results = search_service.search(request.message)
        if search_results:
            search_context = search_service.format_search_context(search_results)
            for result in search_results:
                all_sources.append({
                    "type": "web",
                    "title": result["title"],
                    "content": result["content"][:200] + "..." if len(result["content"]) > 200 else result["content"],
                    "url": result["url"]
                })
    
    async def generate_stream():
        full_response = ""
        
        # Send status updates
        yield f"data: {json.dumps({'type': 'status', 'status': 'thinking'})}\n\n"
        
        if rag_context:
            yield f"data: {json.dumps({'type': 'status', 'status': 'retrieving documents'})}\n\n"
        
        if request.enable_web_search:
            yield f"data: {json.dumps({'type': 'status', 'status': 'searching web'})}\n\n"
        
        # Send sources before response
        if all_sources:
            yield f"data: {json.dumps({'type': 'sources', 'sources': all_sources})}\n\n"
        
        yield f"data: {json.dumps({'type': 'status', 'status': 'generating'})}\n\n"
        
        # Stream the response
        try:
            async for token in llm_service.generate_stream(
                request.message,
                rag_context=rag_context,
                search_context=search_context,
                chat_history=chat_history
            ):
                full_response += token
                yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"
            
            # Save assistant message
            assistant_message = Message(
                thread_id=thread_id,
                role="assistant",
                content=full_response,
                sources=json.dumps(all_sources) if all_sources else None
            )
            db.add(assistant_message)
            db.commit()
            
            yield f"data: {json.dumps({'type': 'done', 'message_id': assistant_message.id})}\n\n"
            
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"
    
    return StreamingResponse(
        generate_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
