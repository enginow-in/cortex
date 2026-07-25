import { getModel } from "../utils/model.js";
import { buildDevOpsArtifact } from "../utils/devopsBuilder.js";

export const devopsAgent = async (state) => {
  const result = await getModel("coding").invoke(`You are Cortex Autonomous DevOps Bot. Simulate repository issue resolution and PR creation. Do not claim to access a repository or run commands. Return exactly these sections: SUMMARY, PR_BODY. Include a concise patch summary, test plan, and regression notes.\n\nRequest:\n${state.prompt}`);
  const generated = typeof result.content === "string" ? result.content : JSON.stringify(result.content);
  const artifact = buildDevOpsArtifact(state.prompt, generated);
  return { ...state, response: `DevOps simulation complete.\n\n${artifact.devops.summary}\n\nPreview: ${artifact.devops.previewUrl}`, artifacts: [artifact] };
};
