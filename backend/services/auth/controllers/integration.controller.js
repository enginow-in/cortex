import User from "../models/user.model.js";

export const saveTokens = async (req, res) => {
    try {
        const { userId, provider, token } = req.body;
        if (!userId || !provider || !token) {
            return res.status(400).json({ message: "userId, provider, and token are required." });
        }
        
        const validProviders = ["github", "notion", "jira"];
        if (!validProviders.includes(provider)) {
            return res.status(400).json({ message: "Invalid provider." });
        }

        const user = await User.findOne({ firebaseUid: userId });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        if (!user.tokens) {
            user.tokens = {};
        }

        user.tokens[provider] = token;
        await user.save();

        res.status(200).json({ message: "Token saved successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getTokens = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json({ message: "userId is required." });
        }

        const user = await User.findOne({ firebaseUid: userId });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        res.status(200).json({ tokens: user.tokens || {} });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
