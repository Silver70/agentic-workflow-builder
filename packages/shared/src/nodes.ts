import { z } from "zod/v4";

export const ManualTriggerConfigSchema = z.object({
  data: z.record(z.any(), z.any()).optional(),
});

export const HttpRequestConfigSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  url: z.string(),
  headers: z.record(z.string(), z.string()).optional(),
  body: z.unknown().optional(),
});

export const LogConfigSchema = z.object({
  message: z.string(),
});

export const NodeConfigSchemas = {
  manual_trigger: ManualTriggerConfigSchema,
  http_request: HttpRequestConfigSchema,
  log: LogConfigSchema,
} as const;

export type ManualTriggerConfig = z.infer<typeof ManualTriggerConfigSchema>;
export type HttpRequestConfig = z.infer<typeof HttpRequestConfigSchema>;
export type LogConfig = z.infer<typeof LogConfigSchema>;
export type NodeType = keyof typeof NodeConfigSchemas;
