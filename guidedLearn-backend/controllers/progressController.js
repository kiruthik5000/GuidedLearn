import UserProgress from "../models/userProgress.js";
import Node from "../models/node.js";

// Mark progress for a specific node
const markProgress = async (req, res) => {
    try {
        const { userId, nodeId, status } = req.body;

        if (!userId || !nodeId || !status) {
            return res.status(400).json({
                message: "userId, nodeId, and status are all required fields."
            });
        }

        if (!['NOT_STARTED', 'IN_PROGRESS', 'DONE'].includes(status)) {
            return res.status(400).json({
                message: "Invalid status. Allowed values are NOT_STARTED, IN_PROGRESS, DONE."
            });
        }

        // Find node to ensure valid ObjectId / custom ID mapping
        let targetNode = await Node.findById(nodeId).catch(() => null);
        if (!targetNode) {
            targetNode = await Node.findOne({ id: nodeId });
        }
        const nodeObjectId = targetNode ? targetNode._id : nodeId;

        // Upsert the user progress using nodeObjectId as resourceId
        const progress = await UserProgress.findOneAndUpdate(
            { userId, resourceId: nodeObjectId },
            { nodeId: nodeObjectId, status },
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
