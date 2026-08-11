import os
import json
import redis
from dotenv import load_dotenv

load_dotenv()

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
REDIS_DB = int(os.getenv("REDIS_DB", 0))

redis_client = redis.Redis(
    host=REDIS_HOST,
    port=REDIS_PORT,
    db=REDIS_DB,
    decode_responses=True
)

JOB_KEY_PREFIX = "job:"
QUEUE_NAME = "eval_queue"

def check_redis_connection():
    try:
        redis_client.ping()
        print("✅ Redis connected")
    except Exception as err:
        print(f"❌ Failed to connect to Redis: {err}")

def create_job(job_id: str, payload: dict) -> dict:
    """Creates a new evaluation job, stores initial pending state, and pushes to Redis queue."""
    job_data = {
        "job_id": job_id,
        "status": "pending",
        "payload": payload,
        "result": None,
        "error": None
    }
    redis_client.set(f"{JOB_KEY_PREFIX}{job_id}", json.dumps(job_data), ex=3600)
    redis_client.rpush(QUEUE_NAME, json.dumps({"job_id": job_id, "payload": payload}))
    return job_data

def get_job(job_id: str) -> dict:
    """Retrieves job state from Redis."""
    data = redis_client.get(f"{JOB_KEY_PREFIX}{job_id}")
    if data:
        return json.loads(data)
    return None

def update_job(job_id: str, status: str, result=None, error=None) -> dict:
    """Updates job status and result in Redis."""
    job_data = get_job(job_id)
    if job_data:
        job_data["status"] = status
        if result is not None:
            job_data["result"] = result
        if error is not None:
            job_data["error"] = error
        redis_client.set(f"{JOB_KEY_PREFIX}{job_id}", json.dumps(job_data), ex=3600)
    return job_data

def pop_job_blocking(timeout=0) -> dict:
    """Blocks waiting for job from Redis queue."""
    item = redis_client.blpop(QUEUE_NAME, timeout=timeout)
    if item:
        queue, data = item
        return json.loads(data)
    return None

def get_job_result(job_id: str) -> dict:
    job_data = get_job(job_id)

    if job_data["result"] is None:
        return {
            "error":  json.loads(job_data["error"]) if job_data["error"] is not None else "Error Executing code"
        }
    return json.loads(job_data["result"]);