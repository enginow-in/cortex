// Graceful shutdown + process-level safety nets, shared by the gateway and every
// service. Previously every entrypoint just called app.listen(...) with no signal
// handling: on deploy/restart the process was killed abruptly, dropping in-flight
// requests and abandoning Mongo/Redis connections, and a stray rejection could
// terminate a process with no logging or cleanup.
//
// Usage:
//   const server = app.listen(port, ...);
//   setupGracefulShutdown(server, {
//     closers: [
//       () => mongoose.connection.close(),
//       () => redis.quit(),
//     ],
//   });

export const setupGracefulShutdown = (
  server,
  { closers = [], timeoutMs = 10000 } = {}
) => {

  let shuttingDown = false;

  const shutdown = async (signal) => {

    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`\n${signal} received — shutting down gracefully...`);

    // Backstop: if draining/closing hangs, force-exit rather than lingering.
    const forceTimer = setTimeout(() => {
      console.error("Shutdown timed out — forcing exit");
      process.exit(1);
    }, timeoutMs);
    forceTimer.unref();

    try {

      // 1. Stop accepting new connections and wait for in-flight requests.
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });

      // 2. Close backing connections (Mongo, Redis, ...). Each is best-effort so
      //    one failure doesn't prevent the others from closing.
      for (const closer of closers) {
        try {
          await closer();
        } catch (err) {
          console.error("Error closing a resource:", err.message);
        }
      }

      clearTimeout(forceTimer);
      console.log("✅ Clean shutdown complete");
      process.exit(0);

    } catch (err) {
      console.error("Error during shutdown:", err.message);
      process.exit(1);
    }

  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Last-gasp safety nets: log the fault and shut down cleanly instead of dying
  // silently or lingering in an undefined state.
  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
    shutdown("unhandledRejection");
  });

  process.on("uncaughtException", (err) => {
    console.error("Uncaught exception:", err);
    shutdown("uncaughtException");
  });

};
