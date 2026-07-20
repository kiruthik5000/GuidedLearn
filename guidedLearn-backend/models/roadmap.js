import mongoose from "mongoose";

const roadmapSchema = new mongoose.Schema(
    {
        id: {type: String, required: true},
        title: {type: String, required: true, trim: true},
        slug: {type: String},
        description: {type: String},
        category: {type: String, default: 'OTHER'},
        createdAt: {type: Date, default: Date.now()}
    }
);

const Roadmap = mongoose.model("Roadmap", roadmapSchema);
export default Roadmap;

