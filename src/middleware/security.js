import helmet from "helmet";
import compression from "compression";

export const securityHeaders = helmet();

export const compressionMiddleware = compression({
    threshold: 1024,
})