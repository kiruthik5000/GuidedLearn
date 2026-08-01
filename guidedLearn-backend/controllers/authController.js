import User from "../models/user.js";
import Node from "../models/node.js";
import UserProgress from "../models/userProgress.js";
import { generateToken } from "../middleware/authMiddleware.js";

// Register user
const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Username, email, and password are required." });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            return res.status(400).json({ message: "Username or Email is already registered." });
        }

        // Create new user (password is automatically hashed via pre-save hook)
        const user = new User({
            username,
            email,
            password,
            enrolledRoadmaps: []
        });

        await user.save();

        const token = generateToken({ _id: user._id, username: user.username, email: user.email });

        const userResponse = {
            _id: user._id,
            username: user.username,
            email: user.email,
            enrolledRoadmaps: user.enrolledRoadmaps || [],
            token,
            createdAt: user.createdAt
        };

        return res.status(201).json({
            message: "User registered successfully",
            user: userResponse
        });
    } catch (error) {
        return res.status(500).json({ message: "Registration failed", error: error.message });
    }
};

// Login user
const login = async (req, res) => {
    try {
        const { usernameOrEmail, password } = req.body;

        if (!usernameOrEmail || !password) {
            return res.status(400).json({ message: "Username or Email, and password are required." });
        }

        // Find user by either username or email
        const user = await User.findOne({
            $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }]
        });

        if (!user) {
            return res.status(401).json({ message: "Invalid username/email or password." });
        }

        // Compare hashed password via schema instance method
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid username/email or password." });
        }

        const token = generateToken({ _id: user._id, username: user.username, email: user.email });

        const userResponse = {
            _id: user._id,
            username: user.username,
            email: user.email,
            enrolledRoadmaps: user.enrolledRoadmaps || [],
            token
        };

        return res.status(200).json({
            message: "Login successful",
            user: userResponse
        });
    } catch (error) {
        return res.status(500).json({ message: "Login failed", error: error.message });
    }
};

// Enroll in a roadmap
const enroll = async (req, res) => {
    try {
        const { userId, roadmapId } = req.body;
        if (!userId || !roadmapId) {
            return res.status(400).json({ message: "userId and roadmapId are required." });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Add if not already enrolled
        if (!user.enrolledRoadmaps.includes(roadmapId)) {
            user.enrolledRoadmaps.push(roadmapId);
            await user.save();
        }

        return res.status(200).json({
            message: "Enrolled in roadmap successfully",
            enrolledRoadmaps: user.enrolledRoadmaps,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                enrolledRoadmaps: user.enrolledRoadmaps
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Enrollment failed", error: error.message });
    }
};

// Unenroll from a roadmap (remove connection without deleting global roadmap, and reset progress)
const unenroll = async (req, res) => {
    try {
        const { userId, roadmapId } = req.body;
        if (!userId || !roadmapId) {
            return res.status(400).json({ message: "userId and roadmapId are required." });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Remove from enrolled array
        user.enrolledRoadmaps = user.enrolledRoadmaps.filter(id => id !== roadmapId);
        await user.save();

        // Reset progress: Find all node ObjectIds belonging to this roadmapId
        const roadmapNodes = await Node.find({ roadmapId });
        const nodeIds = roadmapNodes.map(n => n._id);

        // Delete matching progress records for this user and nodes
        await UserProgress.deleteMany({
            userId: user._id,
            $or: [{ nodeId: { $in: nodeIds } }, { resourceId: { $in: nodeIds } }]
        });

        return res.status(200).json({
            message: "Unenrolled from roadmap and progress reset successfully",
            enrolledRoadmaps: user.enrolledRoadmaps,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                enrolledRoadmaps: user.enrolledRoadmaps
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Unenrollment failed", error: error.message });
    }
};

export default {
    register,
    login,
    enroll,
    unenroll
};

