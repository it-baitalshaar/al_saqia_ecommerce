---
description: Prepare a release — suggest version bump, validate changelog, generate release notes, and suggest a tag.
user_invocable: true
---

# Release Prep

Prepares a version release with proper notes and tagging.

## Usage

```
/release-prep [patch|minor|major]
```

If no level specified, infers from changelog entries (feat = minor, fix = patch).

## Steps

### 1. Determine Version
- Read current version from `CHANGELOG.md` version history table
- Read `CHANGELOG.md` — what's in `[Unreleased]`?
- Suggest version bump:
  - New features (Added) → minor bump (0.x.0)
  - Only fixes/changes → patch bump (0.0.x)

### 2. Validate Changelog
- [ ] `[Unreleased]` section has entries
- [ ] Entries categorized correctly (Added, Changed, Fixed)
- [ ] No duplicate entries

### 3. Validate Plan Progress
- [ ] Check PLAN.md — which tasks were completed?
- [ ] Check PLAN.md progress table — phase status updated?

### 4. Generate Release Notes

```markdown
## v0.x.0 — [Phase Name]

### Highlights
- [top 2-3 features in plain language]

### Added
- [from changelog]

### Fixed
- [from changelog]

### Plan Coverage
- [which PLAN.md phase/tasks completed]
```

### 5. Apply Changes
- Move `[Unreleased]` entries under new version header in `CHANGELOG.md`
- Add new empty `[Unreleased]` section
- Update Version History table
- Update `PROJECT_CONTEXT.md` Current State section
- Suggest git tag: `git tag -a v0.x.0 -m "Phase X: Description"`

## Output

```
## Release Prep

**Current version:** 0.x.0
**Proposed version:** 0.y.0
**Bump type:** minor (new features)

### Release Notes
[generated notes]

### Actions
1. [ ] Update CHANGELOG.md
2. [ ] Update PROJECT_CONTEXT.md version
3. [ ] Create tag: git tag -a v0.y.0
4. [ ] Push: git push origin main --tags

**Ready to release: YES / NO**
```
