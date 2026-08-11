from fastapi import APIRouter, Request
from controllers.sql_controller import create_evaluation_job, get_job_status

router = APIRouter(tags=["Evaluation"])

@router.post("/evaluate")
@router.post("/api/evaluate/sql")
async def evaluate_sql(request: Request):
    body = await request.json()
    return create_evaluation_job(body)

@router.get("/status/{job_id}")
@router.get("/api/evaluate/status/{job_id}")
async def get_status(job_id: str):
    return get_job_status(job_id)
