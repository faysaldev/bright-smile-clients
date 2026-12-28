import type { defineCloudflareConfig } from "@opennextjs/cloudflare";

type Config = NonNullable<Parameters<typeof defineCloudflareConfig>[0]>;

export type IncrementalCache = Extract<Config["incrementalCache"], { get: unknown }>;
export type Queue = Extract<Config["queue"], { send: unknown }>;
