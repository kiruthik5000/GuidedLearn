import uuid
from fastapi import HTTPException, status
from typing import Any, Dict
from config.redis import create_job, get_job

def create_evaluation_job(request_data: Dict[str, Any]):
    snapshot_name = request_data.get("snapshot_name") or request_data.get("snapshotName")
    if isinstance(snapshot_name, list) and len(snapshot_name) > 0:
        snapshot_name = snapshot_name[0]

    actual_query = request_data.get("actualQuery") or request_data.get("actual_query") or request_data.get("acutal_query")
    user_query = request_data.get("userQuery") or request_data.get("user_query")

    if not snapshot_name or not actual_query or not user_query:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "success": False,
                "error": "Missing required fields: snapshot_name, actualQuery, userQuery"
            }
        )

    normalized_data = {
        **request_data,
        "snapshot_name": snapshot_name,
        "actualQuery": actual_query,
        "userQuery": user_query
    }

    job_id = str(uuid.uuid4())
    job_info = create_job(job_id, normalized_data)

    return {
        "success": True,
        "job_id": job_id,
        "status": job_info["status"]
    }

def get_job_status(job_id: str):
    job_info = get_job(job_id)
    if not job_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "success": False,
                "error": f"Job with ID '{job_id}' not found."
            }
        )
    return {
        "success": True,
        "data": job_info
    }