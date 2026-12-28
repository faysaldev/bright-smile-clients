import { getCloudflareContext } from "@opennextjs/cloudflare";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import type { Queue } from "./types";

/** Makes a page again after it was sent, so the visitor does not wait for it. */
const refreshQueue: Queue = {
  name: "refresh-queue",
  async send(message) {
    getCloudflareContext().ctx.waitUntil(memoryQueue.send(message));
  },
};

export default refreshQueue;
