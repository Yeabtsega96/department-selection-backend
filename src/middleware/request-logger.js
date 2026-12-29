
import { randomUUID } from "node:crypto";

export function requestLogger(req, res, next) {
  const requestId = randomUUID();

  req.requestId = requestId;

  res.setHeader("X-Request-ID", requestId);

  const startTime = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs =
      Number(process.hrtime.bigint() - startTime) / 1e6;

    const log = {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    };

    if (res.statusCode >= 500) {
      console.error("HTTP Request Failed:", log);
    } else if (res.statusCode >= 400) {
      console.warn("HTTP Request Warning:", log);
    } else {
      console.info("HTTP Request:", log);
    }
  });

  next();
}
