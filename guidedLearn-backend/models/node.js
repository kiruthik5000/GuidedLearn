import mongoose from "mongoose";

const nodeSchema = new mongoose.Schema(
    {
        id: {type: String, required: true},
        roadmapId: {type: String},
        parentId: {type: String},
        prerequisites: { type: [String], default: [] },
        title: {type: String, required: true},
        description: {type: String},
        content: { type: String, default: '' },
        order: {type: Number},
        isOptional: {type: Boolean, default: false},
        passingScore: { type: Number, default: 70 },
        contentType: { type: String, enum: ['QUIZ', 'CONTENT_ONLY', 'SQL_TEST'], default: 'QUIZ' }
    }
);
const Node = mongoose.model('Node', nodeSchema);
export default Node;