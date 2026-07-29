import mongoose from "mongoose";
import Roadmap from "../models/roadmap.js";
import Node from "../models/node.js";

const MONGODB_URI = "mongodb://localhost:27017/guidedlearn";

const run = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB");

        console.log("Querying roadmap with id: 'frontend-master'...");
        const roadmap = await Roadmap.findOne({ id: "frontend-master" });
        console.log("Roadmap result:", roadmap);

        process.exit(0);
    } catch (error) {
        console.error("Diagnostic error caught:", error);
        process.exit(1);
    }
};

run();
