import express, { type Express, type ErrorRequestHandler } from "express";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { sessionMiddleware } from "./middlewares/session";
import { authApiRouter, googleAuthRouter } from "./routes/auth";
import { mountTestAuthRouter } from "./lib/test-auth-gate.mjs";
import { consentGate } from "./middlewares/consent-gate";

const app: Express = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sessionMiddleware);
app.use("/auth", googleAuthRouter);
app.use("/api", consentGate);
app.use("/api/auth", authApiRouter);
await mountTestAuthRouter(app, {
  NODE_ENV: process.env.NODE_ENV,
  TEST_AUTH_SECRET: process.env.TEST_AUTH_SECRET,
}, async () => (await import("./routes/test-auth")).default);
app.use("/api", router);

const errorHandler: ErrorRequestHandler = (_err, req, res, _next) => {
  req.log.error("Request failed");
  res.status(500).json({ error: "Something went wrong. Please try again." });
};
app.use(errorHandler);

export default app;
