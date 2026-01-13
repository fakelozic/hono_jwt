import app from "./app";
import { envConfig } from "./utils/config";

const server = Bun.serve({
  port: envConfig.PORT,
  fetch: app.fetch,
});

console.log(`server is running on ${server.url.origin}`);
