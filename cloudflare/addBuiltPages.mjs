import { cpSync } from "node:fs";

// OpenNext only does this for its own page cache. Files in this folder can be
// read by the Worker, but not by visitors.
cpSync(".open-next/cache", ".open-next/assets/cdn-cgi/_next_cache", { recursive: true });
