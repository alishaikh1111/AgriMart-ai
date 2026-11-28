"""
Agriamart AI - Crop Doctor FastAPI Microservice
Provides real-time machine learning image analysis for plant disease diagnosis,
symptoms, safe treatment protocols, and Agriamart product recommendations.
"""

from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import uvicorn

from model_engine import predict_crop_disease
from disease_knowledge import DISEASE_DATABASE

app = FastAPI(
    title="Agriamart AI - Crop Doctor Service",
    description="Intelligent Plant Disease Diagnostics for Farmers and Agronomists",
    version="1.0.0"
)

# Enable CORS for frontend and backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {
        "service": "Agriamart AI Crop Doctor Microservice",
        "status": "online",
        "version": "1.0.0",
        "supported_crops": ["Tomato", "Potato", "Rice (Paddy)", "Corn (Maize)", "Cotton", "Chilli / Pepper", "Grape", "Apple"],
        "endpoints": [
            "/health",
            "/api/detect-disease",
            "/api/crops",
            "/api/diseases"
        ]
    }


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "agriamart-crop-doctor-ai"}


@app.get("/api/crops")
def get_supported_crops():
    crops = sorted(list({v["crop"] for v in DISEASE_DATABASE.values()}))
    return {"success": True, "crops": crops}


@app.get("/api/diseases")
def get_all_diseases():
    return {
        "success": True,
        "count": len(DISEASE_DATABASE),
        "diseases": [
            {
                "id": k,
                "crop": v["crop"],
                "disease": v["disease"],
                "is_healthy": v["is_healthy"],
                "severity": v["severity"]
            }
            for k, v in DISEASE_DATABASE.items()
        ]
    }


@app.post("/api/detect-disease")
async def detect_disease(
    image: UploadFile = File(...),
    crop_hint: Optional[str] = Form(None)
):
    """
    Analyzes an uploaded crop leaf photograph.
    Returns:
    - Detected crop & disease
    - Confidence score
    - Foliage health metrics
    - Symptoms & causes
    - Organic & chemical treatment options
    - Recommended Agriamart e-commerce products
    - Safety disclaimer
    """
    if not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be a valid image (JPEG, PNG, WebP).")

    contents = await image.read()
    if len(contents) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image size exceeds 15 MB limit.")

    result = predict_crop_disease(contents, crop_hint=crop_hint)
    return result


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
