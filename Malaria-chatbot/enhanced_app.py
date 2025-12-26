# This file should be ignored, for future ehnancement and testing

# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from haystack.document_stores import InMemoryDocumentStore
# from haystack.nodes import EmbeddingRetriever, FARMReader
# from haystack.pipelines import ExtractiveQAPipeline
# from haystack.nodes import PreProcessor
# from docx import Document
# import logging
# from typing import List, Dict
# import re

# # Configure logging
# logging.basicConfig(level=logging.INFO)
# logger = logging.getLogger(__name__)

# class MalariaBot:
#     def __init__(self, docx_path: str):
#         self.document_store = None
#         self.retriever = None
#         self.qa_pipeline = None
#         self.setup_bot(docx_path)
    
#     def read_docx(self, docx_file: str) -> str:
#         """Read and extract text from Word document"""
#         try:
#             doc = Document(docx_file)
#             text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
#             logger.info(f"Successfully loaded document with {len(text)} characters")
#             return text
#         except Exception as e:
#             logger.error(f"Error reading document: {e}")
#             raise
    
#     def setup_bot(self, docx_path: str):
#         """Initialize the malaria bot with document processing and ML models"""
#         try:
#             print("🚀 Starting MalariaBot initialization...")
            
#             # 1. Load document
#             print("📄 Loading malaria document...")
#             text = self.read_docx(docx_path)
            
#             # 2. Enhanced document store with BM25 + embeddings
#             print("💾 Setting up document store...")
#             self.document_store = InMemoryDocumentStore(
#                 use_bm25=True, 
#                 embedding_dim=384,
#                 similarity="cosine"
#             )
            
#             # 3. Improved preprocessing - better for Q&A documents
#             print("⚙️ Processing document chunks...")
#             preprocessor = PreProcessor(
#                 split_by="word",
#                 split_length=150,  # Larger chunks for better context
#                 split_overlap=30,   # Good overlap
#                 split_respect_sentence_boundary=True,
#                 clean_empty_lines=True,
#                 clean_whitespace=True
#             )
            
#             # Convert to documents format
#             docs = [{"content": text, "meta": {"source": "malaria_guide"}}]
#             processed_docs = preprocessor.process(docs)
            
#             print(f"📊 Created {len(processed_docs)} document chunks")
            
#             # 4. Store documents
#             self.document_store.write_documents(processed_docs)
            
#             # 5. Setup retriever - using a good free model
#             print("🔍 Setting up retriever model...")
#             self.retriever = EmbeddingRetriever(
#                 document_store=self.document_store,
#                 embedding_model="sentence-transformers/all-mpnet-base-v2",
#                 model_format="sentence_transformers"
#             )
            
#             # 6. Update embeddings
#             print("🧠 Computing embeddings (this may take a moment)...")
#             self.document_store.update_embeddings(self.retriever)
            
#             # 7. Setup question-answering pipeline with a good free model
#             print("🤖 Loading QA model...")
#             reader = FARMReader(
#                 model_name_or_path="deepset/roberta-base-squad2",
#                 use_gpu=False,
#                 context_window_size=300,
#                 return_no_answer=True
#             )
            
#             self.qa_pipeline = ExtractiveQAPipeline(self.retriever, reader)
            
#             print("✅ MalariaBot setup completed successfully!")
            
#         except Exception as e:
#             logger.error(f"Error setting up bot: {e}")
#             raise
    
#     def clean_and_format_answer(self, answer: str) -> str:
#         """Clean and format the answer for better readability"""
#         if not answer:
#             return ""
            
#         # Remove extra whitespace
#         answer = re.sub(r'\s+', ' ', answer.strip())
        
#         # Ensure proper sentence ending
#         if answer and not answer.endswith(('.', '!', '?')):
#             answer += '.'
        
#         # Capitalize first letter
#         if answer:
#             answer = answer[0].upper() + answer[1:]
        
#         return answer
    
#     def get_fallback_answer(self, question: str) -> Dict:
#         """Fallback to simple retrieval when QA fails"""
#         try:
#             retrieval_result = self.retriever.retrieve(question, top_k=2)
#             if retrieval_result:
#                 # Get the most relevant chunk
#                 best_doc = retrieval_result[0]
#                 content = best_doc.content
                
#                 # Try to find the most relevant sentence
#                 sentences = content.split('.')
#                 question_words = set(question.lower().split())
                
#                 best_sentence = ""
#                 best_score = 0
                
#                 for sentence in sentences:
#                     if len(sentence.strip()) < 10:  # Skip very short sentences
#                         continue
#                     sentence_words = set(sentence.lower().split())
#                     overlap = len(question_words.intersection(sentence_words))
#                     if overlap > best_score:
#                         best_score = overlap
#                         best_sentence = sentence.strip()
                
