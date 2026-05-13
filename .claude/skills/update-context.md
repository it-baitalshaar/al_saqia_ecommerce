---
description: Update PROJECT_CONTEXT.md with current project state. Use after structural changes, new files, or phase transitions.
user_invocable: true
---

# Update Context

Read and update `PROJECT_CONTEXT.md` to reflect the current state of the project.

## Instructions

1. Read `PROJECT_CONTEXT.md` to see what's currently documented.
2. Scan the actual project structure:
   - `ls` the root and src directories
   - Check for new components, pages, API routes
   - Check `package.json` for new dependencies
   - Check git status for recent changes
3. Update these sections:
   - **Current State** — which phase/task is in progress, what's done
   - **Folder Structure** — add new files/directories that were created
   - **Route Map** — add new routes if any were implemented
   - **Key Flows** — update if any flows changed
4. Keep it concise. This file is read by agents to understand project state.

## Rules

- Only document facts, not plans (plans go in `PLAN.md`)
- Update `Last updated` date
- Don't duplicate info from `PLAN.md` — reference it instead
- Keep the file accurate — remove outdated info
