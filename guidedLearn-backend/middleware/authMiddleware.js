import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "guidedlearn_secret_key_2026";

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
        return res.status(401).json({ message: "Access denied. Authentication token required." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ message: "Invalid or expired authentication token." });
    }
};

export const generateToken = (userPayload) => {
    return jwt.sign(userPayload, JWT_SECRET, { expiresIn: "7d" });
};

export default {
    authenticateToken,
    generateToken
};
