// Guards internal, service-to-service only routes (e.g. plan updates and
// credit deductions). These endpoints must never be reachable by end users, so
// they require a shared secret that only trusted backend services know.
//
// Fails closed: if INTERNAL_API_KEY is not configured, or the request does not
// present a matching x-internal-key header, the request is rejected.
export const internalAuth = (req, res, next) => {

  const provided = req.headers["x-internal-key"];

  const expected = process.env.INTERNAL_API_KEY;

  if (!expected || !provided || provided !== expected) {

    return res.status(403).json({

      success: false,

      message: "Forbidden"

    });

  }

  next();

};
