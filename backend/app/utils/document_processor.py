import os
from typing import List, Tuple
from pypdf import PdfReader
from docx import Document as DocxDocument
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import settings

class DocumentProcessor:
    def __init__(self):
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP,
            length_function=len,
            separators=["\n\n", "\n", " ", ""]
        )
    
    def extract_text(self, file_path: str, file_type: str) -> str:
        """Extract text content from various document formats."""
        if file_type == "pdf":
            return self._extract_pdf(file_path)
        elif file_type == "docx":
            return self._extract_docx(file_path)
        elif file_type in ["txt", "md"]:
            return self._extract_text_file(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_type}")
    
    def _extract_pdf(self, file_path: str) -> str:
        """Extract text from PDF file."""
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text
    
    def _extract_docx(self, file_path: str) -> str:
        """Extract text from DOCX file."""
        doc = DocxDocument(file_path)
        text = ""
        for para in doc.paragraphs:
            text += para.text + "\n"
        return text
    
    def _extract_text_file(self, file_path: str) -> str:
        """Extract text from TXT or MD file."""
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read()
    
    def chunk_text(self, text: str, filename: str) -> List[Tuple[str, dict]]:
        """Split text into chunks with metadata."""
        chunks = self.text_splitter.split_text(text)
        return [
            (chunk, {"source": filename, "chunk_index": i})
            for i, chunk in enumerate(chunks)
        ]

document_processor = DocumentProcessor()
