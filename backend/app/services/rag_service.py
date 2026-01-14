import os
from typing import List, Dict, Any, Optional
from app.config import settings
from app.utils.document_processor import document_processor


class RAGService:
    def __init__(self):
        self._embeddings = None
        self._vector_store = None
    
    @property
    def embeddings(self):
        """Lazy load embeddings to avoid slow startup."""
        if self._embeddings is None:
            from langchain_huggingface import HuggingFaceEmbeddings
            print("Loading embedding model... (this may take a moment on first run)")
            self._embeddings = HuggingFaceEmbeddings(
                model_name=settings.EMBEDDING_MODEL,
                model_kwargs={'device': 'cpu'},
                encode_kwargs={'normalize_embeddings': True}
            )
        return self._embeddings
    
    @property
    def vector_store(self):
        """Lazy load vector store."""
        if self._vector_store is None:
            from langchain_chroma import Chroma
            self._vector_store = Chroma(
                persist_directory=settings.CHROMA_PERSIST_DIR,
                embedding_function=self.embeddings,
                collection_name="documents"
            )
        return self._vector_store
    
    def add_document(self, file_path: str, filename: str, file_type: str, document_id: str) -> int:
        """Process and add a document to the vector store."""
        # Extract text from the document
        text = document_processor.extract_text(file_path, file_type)
        
        # Chunk the text
        chunks_with_metadata = document_processor.chunk_text(text, filename)
        
        if not chunks_with_metadata:
            return 0
        
        # Attach document_id to every chunk (CRITICAL for deletion)
        enriched_chunks = []
        for chunk, metadata in chunks_with_metadata:
            metadata["document_id"] = document_id
            metadata["filename"] = filename
            enriched_chunks.append((chunk, metadata))
        
        # Add to vector store
        texts = [chunk for chunk, _ in enriched_chunks]
        metadatas = [metadata for _, metadata in enriched_chunks]
        
        self.vector_store.add_texts(
            texts=texts,
            metadatas=metadatas
        )
        
        return len(texts)
    
    def retrieve_relevant_context(self, query: str, k: int = None) -> List[Dict[str, Any]]:
        """Retrieve relevant document chunks for a query."""
        # Return empty if no documents uploaded yet
        if self._vector_store is None:
            return []
            
        k = k or settings.TOP_K_RESULTS
        
        try:
            results = self.vector_store.similarity_search_with_score(query, k=k)
            
            relevant_docs = []
            for doc, score in results:
                relevant_docs.append({
                    "content": doc.page_content,
                    "source": doc.metadata.get("filename", "Unknown"),
                    "chunk_index": doc.metadata.get("chunk_index", 0),
                    "score": float(score)
                })
            
            return relevant_docs
        except Exception as e:
            print(f"Error retrieving context: {e}")
            return []
    
    def delete_document(self, document_id: str) -> bool:
        """Delete all chunks for a document from the vector store."""
        if self._vector_store is None:
            return True
        
        try:
            collection = self.vector_store._collection
            
            results = collection.get(
                where={"document_id": document_id}
            )
            
            if results and results["ids"]:
                collection.delete(ids=results["ids"])
                print(f"Deleted {len(results['ids'])} chunks for document_id: {document_id}")
            
            self.vector_store.persist()
            return True
                
        except Exception as e:
            print(f"Error deleting document chunks: {e}")
            raise Exception(f"Failed to delete document from vector store: {str(e)}")
    
    def get_documents_count(self) -> int:
        """Get the total number of documents in the vector store."""
        if self._vector_store is None:
            return 0
        try:
            return self.vector_store._collection.count()
        except:
            return 0


rag_service = RAGService()
