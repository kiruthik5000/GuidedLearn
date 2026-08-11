import time
import requests

API_URL = "http://localhost:3000"

def submit_evaluation(snapshot_name: str, actual_query: str, user_query: str):
    url = f"{API_URL}/evaluate"
    payload = {
        "snapshot_name": snapshot_name,
        "actualQuery": actual_query,
        "userQuery": user_query
    }
    print(f"📡 Sending evaluation request to {url}...")
    response = requests.post(url, json=payload)
    if response.status_code == 200:
        data = response.json()
        print(f"📥 Received Job Response: {data}")
        return data.get("job_id")
    else:
        print(f"❌ Error submitting evaluation: {response.text}")
        return None

def check_job_status(job_id: str):
    url = f"{API_URL}/status/{job_id}"
    response = requests.get(url)
    if response.status_code == 200:
        return response.json().get("data")
    else:
        print(f"❌ Error checking status: {response.text}")
        return None

def main():
    snapshot_name = "test_v1.db"
    actual_query = "SELECT * FROM departments;"
    user_query = "SELECT name, location FROM departments;"

    job_id = submit_evaluation(snapshot_name, actual_query, user_query)
    if not job_id:
        return

    print(f"⏳ Polling status for Job ID: {job_id}...")
    while True:
        job_info = check_job_status(job_id)
        if not job_info:
            break
        
        status = job_info.get("status")
        print(f"   Current Job Status: {status}")

        if status in ["completed", "failed"]:
            print("\n🎉 Final Job Result:")
            print(job_info)
            break

        time.sleep(1)

if __name__ == "__main__":
    main()
