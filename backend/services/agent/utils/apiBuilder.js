const METHODS = ["GET", "POST", "PUT", "DELETE"];

export const buildApiArtifact = (prompt, generated = "") => {
  const paths = [...generated.matchAll(/\b(GET|POST|PUT|DELETE)\s+(\/[\w\-/:{}]+)\b/gi)].map(([, method, path]) => ({ method: method.toUpperCase(), path }));
  const endpoints = paths.length ? paths : METHODS.slice(0, 3).map((method) => ({ method, path: `/api/resource${method === "GET" ? "/:id" : ""}` }));
  const openapi = { openapi: "3.0.0", info: { title: "Cortex API", version: "1.0.0", description: prompt }, paths: {} };
  endpoints.forEach(({ method, path }) => { openapi.paths[path] ||= {}; openapi.paths[path][method.toLowerCase()] = { summary: `${method} ${path}`, responses: { "200": { description: "Successful response" }, "404": { description: "Resource not found" } } }; });
  const postman = { info: { name: "Cortex API", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" }, item: endpoints.map(({ method, path }) => ({ name: `${method} ${path}`, request: { method, header: [], url: { raw: `http://localhost:5000${path}`, host: ["http://localhost:5000"], path: path.split("/").filter(Boolean) } } })) };
  const sdk = endpoints.map(({ method, path }) => `// ${method} ${path}\ncurl -X ${method} http://localhost:5000${path}\n\nconst response = await fetch("http://localhost:5000${path}", { method: "${method}" });\n\nrequests.${method.toLowerCase()}("http://localhost:5000${path}")\n\nhttp.NewRequest("${method}", "http://localhost:5000${path}", nil)\n\nreqwest::Client::new().${method.toLowerCase()}("http://localhost:5000${path}")`).join("\n\n");
  const openapiYaml = [`openapi: 3.0.0`, `info:`, `  title: Cortex API`, `  version: 1.0.0`, `paths:`, ...endpoints.flatMap(({ method, path }) => [`  ${path}:`, `    ${method.toLowerCase()}:`, `      responses:`, `        '200':`, `          description: Successful response`, `        '404':`, `          description: Resource not found`])].join("\n");
  return { type: "api_studio", title: "API Designer & Mock Studio", api: { prompt, endpoints, openapiYaml, openapiJson: openapi, postman: JSON.stringify(postman, null, 2), sdk, mockBaseUrl: "/api/agent/mock-api/execute" }, files: [] };
};