#                 if best_sentence:
#                     answer = best_sentence
#                 else:
#                     # If no good sentence found, use first part of chunk
#                     answer = content[:200] + "..." if len(content) > 200 else content
                
#                 return {
#                     "answer": self.clean_and_format_answer(answer),
#                     "confidence": min(0.7, best_score * 0.1),
#                     "source": "Document retrieval",
#                     "context": content[:300] + "..." if len(content) > 300 else content
#                 }
#             else:
#                 return {
#                     "answer": "I don't have specific information about that malaria-related question in my knowledge base. Please consult a healthcare professional for medical advice.",
#                     "confidence": 0.0,
#                     "source": "No match",
#                     "context": ""
#                 }
#         except Exception as e:
#             logger.error(f"Error in fallback: {e}")
#             return {
#                 "answer": "I'm having trouble finding information about that. Please try rephrasing your question.",
#                 "confidence": 0.0,
#                 "source": "Error",
#                 "context": ""
#             }
    
#     def get_answer(self, question: str, top_k: int = 3) -> Dict:
#         """Get answer to malaria-related question with enhanced processing"""
#         try:
#             # Run the QA pipeline
#             result = self.qa_pipeline.run(
#                 query=question,
#                 params={
#                     "Retriever": {"top_k": top_k * 2},
#                     "Reader": {"top_k": top_k}
#                 }
#             )
            
#             # Check if we got good answers
#             if result["answers"] and len(result["answers"]) > 0:
#                 best_answer = result["answers"][0]
                
#                 # Only use the answer if confidence is reasonable
#                 if best_answer.score > 0.1:  # Threshold for acceptable answers
#                     return {
#                         "answer": self.clean_and_format_answer(best_answer.answer),
#                         "confidence": round(min(best_answer.score, 0.95), 2),
#                         "source": "Extractive QA",
#                         "context": best_answer.context[:300] + "..." if len(best_answer.context) > 300 else best_answer.context
#                     }
            
#             # Fallback to document retrieval
#             return self.get_fallback_answer(question)
            
#         except Exception as e:
#             logger.error(f"Error getting answer: {e}")
#             return self.get_fallback_answer(question)

# # Initialize the bot
# print("🦟 Initializing Enhanced MalariaBot...")
# try:
#     malaria_bot = MalariaBot("malaria_info.docx")
# except Exception as e:
#     logger.error(f"Failed to initialize MalariaBot: {e}")
#     malaria_bot = None

# # FastAPI setup
# app = FastAPI(title="Enhanced Malaria Chatbot API", version="2.0")

# origins = [
#     "http://localhost:3000",
#     "http://localhost:5000",
#     "http://localhost:8080",
#     "*"  # Allow all origins for development
# ]

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=origins,
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"]
# )

# class Query(BaseModel):
#     question: str
#     include_context: bool = False

# class HealthCheck(BaseModel):
#     status: str
#     message: str

# @app.get("/health", response_model=HealthCheck)
# async def health_check():
#     """Health check endpoint"""
#     if malaria_bot is None:
#         raise HTTPException(status_code=503, detail="Bot not initialized")
#     return HealthCheck(status="healthy", message="MalariaBot is ready")

# @app.post("/ask")
# async def ask_question(query: Query):
#     """Enhanced endpoint for asking malaria-related questions"""
#     if malaria_bot is None:
#         raise HTTPException(status_code=503, detail="Bot not initialized")
    
#     if not query.question.strip():
#         raise HTTPException(status_code=400, detail="Question cannot be empty")
    
#     logger.info(f"Received question: {query.question}")
    
#     try:
#         result = malaria_bot.get_answer(query.question)
        
#         # Filter response based on client needs
#         response = {
#             "answer": result["answer"],
#             "confidence": result["confidence"]
#         }
        
#         if query.include_context:
#             response["context"] = result["context"]
#             response["source"] = result["source"]
        
#         return response
        
#     except Exception as e:
#         logger.error(f"Error processing question: {e}")
#         raise HTTPException(status_code=500, detail="Internal server error")

# @app.get("/")
# async def root():
#     """Root endpoint with API information"""
#     return {
#         "message": "Enhanced Malaria Chatbot API (No OpenAI)",
#         "version": "2.0",
#         "endpoints": {
#             "/ask": "POST - Ask malaria-related questions",
#             "/health": "GET - Check bot health status"
#         }
#     }

# if __name__ == "__main__":
#     import uvicorn
#     print("\n🚀 Starting FastAPI server...")
#     uvicorn.run(app, host="0.0.0.0", port=8000)