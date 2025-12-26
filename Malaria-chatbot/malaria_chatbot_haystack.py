from haystack.document_stores import InMemoryDocumentStore
from haystack.nodes import EmbeddingRetriever
from haystack.pipelines import DocumentSearchPipeline
from haystack.utils import clean_wiki_text
from docx import Document
from haystack.nodes import PreProcessor
from haystack.utils import launch_es

# 1. Read Word doc content
def read_docx(docx_file):
    doc = Document(docx_file)
    text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
    return text

# 2. Load and preprocess document
text = read_docx("malaria_info.docx")
document_store = InMemoryDocumentStore(embedding_dim=384)

# 3. Convert to Haystack documents
docs = [{"content": text}]
preprocessor = PreProcessor(split_by="word", split_length=100)
processed_docs = preprocessor.process(docs)

# 4. Write docs to memory
document_store.write_documents(processed_docs)

# 5. Retriever model (fast)
retriever = EmbeddingRetriever(document_store=document_store, embedding_model="sentence-transformers/all-MiniLM-L6-v2")
document_store.update_embeddings(retriever)

# 6. Search pipeline
pipeline = DocumentSearchPipeline(retriever)

# 7. Chat loop
print("\n💬 MalariaBot is ready. Ask your questions! (type 'exit' to quit)\n")

while True:
    query = input("You: ")
    if query.lower() == "exit":
        print("MalariaBot: Goodbye!")
        break

    result = pipeline.run(query=query, params={"Retriever": {"top_k": 1}})
    answer = result["documents"][0].content
    print("MalariaBot:", answer)




# uvicorn app:app --reload   --> Run this command to start the server
