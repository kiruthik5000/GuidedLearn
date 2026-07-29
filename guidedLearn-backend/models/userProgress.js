import mongoose, {mongo} from "mongoose";

const userProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    nodeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Node',
        required: true
    },
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    status: {
        type: String,
        enum: ['NOT_STARTED', 'IN_PROGRESS', 'DONE'],
        default: 'NOT_STARTED'
    },
    bestScore: { type: Number, default: 0 },
    attempts: [{ score: Number, submittedAt: { type: Date, default: Date.now } }],
    completedAt: { type: Date }
}, { timestamps: true });

userProgressSchema.index({ userId: 1, resourceId: 1 }, { unique: true });

const userProgress = mongoose.model('UserProgress', userProgressSchema);

export default userProgress;