const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const executeMockApi = async (req, res, next) => {
  try {
    const started = Date.now();
    const { method = "GET", path = "/", body = null } = req.body || {};
    const normalized = String(path).replace(/\/+/g, "/");
    const isMissing = /(?:^|\/)404(?:\/|$)/.test(normalized) || /not-found/i.test(normalized);
    const latency = Math.floor(Math.random() * 180) + 40;
    await sleep(latency);
    const status = isMissing ? 404 : method.toUpperCase() === "POST" ? 201 : 200;
    res.json({ status, statusText: status === 404 ? "Not Found" : status === 201 ? "Created" : "OK", method: method.toUpperCase(), path: normalized, latency: Date.now() - started, data: status === 404 ? { error: "Resource not found" } : { ok: true, echo: body, message: "Simulated response" } });
  } catch (error) { next(error); }
};
