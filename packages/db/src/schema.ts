import {
  pgTable,
  uuid,
  varchar,
  boolean,
  text,
  integer,
  jsonb,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ──────────────────────────────────────────────
// Workflows
// ──────────────────────────────────────────────
export const workflows = pgTable("workflows", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  isActive: boolean("is_active").notNull().default(false),
  ownerId: varchar("owner_id", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ──────────────────────────────────────────────
// Nodes
// ──────────────────────────────────────────────
export const nodes = pgTable(
  "nodes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workflowId: uuid("workflow_id")
      .notNull()
      .references(() => workflows.id, { onDelete: "cascade" }),
    refId: varchar("ref_id", { length: 100 }).notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    config: jsonb("config").notNull().default({}),
    positionX: integer("position_x").notNull().default(0),
    positionY: integer("position_y").notNull().default(0),
  },
  (table) => [
    uniqueIndex("nodes_workflow_ref_unique").on(table.workflowId, table.refId),
  ],
);

// ──────────────────────────────────────────────
// Edges
// ──────────────────────────────────────────────
export const edges = pgTable("edges", {
  id: uuid("id").primaryKey().defaultRandom(),
  workflowId: uuid("workflow_id")
    .notNull()
    .references(() => workflows.id, { onDelete: "cascade" }),
  sourceNode: uuid("source_node")
    .notNull()
    .references(() => nodes.id, { onDelete: "cascade" }),
  targetNode: uuid("target_node")
    .notNull()
    .references(() => nodes.id, { onDelete: "cascade" }),
  condition: text("condition"),
});

// ──────────────────────────────────────────────
// Credentials
// ──────────────────────────────────────────────
export const credentials = pgTable("credentials", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  provider: varchar("provider", { length: 100 }).notNull(),
  encryptedSecret: text("encrypted_secret").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ──────────────────────────────────────────────
// Executions
// ──────────────────────────────────────────────
export const executions = pgTable("executions", {
  id: uuid("id").primaryKey().defaultRandom(),
  workflowId: uuid("workflow_id")
    .notNull()
    .references(() => workflows.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  context: jsonb("context").default({}),
  error: text("error"),
  startedAt: timestamp("started_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ──────────────────────────────────────────────
// Node Runs
// ──────────────────────────────────────────────
export const nodeRuns = pgTable("node_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  executionId: uuid("execution_id")
    .notNull()
    .references(() => executions.id, { onDelete: "cascade" }),
  nodeId: uuid("node_id")
    .notNull()
    .references(() => nodes.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 20 }).notNull().default("running"),
  input: jsonb("input"),
  output: jsonb("output"),
  error: text("error"),
  startedAt: timestamp("started_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});
