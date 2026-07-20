import UserProgress from "../models/userProgress.js";

// Mark progress for a specific node/resource
const markProgress = async (req, res) => {
    try {
        const { userId, nodeId, resourceId, status } = req.body;

        if (!userId || !nodeId || !resourceId || !status) {
            return res.status(400).json({
                message: "userId, nodeId, resourceId, and status are all required fields."
            });
        }

        if (!['NOT_STARTED', 'IN_PROGRESS', 'DONE'].includes(status)) {
            return res.status(400).json({
                message: "Invalid status. Allowed values are NOT_STARTED, IN_PROGRESS, DONE."
            });
        }

        // Upsert the user progress
        const progress = await UserProgress.findOneAndUpdate(
            { userId, resourceId },
            { nodeId, status },
            { new: true, upsert: true, runValidators: true }
        );

        return res.status(200).json({
            message: "Progress updated successfully",
            progress
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to update progress",
            error: error.message
        });
    }
};

// Get progress for a user
const getProgress = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json({ message: "userId is required." });
        }

        const progressList = await UserProgress.find({ userId });
        return res.status(200).json(progressList);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch progress",
            error: error.message
        });
    }
};

export default {
    markProgress,
    getProgress
};