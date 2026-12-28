import builtPages from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";
import type { IncrementalCache } from "./types";

const YEAR = 60 * 60 * 24 * 365;

const getAddress = (key: string, type = "cache") =>
  `http://pages.local/${process.env.OPEN_NEXT_BUILD_ID}/${type}/${encodeURIComponent(key)}`;

/**
 * Keeps the public pages ready to send, also when the backend does not answer.
 * Pages from the build are part of the upload and never change. Newer versions
 * go in the free cache of each Cloudflare location, which is asked first.
 *
 * Next.js decides when a page is out of date, so nothing expires here. If it
 * did, visitors would get the older page from the build again.
 */
const pageCache: IncrementalCache = {
  name: "page-cache",
  async get(key, type) {
    try {
      const cache = await caches.open("pages");
      const newer = await cache.match(getAddress(key, type));
      if (newer) return await newer.json();
    } catch (error) {
      console.error("Could not read the page cache", error);
    }
    return builtPages.get(key, type);
  },
  async set(key, value, type) {
    try {
      const cache = await caches.open("pages");
      await cache.put(
        getAddress(key, type),
        new Response(JSON.stringify({ value, lastModified: Date.now() }), {
          headers: { "cache-control": `max-age=${YEAR}` },
        }),
      );
    } catch (error) {
      console.error("Could not save to the page cache", error);
    }
  },
  async delete(key) {
    const cache = await caches.open("pages");
    await cache.delete(getAddress(key));
  },
};

export default pageCache;
