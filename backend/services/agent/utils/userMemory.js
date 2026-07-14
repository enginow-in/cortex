import { QdrantVectorStore } from "@langchain/qdrant";
import { Document } from "@langchain/core/documents";
import { embeddings } from "./embedding.js";
import { getModel } from "./model.js";

export const extractAndStoreMemory = async (userId, prompt, response) => {
    try {
        if (!userId) return;

        const llm = getModel("chat");
        
        const extractionPrompt = `
Extract any persistent user preferences, facts, or instructions from the following conversation snippet.
Only extract facts that would be useful for a system persona (e.g. "User prefers TypeScript", "User wants concise answers", "User lives in New York").
If there are no such facts, return EXACTLY "NO_FACTS".
Otherwise, return the facts as a bulleted list.

User: ${prompt}
Assistant: ${response}
`;
        
        const extracted = await llm.invoke(extractionPrompt);
        const content = extracted.content?.trim();
        
        if (content && content !== "NO_FACTS") {
            const collectionName = `user-memory-${userId}`;
            
            const doc = new Document({
                pageContent: content,
                metadata: { timestamp: Date.now() }
            });
            
            await QdrantVectorStore.fromDocuments(
                [doc],
                embeddings,
                {
                    url: process.env.QDRANT_URL,
                    apiKey: process.env.QDRANT_API_KEY,
                    collectionName
                }
            );
        }
    } catch (err) {
        console.error("Memory Extraction Error:", err.message);
    }
};

export const retrieveMemory = async (userId, prompt) => {
    try {
        if (!userId) return "";
        
        const collectionName = `user-memory-${userId}`;
        
        const vectorStore = await QdrantVectorStore.fromExistingCollection(
            embeddings,
            {
                url: process.env.QDRANT_URL,
                apiKey: process.env.QDRANT_API_KEY,
                collectionName
            }
        );
        
        const relevantDocs = await vectorStore.similaritySearch(prompt, 3);
        if (relevantDocs && relevantDocs.length > 0) {
            return relevantDocs.map(doc => doc.pageContent).join("\n");
        }
        
        return "";
    } catch (err) {
        return "";
    }
};
