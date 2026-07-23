import { Annotation } from "@langchain/langgraph";

export const AgentState =
Annotation.Root({

 prompt:
 Annotation({
   reducer: (x, y) => y ?? x,
   default: () => ""
 }),

 conversationId:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),

 userId:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),

 agent:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),

 response:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),

 images:
  Annotation({
    reducer: (x, y) => (y ? (x ? [...new Set([...x, ...y])] : y) : x),
    default: () => []
  }),
 model:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),
  file:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),

 artifacts:
 Annotation({
   reducer: (x, y) => (y ? (x ? [...x, ...y] : y) : x),
   default: () => []
 }),

 searchResults:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),

 codeContext:
 Annotation({
   reducer: (x, y) => y ?? x,
 }),

 pdfContext:
 Annotation({
   reducer: (x, y) => y ?? x,
 })

});