import { checkAgentLimit } from "../config/agentRateLimit.js";
import { deductCredits } from "../utils/deductCredits.js";
import { getModel } from "../utils/model.js";
import { buildApiArtifact } from "../utils/apiBuilder.js";

export const apiDesignerAgent = async (state) => {
  await checkAgentLimit(state.userId, "api_designer");
  await deductCredits(state.userId, "api_designer");
  const result = await getModel("coding").invoke(`Design an HTTP API from this request. List endpoints as METHOD /path, then briefly describe schemas and status codes.\n\n${state.prompt}`);
  const generated = typeof result.content === "string" ? result.content : JSON.stringify(result.content);
  const artifact = buildApiArtifact(state.prompt, generated);
  return { ...state, response: "API design generated. Open the API Studio to inspect the contract, SDKs, and mock endpoints.", artifacts: [artifact] };
};
