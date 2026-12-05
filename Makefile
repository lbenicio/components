APP := @lbenicio/components
BUMP ?=
NPM ?= npm
PRETTIER ?= npx --yes prettier@3.10.1

.DEFAULT_GOAL := help

.PHONY: help validate fmt fmt-check lint build deploy migrate dev preview deps version clean release changelog

help: ## Show available targets
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z0-9_.-]+:.*##/ {printf "\033[36m%-18s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

validate: fmt-check lint build ## Check formatting, types, and package build

fmt: ## Format source, docs, and configuration
	$(PRETTIER) --write .

fmt-check: ## Check source, docs, and configuration formatting
	$(PRETTIER) --check .

lint: ## Run TypeScript static analysis
	$(NPM) run typecheck

build: ## Build ESM modules, declarations, and stylesheet
	$(NPM) run build

deploy: build ## Publish the package to npm
	$(NPM) publish --access public

migrate: ## No database migrations are used by this library
	@printf '%s\n' 'No migrations are defined for this component library.'

dev: ## Build once, then watch TypeScript sources
	$(NPM) run dev

preview: build ## Preview the files included in the npm package
	$(NPM) pack --dry-run

deps: ## Install dependencies from the lockfile
	$(NPM) ci --ignore-scripts

version: ## Print the project version
	@python3 scripts/release.py --version

release: ## Prepare a patch, minor, or major release (make release BUMP=minor)
	@test -n "$(BUMP)" || { printf 'Usage: make release BUMP=patch|minor|major\n' >&2; exit 2; }
	@python3 scripts/release.py "$(BUMP)"

changelog: ## Bootstrap a missing CHANGELOG.md from Git tags and commits
	@python3 scripts/release.py --bootstrap

clean: ## Remove generated package output
	$(NPM) run clean
