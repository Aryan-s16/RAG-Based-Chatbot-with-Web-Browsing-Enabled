from typing import List, Dict, Any, AsyncGenerator
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from app.config import settings

class LLMService:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=settings.GROQ_API_KEY,
            model_name=settings.LLM_MODEL,
            temperature=0.7,
            streaming=True
        )
        
        self.system_prompt = """You are Fyora, a helpful and knowledgeable AI assistant. You provide accurate, thoughtful, and well-structured responses.

When given context from documents or web search results, use that information to provide informed answers. Always cite your sources when using provided context.

Guidelines:
- Be concise but comprehensive
- Use markdown formatting when appropriate
- If you're unsure about something, acknowledge it
- When citing sources, mention the document name or website
- Be helpful and friendly in your responses"""

    def build_context_prompt(
        self,
        user_message: str,
        rag_context: List[Dict[str, Any]] = None,
        search_context: str = None,
        chat_history: List[Dict[str, str]] = None
    ) -> str:
        """Build the full prompt with context."""
        prompt_parts = []
        
        # Add RAG context if available
        if rag_context:
            prompt_parts.append("Relevant Document Context:")
            for i, doc in enumerate(rag_context, 1):
                prompt_parts.append(f"\n[Document: {doc['source']}]\n{doc['content']}")
            prompt_parts.append("\n")
        
        # Add search context if available
        if search_context:
            prompt_parts.append(search_context)
            prompt_parts.append("\n")
        
        # Add user message
        prompt_parts.append(f"User Question: {user_message}")
        
        if rag_context or search_context:
            prompt_parts.append("\nPlease answer based on the provided context. Cite sources where appropriate.")
        
        return "\n".join(prompt_parts)
    
    def build_messages(
        self,
        user_message: str,
        rag_context: List[Dict[str, Any]] = None,
        search_context: str = None,
        chat_history: List[Dict[str, str]] = None
    ) -> List:
        """Build message list for the LLM."""
        messages = [SystemMessage(content=self.system_prompt)]
        
        # Add chat history (last 10 messages for context)
        if chat_history:
            for msg in chat_history[-10:]:
                if msg["role"] == "user":
                    messages.append(HumanMessage(content=msg["content"]))
                else:
                    messages.append(AIMessage(content=msg["content"]))
        
        # Build the current prompt with context
        current_prompt = self.build_context_prompt(
            user_message, rag_context, search_context
        )
        messages.append(HumanMessage(content=current_prompt))
        
        return messages
    
    async def generate_stream(
        self,
        user_message: str,
        rag_context: List[Dict[str, Any]] = None,
        search_context: str = None,
        chat_history: List[Dict[str, str]] = None
    ) -> AsyncGenerator[str, None]:
        """Generate streaming response from the LLM."""
        messages = self.build_messages(
            user_message, rag_context, search_context, chat_history
        )
        
        async for chunk in self.llm.astream(messages):
            if chunk.content:
                yield chunk.content
    
    async def generate_title(self, first_message: str) -> str:
        """Generate a title for a conversation thread."""
        prompt = f"""Generate a short, concise title (max 6 words) for a conversation that starts with this message:

"{first_message}"

Return only the title, nothing else."""
        
        messages = [HumanMessage(content=prompt)]
        response = await self.llm.ainvoke(messages)
        
        title = response.content.strip().strip('"').strip("'")
        return title[:50] if len(title) > 50 else title

llm_service = LLMService()
