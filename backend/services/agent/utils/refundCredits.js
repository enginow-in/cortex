import axios from "axios";

// Best-effort refund of an agent's cost after a deduction when the agent run
// fails. Any error here is logged and swallowed so it never masks the original
// failure being reported to the user.
export const refundCredits = async (
    userId,
    agent
) => {

    try {

        await axios.patch(

            `${process.env.AUTH_SERVICE}/internal/refund-credits`,

            {

                userId,

                agent

            }

        );

    }

    catch (error) {

        console.log(

            "Failed to refund credits:",

            error.response?.data?.message || error.message

        );

    }

};
