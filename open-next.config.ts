import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import pageCache from "./cloudflare/pageCache";
import refreshQueue from "./cloudflare/refreshQueue";

export default {
  ...defineCloudflareConfig({
    incrementalCache: pageCache,
    queue: refreshQueue,
    // Sends a kept page without starting the whole of Next.js
    enableCacheInterception: true,
  }),
  // "pnpm run build" starts OpenNext on Cloudflare, so OpenNext itself must not
  // use it to build the pages
  buildCommand: "pnpm exec next build",
};
