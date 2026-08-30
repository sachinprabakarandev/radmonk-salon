from app.core.embeddings import get_embedding
from app.core.vector_store import search

def retrieve(query):
    emb = get_embedding(query)
    docs = search(emb)
    return docs