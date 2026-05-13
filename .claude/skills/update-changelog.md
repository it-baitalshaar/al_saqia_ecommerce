---
description: Update CHANGELOG.md with recent changes. Use after completing features, fixes, or any code changes.
user_invocable: true
---

# Update Changelog

Read `CHANGELOG.md` and add entries for recent work.

## Instructions

1. Read `CHANGELOG.md` to understand the current format and last entry.
2. Read recent git log (`git log --oneline -20`) to see what changed since last update.
3. If no git history, ask the user what was done.
4. Categorize changes:
   - **Added** — new features or capabilities
   - **Changed** — changes to existing functionality
   - **Fixed** — bug fixes
   - **Removed** — removed features
   - **Security** — security-related changes
5. Add entries under the `[Unreleased]` section.
6. When releasing a version, move `[Unreleased]` entries under the new version header.

## Format

```markdown
## [Unreleased]

### Added
- Description of what was added

### Changed
- Description of what changed

### Fixed
- Description of what was fixed
```

## Rules

- Keep entries concise — one line per change
- Group by category (Added, Changed, Fixed)
- Reference PLAN.md task numbers where relevant
- Reference ADR numbers for architectural changes
- Update the Version History table at the bottom
