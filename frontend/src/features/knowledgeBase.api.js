import api from "../utils/axios";

export const getKnowledgeDocuments = async () => (await api.get("/api/agent/kb")).data;
export const uploadKnowledgeDocuments = async (files) => {
  const body = new FormData();
  files.forEach((file) => body.append("files", file));
  return (await api.post("/api/agent/kb/upload", body)).data;
};
export const deleteKnowledgeDocument = async (id) => api.delete(`/api/agent/kb/${id}`);
