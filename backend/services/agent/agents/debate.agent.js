import { getModel } from "../utils/model.js";

const text = (result) => typeof result.content === "string" ? result.content.trim() : JSON.stringify(result.content);

export const plannerAgent = async (state) => {
  const result = await getModel("chat").invoke(`You are the planning agent. Break this request into a concise implementation plan with risks and success criteria.\n\nRequest:\n${state.prompt}`);
  return { ...state, plan: text(result), debateRound: 0 };
};

export const debateExecutorAgent = async (state) => {
  const result = await getModel("coding").invoke(`You are the execution agent in a collaborative workflow. Produce the best complete answer or implementation for the request. Use the plan and reviewer feedback, if present.\n\nPlan:\n${state.plan}\n\nReviewer feedback:\n${state.review || "None; this is the first draft."}\n\nRequest:\n${state.prompt}`);
  return { ...state, response: text(result), debateRound: (state.debateRound || 0) + 1 };
};

export const reviewerAgent = async (state) => {
  const result = await getModel("chat").invoke(`You are a strict reviewer. Review the draft against the request and plan. Start your response with exactly APPROVED if it is complete; otherwise start with REVISE and list concrete fixes.\n\nRequest:\n${state.prompt}\n\nPlan:\n${state.plan}\n\nDraft:\n${state.response}`);
  return { ...state, review: text(result) };
};
