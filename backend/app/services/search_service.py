from typing import List, Dict, Any
from tavily import TavilyClient
from app.config import settings

class SearchService:
    def __init__(self):
        self.client = None
        if settings.TAVILY_API_KEY:
            self.client = TavilyClient(api_key=settings.TAVILY_API_KEY)
    
    def search(self, query: str, max_results: int = 5) -> List[Dict[str, Any]]:
        """Perform web search using Tavily API."""
        if not self.client:
            return []
        
        try:
            response = self.client.search(
                query=query,
                search_depth="basic",
                max_results=max_results,
                include_answer=False,
                include_raw_content=False
            )
            
            results = []
            for result in response.get("results", []):
                results.append({
                    "title": result.get("title", ""),
                    "content": result.get("content", ""),
                    "url": result.get("url", ""),
                    "score": result.get("score", 0)
                })
            
            return results
        except Exception as e:
            print(f"Search error: {e}")
            return []
    
    def format_search_context(self, results: List[Dict[str, Any]]) -> str:
        """Format search results as context for LLM."""
        if not results:
            return ""
        
        context_parts = ["Web Search Results:\n"]
        for i, result in enumerate(results, 1):
            context_parts.append(
                f"{i}. {result['title']}\n"
                f"   URL: {result['url']}\n"
                f"   {result['content']}\n"
            )
        
        return "\n".join(context_parts)

search_service = SearchService()
