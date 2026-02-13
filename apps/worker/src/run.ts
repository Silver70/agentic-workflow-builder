import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { WorkflowDefinition } from "@repo/shared/types";
import { executeWorkflow } from "./engine/orchestrator.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const workflowPath =
  process.argv[2] || resolve(__dirname, "workflows/sample.json");

console.log(`Loading workflow from: ${workflowPath}`);

const raw = readFileSync(workflowPath, "utf-8");
const workflow: WorkflowDefinition = JSON.parse(raw);

const result = await executeWorkflow(workflow);

console.log("\n--- Final Result ---");
console.log("Status:", result.status);
console.log("Context:", JSON.stringify(result.context, null, 2));

if (result.error) {
  console.error("Error:", result.error);
  process.exit(1);
}
