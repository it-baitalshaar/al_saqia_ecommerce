.PHONY: setup dev db-up db-down db-reset db-seed db-studio db-migrate build lint clean

# First-time setup: start DB, install deps, migrate, seed
setup:
	docker compose up -d
	pnpm install
	pnpm exec prisma generate
	pnpm exec prisma migrate dev --name init
	pnpm exec prisma db seed
	@echo "✅ Setup complete. Run 'make dev' to start."

# Start development server
dev:
	docker compose up -d
	pnpm dev

# Database commands
db-up:
	docker compose up -d

db-down:
	docker compose down

db-reset:
	pnpm exec prisma migrate reset --force

db-seed:
	pnpm exec prisma db seed

db-studio:
	pnpm exec prisma studio

db-migrate:
	pnpm exec prisma migrate dev

# Build & lint
build:
	pnpm build

lint:
	pnpm lint

# Clean everything
clean:
	docker compose down -v
	rm -rf node_modules .next
	@echo "🧹 Cleaned. Run 'make setup' to start fresh."
