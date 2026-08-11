import sqlite3
import shutil
import uuid
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SNAPSHOT_DIR = os.path.join(BASE_DIR, "snapshots")
SANDBOX_DIR = os.path.join(BASE_DIR, "sandboxes")

def setup_sqlite_db(snapshot_name: str):
    """Copies the requested snapshot database to a unique sandbox location."""
    os.makedirs(SANDBOX_DIR, exist_ok=True)
    
    sandbox_id = str(uuid.uuid4())
    sandbox_db_path = os.path.join(SANDBOX_DIR, f"{sandbox_id}.db")
    snapshot_path = os.path.join(SNAPSHOT_DIR, snapshot_name)
    
    if not os.path.exists(snapshot_path):
        raise FileNotFoundError(f"Snapshot '{snapshot_name}' not found.")
        
    shutil.copyfile(snapshot_path, sandbox_db_path)
    
    conn = sqlite3.connect(sandbox_db_path)
    conn.row_factory = sqlite3.Row
    return conn, sandbox_db_path

def execute_query(conn: sqlite3.Connection, query: str):
    """Executes a SQL query against the SQLite database connection."""
    try:
        cursor = conn.cursor()
        cursor.execute(query)
        
        if cursor.description:
            columns = [col[0] for col in cursor.description]
            rows = [dict(zip(columns, row)) for row in cursor.fetchall()]
            return rows
        else:
            conn.commit()
            return {"changes": conn.total_changes, "lastrowid": cursor.lastrowid}
    except Exception as err:
        print(f"Error executing query: {err}")
        raise err

def close_database(conn: sqlite3.Connection):
    """Closes the SQLite database connection."""
    if conn:
        conn.close()

def delete_sandbox(db_path: str):
    """Removes the temporary sandbox database file."""
    if os.path.exists(db_path):
        try:
            os.remove(db_path)
        except Exception as e:
            print(f"Error deleting sandbox file {db_path}: {e}")
