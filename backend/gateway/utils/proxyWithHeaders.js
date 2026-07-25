import proxy from "express-http-proxy";

const secureProxyOptions = {
  // Gracefully handle downstream service connection dropouts
  proxyErrorHandler: (err, res, next) => {
    console.error("⚠️ Gateway proxy error:", err.message);
    res.status(502).json({
      success: false,
      message: "Bad Gateway: Downstream service is currently unreachable."
    });
  },

  // Strip downstream stack traces and trace metadata in production mode
  userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
    try {
      const data = JSON.parse(proxyResData.toString('utf8'));
      if (data && (data.stack || data.error?.stack || data.trace)) {
        if (process.env.NODE_ENV === "production") {
          delete data.stack;
          delete data.trace;
          if (data.error) {
            delete data.error.stack;
            delete data.error.trace;
          }
          data.message = "An internal error occurred.";
        }
        return JSON.stringify(data);
      }
    } catch (e) {
      // Return raw buffer if not valid JSON
    }
    return proxyResData;
  }
};

export const proxyWithUser = (serviceUrl) => {
  return proxy(serviceUrl, {
    ...secureProxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      if (srcReq.user) {
        proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
        proxyReqOpts.headers["x-user-email"] = srcReq.user.email;
        proxyReqOpts.headers["x-user-avatar"] = srcReq.user.avatar;
      }
      return proxyReqOpts;
    }
  });
};

export const secureProxy = (serviceUrl) => {
  return proxy(serviceUrl, secureProxyOptions);
};