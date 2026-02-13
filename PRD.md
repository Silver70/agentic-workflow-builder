# PRD: Project "AgenticFlow"

## 1. Product Overview

**AgenticFlow** is a low-code platform that allows users to build automated workflows that combine:

- Deterministic logic (if/then, HTTP requests)
- Agentic reasoning (LLMs making decisions and using tools)

### Core Objectives

- **Visual Programming**: Define logic via a Directed Graph
- **Contextual Awareness**: Seamlessly pass data between steps
- **Agentic Autonomy**: Support nodes that can "loop" and decide which sub-nodes to call
- **Scalability**: Use a worker-based architecture to handle long-running LLM tasks

## 2. Feature Set

### Phase 1: The Core (Deterministic)

- Webhook Trigger — Inbound HTTP listener to start workflows
- HTTP Request Node — Outbound API calls (GET/POST/etc.)
- Code Node — Secure JS/Python sandbox for data transformation
- Variable Mapping — Syntax (e.g. `{{node_id.property}}`) to reference previous data

### Phase 2: The Brain (Agentic)

- LLM Node — Integration with OpenAI / Anthropic / Ollama
- Tool-Calling — Ability for an LLM node to "invoke" other connected nodes
- Memory — Short-term state persistence across agent loops

## 3. Database Schema (PostgreSQL)

| Table       | Purpose           | Key Columns                                                     |
| ----------- | ----------------- | --------------------------------------------------------------- |
| Workflows   | The "Folder"      | id, name, is_active, owner_id                                   |
| Nodes       | The "Steps"       | id, workflow_id, type, config (JSONB), position_x/y             |
| Edges       | The "Connections" | id, workflow_id, source_node, target_node, condition            |
| Credentials | Encrypted Keys    | id, name, provider, encrypted_secret                            |
| Executions  | Run History       | id, workflow_id, status (pending/success/fail), context (JSONB) |
| Node_Runs   | Per-node Audit    | id, execution_id, node_id, input, output, error                 |

## 4. User Flow

1. **Design**  
   User drags a "Webhook" node and connects it to an "LLM" node.

2. **Configuration**  
   User clicks the LLM node and types:  
   `"Analyze the data from {{webhook.body}}"`

3. **Deployment**  
   User toggles "Active." → The API generates a unique URL.

4. **Execution**  
   External event hits the URL  
   → API pushes job to Redis  
   → Worker executes  
   → UI updates via WebSockets

## The Sprint Plan

### Sprint 1: The "Invisible" Foundation (Core Runner)

**Goal**: Run a 3-node JSON workflow via CLI

- Node Registry: Build the `execute()` logic for Manual Trigger, HTTP Request, and Log
- Linear Orchestrator: Create a script that traverses nodes based on edges and maintains a Global State
- Variable Parser: Implement a Regex helper to replace `{{brackets}}` with values from the state

### Sprint 2: The "Brain & Memory" (DB & Queue)

**Goal**: Trigger a workflow via API and store the result

- Persistence: Set up Prisma + PostgreSQL and save a test workflow
- The Producer: Build an Express API endpoint `/execute/:id` that kicks off a run
- The Queue: Integrate BullMQ + Redis (API adds jobs → Worker processes)
- Auditing: Ensure every node start/finish is logged to `Node_Runs`

### Sprint 3: The "Eyes" (Frontend Visuals)

**Goal**: Draw the workflow and save it to the DB

- Canvas: Implement **React Flow**
- Side Panel: Build a dynamic form that changes based on selected node type (e.g. URL input for HTTP nodes)
- Serialization: Write logic to "Save" the React Flow graph into Nodes and Edges SQL tables
- Execution View: Use WebSockets to make nodes "glow" green in the UI as the Worker finishes them in real-time

### Sprint 4: The "Agent" (Autonomy & Loops)

**Goal**: Allow an LLM to decide which node to run next

- The LLM Node: Integrate OpenAI SDK
- The Router: Add logic to the Runner to handle Cycles  
  → If LLM returns a "Tool Call" → Runner pivots to tool node → returns to LLM
- Sandbox: Implement **isolated-vm** for the Code Node (prevent user scripts from crashing worker)

## 5. Technical Challenges to Anticipate

- **Infinite Loops**  
  In Phase 4, an Agent might get stuck.  
  **Requirement**: Every execution must have a `MAX_STEPS` (e.g. 50) and a `TIMEOUT`.

- **Race Conditions**  
  If two webhooks hit at the same millisecond, Redis queue handles ordering — but ensure Database updates are **atomic**.

- **The "Context Window"**  
  Passing every previous node's output to an LLM will get expensive and slow.  
  **Strategy**: Build a "Context Selector" so users choose only specific data to send to the Agent.

## Final Folder structure

agentic-flow/
├── apps/
│ ├── web/ # React + React Flow + Tailwind
│ │ ├── src/
│ │ │ ├── components/ # Nodes, Sidebars, Canvas
│ │ │ ├── store/ # React Flow state management (Zustand)
│ │ │ └── hooks/ # Custom hooks for execution status
│ ├── api/ # Hono.js - The Manager (Producer)
│ │ └── src/
│ │ ├── routes/ # Webhook endpoints, CRUD for workflows
│ │ └── lib/ # BullMQ producer logic
│ └── worker/ # Hono/Node - The Engine (Consumer)
│ └── src/
│ ├── engine/ # The Execution Loop (Phase 1)
│ └── registry/ # Node Registry (Phase 1: http, llm, code)
├── packages/
│ ├── db/ # Drizzle schema, migrations, and Neon client
│ ├── shared/ # Zod schemas, Constants, Types
│ │ └── src/
│ │ ├── nodes.ts # Shared Zod schema for Node Types
│ │ └── utils.ts # The Variable Resolver logic
│ ├── ui/ # Shared Shadcn/Tailwind components
│ └── config/ # Shared ESLint, Prettier, TSConfig
├── package.json
├── turbo.json
└── docker-compose.yml # For local Redis development
