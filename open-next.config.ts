import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pages are made for each visit. To keep them for a few minutes instead, add
// an R2 bucket: https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig();
