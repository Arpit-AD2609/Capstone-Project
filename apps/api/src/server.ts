import { createApp } from "./app";
import { config } from "./shared/config";

const app = createApp();

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] listening on http://localhost:${config.port} (${config.env})`);
});
