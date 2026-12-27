import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pages are made for each visit. To keep them for a few minutes instead, add
// an R2 bucket: https://opennext.js.org/cloudflare/caching
export default {
  ...defineCloudflareConfig(),
  // "pnpm run build" starts OpenNext on Cloudflare, so OpenNext itself must not
  // use it to build the pages
  buildCommand: "pnpm exec next build",
};
