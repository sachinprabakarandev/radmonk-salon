import os
import faiss
import pickle
from sentence_transformers import SentenceTransformer
from pathlib import Path

# 📁 Paths
BASE_DIR = Path(__file__).resolve().parent.parent
DOCS_PATH = BASE_DIR / "data" / "documents"
INDEX_PATH = BASE_DIR / "data" / "faiss_index"

INDEX_FILE = INDEX_PATH / "index.bin"
METADATA_FILE = INDEX_PATH / "metadata.pkl"

# 🔥 Model (same dimension everywhere)
MODEL_NAME = "all-MiniLM-L6-v2"
model = SentenceTransformer(MODEL_NAME)

# 📦 CONFIG
CHUNK_SIZE = 300   # words per chunk
CHUNK_OVERLAP = 50


# --------------------------------------------------
# 🧠 1. LOAD DOCUMENTS
# --------------------------------------------------
def load_documents():
    docs = []

    for file in DOCS_PATH.glob("*"):
        if file.suffix in [".txt", ".md"]:
            with open(file, "r", encoding="utf-8") as f:
                docs.append(f.read())

    return docs


# --------------------------------------------------
# ✂️ 2. CHUNKING (IMPORTANT)
# --------------------------------------------------
def chunk_text(text):
    words = text.split()
    chunks = []

    start = 0
    while start < len(words):
        end = start + CHUNK_SIZE
        chunk = words[start:end]
        chunks.append(" ".join(chunk))

        # overlap
        start += CHUNK_SIZE - CHUNK_OVERLAP

    return chunks


def create_chunks(documents):
    all_chunks = []

    for doc in documents:
        chunks = chunk_text(doc)
        all_chunks.extend(chunks)

    return all_chunks


# --------------------------------------------------
# 🔢 3. EMBEDDINGS
# --------------------------------------------------
def create_embeddings(chunks):
    embeddings = model.encode(chunks, show_progress_bar=True)
    return embeddings


# --------------------------------------------------
# 🧱 4. BUILD FAISS INDEX
# --------------------------------------------------
def build_faiss_index(embeddings):
    dimension = embeddings.shape[1]

    index = faiss.IndexFlatL2(dimension)
    index.add(embeddings)

    return index


# --------------------------------------------------
# 💾 5. SAVE INDEX + METADATA
# --------------------------------------------------
def save_index(index, chunks):
    INDEX_PATH.mkdir(parents=True, exist_ok=True)

    # Save FAISS index
    faiss.write_index(index, str(INDEX_FILE))

    # Save metadata (chunks)
    with open(METADATA_FILE, "wb") as f:
        pickle.dump(chunks, f)

    print("✅ FAISS index saved successfully")


# --------------------------------------------------
# 🔄 6. LOAD INDEX (FOR API USAGE)
# --------------------------------------------------
def load_index():
    if not INDEX_FILE.exists():
        raise Exception("❌ Index not found. Run ingest.py first.")

    index = faiss.read_index(str(INDEX_FILE))

    with open(METADATA_FILE, "rb") as f:
        chunks = pickle.load(f)

    return index, chunks


# --------------------------------------------------
# 🚀 MAIN INGEST PIPELINE
# --------------------------------------------------
def run_ingestion():
    print("📂 Loading documents...")
    documents = load_documents()

    print(f"📄 Loaded {len(documents)} documents")

    print("✂️ Chunking...")
    chunks = create_chunks(documents)

    print(f"🧩 Created {len(chunks)} chunks")

    print("🔢 Creating embeddings...")
    embeddings = create_embeddings(chunks)

    print("🧱 Building FAISS index...")
    index = build_faiss_index(embeddings)

    print("💾 Saving index...")
    save_index(index, chunks)

    print("🚀 Ingestion complete!")


# --------------------------------------------------
# ENTRY POINT
# --------------------------------------------------
if __name__ == "__main__":
    run_ingestion()