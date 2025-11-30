# CORS 
from fastapi import FastAPI, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import os
# Langchain 
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings

app = FastAPI()
load_dotenv()

llm_api_key = os.getenv("GROQ_API_KEY")

# Allowed CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# PDF-Q&A logic
def ask_question_from_pdf(pdf_path: str, question: str) -> str:
    # Load PDF
    loader = PyPDFLoader(pdf_path)
    docs = loader.load()

    # Split text into chunks
    splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=200)
    chunks = splitter.split_documents(docs)

    # Create embeddings and FAISS vectorstore
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    vectorstore = FAISS.from_documents(chunks, embeddings)

    # Retriever
    retriever = vectorstore.as_retriever()
    relevant_docs = retriever.invoke(question)
    context = "\n\n".join([doc.page_content for doc in relevant_docs])

    # Local LLM with Groq LLM models
    #"llama3-8b-8192", "mixtral-8x7b-32768", "gemma-7b-it" -> models that can be used
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0) 
    answer = llm.invoke(
        f"Answer the question using the context below:\n\nContext:\n{context}\n\nQuestion: {question}"
    )

    return answer.content

# API Endpoint
@app.post("/pdf-qa")
async def pdf_qa(pdf: UploadFile, question: str = Form(...)):
    # Save uploaded PDF temporarily
    temp_path = "temp.pdf"
    content = await pdf.read()
    with open(temp_path, "wb") as f:
        f.write(content)

    try:
        answer = ask_question_from_pdf(temp_path, question)
    except Exception as e:
        return JSONResponse({"answer": f"Error: {str(e)}"}, status_code=500)
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

    return JSONResponse({"answer": answer})
