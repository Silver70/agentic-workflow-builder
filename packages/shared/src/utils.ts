import type { ExecutionContext } from "./types.js";

const VARIABLE_REGEX = /\{\{([^}]+)\}\}/g;

/**
 * Resolves `{{node_id.property.nested}}` placeholders in a string
 * by traversing the execution context.
 */
export function resolveVariables(
  template: string,
  context: ExecutionContext,
): string {
  return template.replace(VARIABLE_REGEX, (match, path: string) => {
    const segments = path.trim().split(".");
    let value: unknown = context;

    for (const segment of segments) {
      if (value === null || value === undefined || typeof value !== "object") {
        return match; // keep original placeholder if path is invalid
      }
      value = (value as Record<string, unknown>)[segment];
    }

    if (value === undefined || value === null) {
      return match;
    }

    return typeof value === "object" ? JSON.stringify(value) : String(value);
  });
}

/**
 * Resolves variables in all string values within an object, recursively.
 */
export function resolveObjectVariables<T extends Record<string, unknown>>(
  obj: T,
  context: ExecutionContext,
): T {
  const resolved: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "string") {
      resolved[key] = resolveVariables(value, context);
    } else if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    ) {
      resolved[key] = resolveObjectVariables(
        value as Record<string, unknown>,
        context,
      );
    } else {
      resolved[key] = value;
    }
  }

  return resolved as T;
}
