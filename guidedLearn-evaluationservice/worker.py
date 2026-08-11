import time
from config.redis import pop_job_blocking, update_job, check_redis_connection
from config.sqlite import setup_sqlite_db, execute_query, close_database, delete_sandbox

def process_job(job_data: dict):
    job_id = job_data.get("job_id")
    payload = job_data.get("payload", {})
    
    snapshot_name = payload.get("snapshot_name") or payload.get("snapshotName")
    if isinstance(snapshot_name, list) and len(snapshot_name) > 0:
        snapshot_name = snapshot_name[0]
    actual_query = payload.get("actualQuery") or payload.get("actual_query") or payload.get("acutal_query")
    user_query = payload.get("userQuery") or payload.get("user_query")

    print(f"⚙️ Processing Job [{job_id}]...")
    update_job(job_id, status="processing")

    if not snapshot_name or not actual_query or not user_query:
        err_msg = "Missing required fields: snapshot_name, actualQuery, userQuery"
        print(f"❌ Job [{job_id}] Failed: {err_msg}")
        update_job(job_id, status="failed", error=err_msg)
        return

    conn = None
    db_path = None
    try:
        conn, db_path = setup_sqlite_db(snapshot_name)
        expected_rows = execute_query(conn, actual_query)
        user_rows = execute_query(conn, user_query)

        result_data = {
            "expectedResult": expected_rows,
            "userResults": user_rows
        }

        print(f"✅ Job [{job_id}] Completed Successfully")
        update_job(job_id, status="completed", result=result_data)
    except Exception as e:
        print(f"❌ Job [{job_id}] Exception: {e}")
        update_job(job_id, status="failed", error=str(e))
    finally:
        if conn and db_path:
            close_database(conn)
            delete_sandbox(db_path)

def start_worker():
    print("🚀 Evaluation Worker started. Waiting for jobs...")
    check_redis_connection()
    while True:
        try:
            job_data = pop_job_blocking(timeout=5)
            if job_data:
                process_job(job_data)
        except Exception as err:
            print(f"Worker Error: {err}")
            time.sleep(2)

if __name__ == "__main__":
    start_worker()
