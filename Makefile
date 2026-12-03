.DEFAULT_GOAL := help

.PHONY: help install dev build preview test check lint audit api-types image image-run

IMAGE ?= nc-cross-faq-management:local

help: ## List the targets
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-11s %s\n", $$1, $$2}'

install: ## Install the dependencies
	pnpm install

dev: ## Start the app with hot reload → http://localhost:8200
	pnpm dev

build: ## Build for production → .output/
	pnpm build

preview: ## Serve the production build → http://localhost:8200
	pnpm preview

test: ## Run the tests
	pnpm test

check: ## Type-check
	pnpm typecheck

lint: ## Lint
	pnpm lint:check

audit: ## Check the locked dependencies for known vulnerabilities
	pnpm audit

api-types: ## Regenerate server/types/backend.d.ts from the local backend (make api there)
	pnpm api:types

image: ## Build the Cloud Run image (linux/amd64) → $(IMAGE)
	docker build --platform linux/amd64 -t $(IMAGE) .

image-run: ## Run that image → http://localhost:8200 (backend at host's 8100)
	docker run --rm --platform linux/amd64 -p 8200:8080 \
		-e NUXT_BACKEND_URL=http://host.docker.internal:8100 $(IMAGE)
