import sqliteService from "../config/sqlite.js";

const { setupsqliteDb, executeQuery, closeDatabase, deleteSandbox } = sqliteService;

const evaluateSqlQuery = async (req, res) => {
    let sandbox = null;
    try {
        const { snapshot_name, snapshotName, actualQuery, userQuery } = req.body;
        const targetSnapshot = snapshot_name || snapshotName;

        if (!targetSnapshot || !actualQuery || !userQuery) {
            return res.status(400).json({
                success: false,
                error: "Missing required fields: snapshot_name, actualQuery, userQuery"
            });
        }

        sandbox = await setupsqliteDb(targetSnapshot);

        const expectedrows = await executeQuery(sandbox.db, actualQuery);
        const userrows = await executeQuery(sandbox.db, userQuery);

        return res.status(200).json({
            success: true,
            data: {
                expectedResult: expectedrows,
                userResults: userrows
            }
        });
    } catch (error) {
        console.error("SQL Evaluation Error:", error.message);
        return res.status(500).json({
            success: false,
            error: error.message || "An error occurred during query evaluation."
        });
    } finally {
        if (sandbox) {
            closeDatabase(sandbox.db);
            await deleteSandbox(sandbox.dbPath);
        }
    }
};

export default { evaluateSqlQuery };
