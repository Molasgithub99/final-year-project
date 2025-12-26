from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from haystack.document_stores import InMemoryDocumentStore
from haystack.nodes import EmbeddingRetriever
from haystack.pipelines import DocumentSearchPipeline
from haystack.utils import clean_wiki_text
from docx import Document
from haystack.nodes import PreProcessor

# === Load and prepare your malaria Word doc ===

def read_docx(docx_file):
    doc = Document(docx_file)
    text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
    return text

text = read_docx("malaria_info.docx")
document_store = InMemoryDocumentStore(use_bm25=True, embedding_dim=384)

docs = [{"content": text}]
preprocessor = PreProcessor(split_by="word", split_length=200, split_overlap=20, split_respect_sentence_boundary=True)
processed_docs = preprocessor.process(docs)
document_store.write_documents(processed_docs)

retriever = EmbeddingRetriever(document_store=document_store, embedding_model="sentence-transformers/all-MiniLM-L6-v2")
document_store.update_embeddings(retriever)

pipeline = DocumentSearchPipeline(retriever)

# === Define FastAPI app ===

app = FastAPI()

origins = [
    "http://localhost:5000", #Allows my express backend to make requests
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
class Query(BaseModel):
    question: str

@app.post("/ask")
async def ask_question(query: Query):
    print("Fast API recieved question", query.question)
    result = pipeline.run(query=query.question, params={"Retriever": {"top_k": 1}})
    answer = result["documents"][0].content
    return {"answer": answer}

# uvicorn app:app --reload   --> Run this command to start the server
