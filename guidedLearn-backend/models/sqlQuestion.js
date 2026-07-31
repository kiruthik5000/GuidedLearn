import mongoose from "mongoose";

const sqlQuestionSchema = new mongoose.Schema({
    id: {type: String, required: true},
    nodeId: {type: String, required: true, index: true},
    questionText: {type: String, required: true},
    questionType: {type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'EASY'},
    correctQuery: {type: String, required: true},
    snapshots: {type: [], required: true},
    tableImages: {type: []},
    points: {type: Number, required: true, default: 1},
});

const sqlQuestion = mongoose.model("sqlQuestion", sqlQuestionSchema);
export default sqlQuestion;
