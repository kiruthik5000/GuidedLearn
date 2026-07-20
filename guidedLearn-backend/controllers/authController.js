import User from "../models/user.js";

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

        // Create new user (Storing password in plain text as requested: no security/JWT/hashing)
        const user = new User({
            username,
            email,
            password
        });

        await user.save();

        // Return user details without password
        const userResponse = {
            _id: user._id,
            username: user.username,
            email: user.email,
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

        // Direct plain-text password match
        if (user.password !== password) {
            return res.status(401).json({ message: "Invalid username/email or password." });
        }

        const userResponse = {
            _id: user._id,
            username: user.username,
            email: user.email
        };

        return res.status(200).json({
            message: "Login successful",
            user: userResponse
        });
    } catch (error) {
        return res.status(500).json({ message: "Login failed", error: error.message });
    }
};

export default {
    register,
    login
};
