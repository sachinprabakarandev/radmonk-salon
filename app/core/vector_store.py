import faiss
import numpy as np

index = faiss.IndexFlatL2(384)

documents = []

def add_documents(texts, embeddings):
    global documents
    index.add(np.array(embeddings))
    documents.extend(texts)

def search(query_embedding, k=3):
    if not documents or index.ntotal == 0:
        return []

    D, I = index.search(query_embedding.reshape(1, -1), k)
    return [documents[i] for i in I[0] if 0 <= i < len(documents)]
