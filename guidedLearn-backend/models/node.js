import mongoose from "mongoose";

const nodeSchema = new mongoose.Schema(
    {
        id: {type: String, required: true},
        roadmapId: {type: String},
        parentId: {type: String},
        title: {type: String, required: true},
        description: {type: String},
        order: {type: Number}
    }
)
const Node = mongoose.model('Node', nodeSchema);
export default Node;