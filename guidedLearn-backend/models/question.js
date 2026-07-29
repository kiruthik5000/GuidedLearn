import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
    id: { type: String, required: true },
    nodeId: { type: String, required: true, index: true },
    questionText: { type: String, required: true },
    type: { type: String, enum: ['MCQ', 'MULTIPLE_SELECT', 'TRUE_FALSE'], default: 'MCQ' },
    options: { type: [String], default: [] },
    correctAnswer: { type: mongoose.Schema.Types.Mixed, required: true },
    points: { type: Number, default: 1 }
});

const Question = mongoose.model('Question', questionSchema);
export default Question;
