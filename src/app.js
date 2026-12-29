
import express from "express";
import cors from "cors";

import { toNodeHandler } from "better-auth/node";
import { auth } from "./config/auth.js";

import apiRouter from "./routes/index.js";

import { notFound } from "./middleware/not-found.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

import { 
  apiLimiter, authLimiter
} from "./middleware/rate-limit.js";

import { 
  securityHeaders,
  compressionMiddleware
 } from "./middleware/security.js";

import { requestLogger } from "./middleware/request-logger.js";

const app = express();

// Hide Express information
app.disable("x-powered-by");

// Security headers
app.use(securityHeaders);

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Response compression
app.use(compressionMiddleware);

// Limit incoming JSON payloads
app.use(express.json({ limit: "1mb"}));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// // Rate limiting
// app.use("/api", apiLimiter);

// // Stricter limit for authentication endpoints
// app.use("/api/auth", authLimiter);

app.use(requestLogger);

// Better Auth middleware
app.all("/api/auth/*splat", toNodeHandler(auth));

// Request body parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Department Selection API is running.",
  });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// API routes
app.use("/api", apiRouter);

app.get("/favicon.ico", (req, res) => res.status(204).end());

// Handle unknown routes
app.use(notFound);

// Global error handler (must be last)
app.use(errorHandler);

export default app;
