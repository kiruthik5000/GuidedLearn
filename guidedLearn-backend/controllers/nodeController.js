import Node from "../models/node.js";

// Get node by ID
const getNodeById = async (req, res) => {
    try {
        const { id } = req.params;
        const node = await Node.findById(id);
        if (!node) {
            return res.status(404).json({ message: "Node not found" });
        }
        return res.status(200).json(node);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch the node", error: error.message });
    }
};

// Get all nodes (optionally filter by roadmapId)
const getNodes = async (req, res) => {
    try {
        const { roadmapId } = req.query;
        const filter = roadmapId ? { roadmapId } : {};
        const nodes = await Node.find(filter).sort({ order: 1 });
        return res.status(200).json(nodes);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch nodes", error: error.message });
    }
};

// Create a new node
const createNode = async (req, res) => {
    try {
        const { id, roadmapId, parentId, title, description, order } = req.body;
        if (!id || !title) {
            return res.status(400).json({ message: "id and title are required fields." });
        }

        const newNode = new Node({ id, roadmapId, parentId, title, description, order });
        await newNode.save();
        return res.status(201).json(newNode);
    } catch (error) {
        return res.status(500).json({ message: "Failed to create node", error: error.message });
    }
};

export default {
    getNodeById,
    getNodes,
    createNode
};