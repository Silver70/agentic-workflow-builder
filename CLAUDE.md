# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**AgenticFlow** is a low-code workflow automation platform that combines deterministic logic with agentic reasoning (LLM-powered decision making). Users build automated workflows via a visual graph interface that executes via a worker-based architecture.

## Monorepo Structure

This is a **Turborepo monorepo** using **pnpm** workspaces with the following structure:

- `apps/web` - Next.js frontend with React Flow for visual workflow builder
- `apps/api` - Hono-based API server with BullMQ worker queue
- `packages/ui` - Shared React component library (exports from `src/*.tsx`)
- `packages/db` - Database layer using Drizzle ORM with Neon serverless Postgres
- `packages/eslint-config` - Shared ESLint configurations
- `packages/typescript-config` - Shared TypeScript configurations

## Development Commands

**Install dependencies:**

```bash
pnpm install
```

**Run all apps in development:**

```bash
pnpm dev
# Or target specific app:
pnpm dev --filter=web    # Frontend only (port 3000)
pnpm dev --filter=api    # API only
```

**Build all packages:**

```bash
pnpm build
# Or target specific package:
pnpm build --filter=web
```

**Linting:**

```bash
pnpm lint                # Lint all packages
pnpm lint --filter=ui    # Lint specific package
```

**Type checking:**

```bash
pnpm check-types
```

**Format code:**

```bash
pnpm format
```

## Architecture Overview

### Database Schema (PostgreSQL via Neon)

The system uses the following core tables:

- **Workflows** - Container for a set of connected nodes (id, name, is_active, owner_id)
- **Nodes** - Individual workflow steps (id, workflow_id, type, config as JSONB, position_x/y)
- **Edges** - Connections between nodes (id, workflow_id, source_node, target_node, condition)
- **Credentials** - Encrypted API keys and secrets (id, name, provider, encrypted_secret)
- **Executions** - Workflow run history (id, workflow_id, status, context as JSONB)
- **Node_Runs** - Per-node execution audit trail (id, execution_id, node_id, input, output, error)

### Execution Flow

1. **Design Phase**: User creates workflow via React Flow canvas (apps/web)
2. **Persistence**: Canvas state serialized to Nodes/Edges tables via API
3. **Trigger**: External event or manual trigger hits API endpoint
4. **Queueing**: API pushes execution job to Redis via BullMQ
5. **Processing**: Worker picks up job, traverses graph maintaining global state
6. **Real-time Updates**: WebSockets stream node completion events to frontend

### Node Types

- **Webhook Trigger** - HTTP listener to start workflows
- **HTTP Request** - Outbound API calls (GET/POST/etc.)
- **Code Node** - Sandboxed JS/Python execution (using isolated-vm)
- **LLM Node** - OpenAI/Anthropic/Ollama integration with tool-calling
- **Log Node** - Output/debugging

### Variable Interpolation

Workflows use `{{node_id.property}}` syntax to reference data from previous nodes. A regex parser replaces these placeholders with values from the execution's global state.

### Worker Architecture

- **Producer**: Express/Hono API receives requests and enqueues jobs to Redis
- **Consumer**: BullMQ worker processes jobs, executing nodes sequentially
- **State Management**: Each execution maintains a context object passed between nodes
- **Safeguards**: MAX_STEPS (default 50) and TIMEOUT to prevent infinite loops

## Key Dependencies

- **Frontend**: Next.js 16, React 19, React Flow (visual graph editor)
- **Backend**: Hono (API framework), BullMQ (job queue), ioredis (Redis client)
- **Database**: Drizzle ORM, @neondatabase/serverless
- **Validation**: Zod
- **Build**: Turborepo, pnpm workspaces

## Development Notes

- Package manager is **pnpm@9.0.0** (enforced via packageManager field)
- Minimum Node.js version: **18**
- All packages are TypeScript (v5.9.2)
- Turbo tasks have dependency chains (`build` depends on `^build`, etc.)
- Use `workspace:*` protocol for internal package dependencies
- UI components use direct exports pattern: `@repo/ui/button` → `packages/ui/src/button.tsx`

## Implementation Phases (from PRD)

**Sprint 1**: Core workflow runner (CLI-based, 3-node execution, variable parsing)
**Sprint 2**: Database persistence + API + BullMQ queue + auditing
**Sprint 3**: React Flow frontend + WebSocket real-time updates
**Sprint 4**: LLM integration + tool-calling + sandboxed code execution
