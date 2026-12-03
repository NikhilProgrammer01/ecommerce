// Print the few config values GitHub Actions needs as step outputs.
import { readConfig } from './lib.mjs';

const c = readConfig();
const out = {
  node: c.node || '20',
  web: String(Boolean(c.web?.enabled)),
  android: String(Boolean(c.android?.enabled)),
  android_api: String(c.android?.apiLevel || 34),
  java: String(c.android?.java || '17'),
};
for (const [k, v] of Object.entries(out)) console.log(`${k}=${v}`);
