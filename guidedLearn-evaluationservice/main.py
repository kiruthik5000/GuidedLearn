import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import uvicorn
from routes.eval_routes import router as eval_router
from config.redis import check_redis_connection

load_dotenv()

app = FastAPI(
    title="Evaluation Service",
    description="GuidedLearn Evaluation Service powered by FastAPI",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Routes
app.include_router(eval_router)

# Health check endpoint
@app.get("/health")
def health_check():
    return {"status": "OK", "service": "Evaluation Service"}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 3000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
