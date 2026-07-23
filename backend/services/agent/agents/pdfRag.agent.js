import fs from "fs";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../utils/model.js";
import { createVectorStore } from "../utils/vectorStore.js";
import { getKnowledgeVectorStore } from "../utils/knowledgeBase.js";

export const pdfRagAgent = async (state) => {
  let temporaryCollection;
  try {
    let vectorStore;
    if (state.file) {
      const buffer = fs.readFileSync(state.file.path);
      const pdf = new PDFParse({ data: buffer });
      const result = await pdf.getText();
      const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 200 });
      const docs = await splitter.createDocuments([result.text], [{ source: state.file.originalname }]);
      temporaryCollection = `pdf-${Date.now()}`;
      vectorStore = await createVectorStore(temporaryCollection, docs);
    } else {
      vectorStore = await getKnowledgeVectorStore(state.userId);
    }

    const relevantDocs = await vectorStore.similaritySearch(state.prompt, 5);
    const context = relevantDocs.map((doc) => doc.pageContent).join("\n\n");
    const sources = [...new Set(relevantDocs.map((doc) => doc.metadata?.source).filter(Boolean))];
    const response = await getModel("pdf-rag").invoke([
      new SystemMessage("Answer only from the supplied document context. If it is insufficient, say so. Use Markdown and do not invent facts."),
      new HumanMessage(`Context:\n${context}\n\nQuestion:\n${state.prompt}`)
    ]);
    const citationText = sources.length ? `\n\n**Sources:** ${sources.map((source) => `\`${source}\``).join(", ")}` : "";
    return { ...state, response: `${response.content}${citationText}`, artifacts: sources.map((source) => ({ source })) };
  } finally {
    if (state.file?.path && fs.existsSync(state.file.path)) fs.unlinkSync(state.file.path);
    if (temporaryCollection) {
      const { QdrantVectorStore } = await import("@langchain/qdrant");
      await QdrantVectorStore.deleteCollection(temporaryCollection).catch(() => {});
    }
  }
};
