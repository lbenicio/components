APP := components
BUMP ?=

.DEFAULT_GOAL := help

.PHONY: help validate fmt fmt-check lint build deploy migrate dev preview deps version clean release changelog

help: ## Show available targets
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z0-9_.-]+:.*##/ {printf "\033[36m%-18s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

version: ## Print the project version
	@python3 scripts/release.py --version

release: ## Prepare a patch, minor, or major release (make release BUMP=minor)
	@test -n "$(BUMP)" || { printf 'Usage: make release BUMP=patch|minor|major\n' >&2; exit 2; }
	@python3 scripts/release.py "$(BUMP)"

changelog: ## Create a missing CHANGELOG.md from Git tags and commit subjects
	@python3 scripts/release.py --bootstrap

NPM ?= npm
PRETTIER ?= npx --yes prettier
FORMAT_PATHS := "src/**/*.{ts,tsx,js,jsx,json,css,md}" "*.{json,md}"

.PHONY: typecheck cf-typegen

validate: fmt-check lint build ## Run formatting, TypeScript checks, and production build

deps: ## Install dependencies from the lockfile
	$(NPM) ci

fmt: ## Format TypeScript, CSS, JSON, and Markdown files
	$(PRETTIER) --write --no-error-on-unmatched-pattern $(FORMAT_PATHS)

fmt-check: ## Check formatting without changing files
	$(PRETTIER) --check --no-error-on-unmatched-pattern $(FORMAT_PATHS)

lint: typecheck ## Run the project's TypeScript static analysis

typecheck: ## Check TypeScript types
	$(NPM) run typecheck

cf-typegen: ## Regenerate Cloudflare binding types
	$(NPM) run cf-typegen

dev: ## Start the local development server
	$(NPM) run dev

build: typecheck ## Build the Cloudflare Worker
	$(NPM) run build

preview: ## Preview the built Worker locally
	$(NPM) run preview

deploy: build ## Build and deploy the custom-domain Worker
	bash scripts/deploy.sh

clean: ## Remove generated build output
	rm -rf dist .vinext .cloudflare .wrangler tsconfig.tsbuildinfo
