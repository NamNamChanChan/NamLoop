import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Minimal config: no R2 incremental cache, so no Cloudflare resources are
// required to deploy. Add `incrementalCache` (e.g. r2IncrementalCache) later
// if you want persistent ISR/data-cache across Worker isolates.
export default defineCloudflareConfig({});
