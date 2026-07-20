import Roadmap from "../models/roadmap.js";

// Get all roadmaps
const getRoadmaps = async (req, res) => {
    try {
        const roadmaps = await Roadmap.find().sort({ createdAt: -1 });
        return res.status(200).json(roadmaps);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch roadmaps", error: error.message });
    }
};

// Get roadmap by ID
const getRoadmapById = async (req, res) => {
    try {
        const { id } = req.params;
        const roadmap = await Roadmap.findOne({ id });
        if (!roadmap) {
            return res.status(404).json({ message: "Roadmap not found" });
        }
        return res.status(200).json(roadmap);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch roadmap", error: error.message });
    }
};

// Create a new roadmap
const createRoadmap = async (req, res) => {
    try {
        const { id, title, slug, description, category } = req.body;
        if (!id || !title) {
            return res.status(400).json({ message: "id and title are required fields." });
        }

        const newRoadmap = new Roadmap({ id, title, slug, description, category });
        await newRoadmap.save();
        return res.status(201).json(newRoadmap);
    } catch (error) {
        return res.status(500).json({ message: "Failed to create roadmap", error: error.message });
    }
};

export default {
    getRoadmaps,
    getRoadmapById,
    createRoadmap
};
