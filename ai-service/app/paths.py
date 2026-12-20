from pathlib import Path

# Root direktori ai-service, ditentukan dari lokasi file ini agar path
# tetap valid dari perintah yang dijalankan di direktori mana pun.
AI_SERVICE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = AI_SERVICE_DIR / "data"
DATASET_DIR = DATA_DIR / "datasets"
PROCESSED_DIR = DATA_DIR / "processed"
MODEL_DIR = DATA_DIR / "models"
VECTOR_STORE_DIR = DATA_DIR / "vector_store" / "chroma"
BUSINESS_DOCS_DIR = AI_SERVICE_DIR / "docs" / "business"
