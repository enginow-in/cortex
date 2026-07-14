import axios from "axios";

export const getTokens = async (userId) => {
    try {
        const response = await axios.get(
            `${process.env.AUTH_SERVICE}/internal/tokens/${userId}`
        );
        return response.data.tokens || {};
    } catch (error) {
        console.error("Failed to fetch tokens:", error.message);
        return {};
    }
};
