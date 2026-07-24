export const requireInternalService = (req, res, next) => {
  const expected = process.env.INTERNAL_SERVICE_KEY;
  const provided = req.headers["x-internal-service-key"];
  if (!expected || !provided || provided !== expected) {
    return res.status(403).json({ success: false, message: "Internal service access denied" });
  }
  next();
};
