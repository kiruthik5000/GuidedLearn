import Database from "better-sqlite3";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SNAPSHOT_PATH = path.resolve(__dirname, "..", "snapshots");
const SANDBOX_DIR = path.resolve(__dirname, "..", "sandboxes");

async function setupsqliteDb(snapshot_name) {
    // Ensure sandbox directory exists
    await fs.mkdir(SANDBOX_DIR, { recursive: true });

    // Unique sandbox file
    const sandboxId = crypto.randomUUID();
    const sandboxDbPath = path.join(
        SANDBOX_DIR,
        `${sandboxId}.db`
    );
    const sandbox = path.join(SNAPSHOT_PATH, snapshot_name);

    // Copy snapshot
    await fs.copyFile(sandbox, sandboxDbPath);

    // Open copied database
    const database = new Database(sandboxDbPath);

    return {
        db: database,
        dbPath: sandboxDbPath
    };
}

function executeQuery(database, query) {
    try {
        const stmt = database.prepare(query);

        if (stmt.reader) {
            return stmt.all();
        }

        return stmt.run();
    } catch (err) {
        console.error(`Error executing query: ${err.stack}`);
        throw err;
    }
}

function closeDatabase(database) {
    database.close();
}

async function deleteSandbox(dbPath) {
    await fs.unlink(dbPath);
}

export default {
    setupsqliteDb,
    executeQuery,
    closeDatabase,
    deleteSandbox
};