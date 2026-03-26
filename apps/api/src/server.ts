import { createApp } from "./app";
import { resolveConfig } from "./context";

const config = resolveConfig();
const app = await createApp(config);

await app.listen({
  host: config.apiHost,
  port: config.apiPort,
});

process.stdout.write(`Siteplane API listening on http://${config.apiHost}:${config.apiPort}\n`);
