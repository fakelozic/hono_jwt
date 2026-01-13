import { Hono } from "hono";
import { authRoutes } from "./routes/auth-routes";
import { logger } from "hono/logger";
import { csrf } from "hono/csrf";
import { jwt } from "hono/jwt";
import { envConfig } from "./utils/config";
import { AUTH_TOKEN } from "./utils/jwt";

const app = new Hono();

app.use(logger(), csrf());
app.use(
  "/api/auth/*",
  jwt({
    secret: envConfig.JWT_SECRET,
    cookie: AUTH_TOKEN,
    alg: "HS256",
  })
);

app.basePath("/api").route("/", authRoutes);

export default app;
