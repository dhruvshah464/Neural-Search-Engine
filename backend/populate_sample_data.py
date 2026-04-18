#!/usr/bin/env python
"""
Script to populate the index with sample documents
"""
import asyncio
import json
from pathlib import Path
from app.services.index_service import get_index_service


SAMPLE_DOCUMENTS = [
    {
        "id": "doc_001",
        "title": "Introduction to Machine Learning",
        "content": "Machine learning is a subset of artificial intelligence that focuses on enabling systems to learn and improve from experience. It encompasses supervised learning, unsupervised learning, and reinforcement learning paradigms.",
        "metadata": {"source": "tutorial", "category": "ML"}
    },
    {
        "id": "doc_002",
        "title": "Deep Learning and Neural Networks",
        "content": "Deep learning involves training artificial neural networks with multiple layers to process data. Neural networks are inspired by biological neural networks and can solve complex tasks like image recognition and natural language processing.",
        "metadata": {"source": "guide", "category": "DL"}
    },
    {
        "id": "doc_003",
        "title": "Natural Language Processing Fundamentals",
        "content": "NLP is a branch of AI that deals with the interaction between computers and human language. It includes tasks like text classification, sentiment analysis, named entity recognition, and machine translation.",
        "metadata": {"source": "article", "category": "NLP"}
    },
    {
        "id": "doc_004",
        "title": "Computer Vision Applications",
        "content": "Computer vision enables machines to interpret visual information from the world. Applications include object detection, facial recognition, medical image analysis, and autonomous vehicle perception systems.",
        "metadata": {"source": "blog", "category": "CV"}
    },
    {
        "id": "doc_005",
        "title": "Transformers and BERT",
        "content": "Transformer architecture has revolutionized NLP with attention mechanisms. BERT (Bidirectional Encoder Representations from Transformers) is a pre-trained model that achieves state-of-the-art results on various NLP tasks.",
        "metadata": {"source": "paper", "category": "NLP"}
    },
    {
        "id": "doc_006",
        "title": "Vector Databases and Semantic Search",
        "content": "Vector databases like FAISS store high-dimensional embeddings of data points. Semantic search uses these embeddings to find semantically similar documents, enabling more intuitive and relevant search results.",
        "metadata": {"source": "guide", "category": "Search"}
    },
    {
        "id": "doc_007",
        "title": "Retrieval Augmented Generation",
        "content": "RAG combines retrieval and generation to improve language model outputs. It retrieves relevant documents and uses them as context for generating more accurate and informed responses.",
        "metadata": {"source": "research", "category": "AI"}
    },
    {
        "id": "doc_008",
        "title": "Clustering Algorithms and Techniques",
        "content": "Clustering groups similar data points together without labels. Common algorithms include K-means, hierarchical clustering, DBSCAN, and Gaussian mixture models, each suitable for different data types.",
        "metadata": {"source": "tutorial", "category": "ML"}
    },
    {
        "id": "doc_009",
        "title": "Time Series Analysis and Forecasting",
        "content": "Time series analysis examines data points collected over time. Forecasting predicts future values using techniques like ARIMA, exponential smoothing, and neural networks like LSTMs.",
        "metadata": {"source": "course", "category": "Data"}
    },
    {
        "id": "doc_010",
        "title": "Recommendation Systems",
        "content": "Recommendation systems predict user preferences and suggest relevant items. Methods include collaborative filtering, content-based filtering, and hybrid approaches combining both techniques.",
        "metadata": {"source": "article", "category": "ML"}
    }
]


async def populate_sample_data():
    """Populate the index with sample documents"""
    index_service = get_index_service()
    
    print("Populating index with sample documents...")
    count = await index_service.add_documents(SAMPLE_DOCUMENTS)
    print(f"Added {count} documents to the index")
    
    # Print statistics
    stats = index_service.get_statistics()
    print("\nIndex Statistics:")
    print(f"Total documents: {stats['total_documents']}")
    print(f"Embedding dimension: {stats['embedding_dimension']}")
    print(f"Index size: {stats['index_size_mb']} MB")


if __name__ == "__main__":
    asyncio.run(populate_sample_data())
