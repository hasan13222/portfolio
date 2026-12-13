# ci-pipeline Specification

## Purpose

Defines when continuous integration runs on the repository, which checks it runs and what makes it fail, so broken or untested code is caught before it reaches `main`.

## Requirements

### Requirement: CI runs on pull requests and pushes to main
CI SHALL run on every pull request and on every push to `main`.

#### Scenario: Pull request opened
- **WHEN** a pull request is opened or updated
- **THEN** CI runs against the pull request's code

#### Scenario: Push to main
- **WHEN** a commit is pushed to `main`
- **THEN** CI runs against that commit

### Requirement: Superseded runs are cancelled
A new CI run on a branch SHALL cancel any CI run still in progress on that same branch. It SHALL NOT cancel runs of other workflows, such as the automated code review.

#### Scenario: Two quick pushes
- **GIVEN** a CI run is in progress on a branch
- **WHEN** another commit is pushed to the same branch
- **THEN** the earlier run is cancelled and the new one proceeds

#### Scenario: Code review running on the same branch
- **GIVEN** the automated code review workflow is running on a pull request's branch
- **WHEN** a new CI run starts on that branch
- **THEN** the code review run continues uncancelled

### Requirement: Check job gates on lint, tests with coverage, and build
CI SHALL run a `check` job that runs lint, then the unit and component tests with the coverage gate, then the production build, and fails if any of them fails.

#### Scenario: Lint error
- **WHEN** the code has a lint error
- **THEN** the `check` job fails

#### Scenario: Coverage below threshold
- **WHEN** coverage is below the configured threshold
- **THEN** the `check` job fails

#### Scenario: Failing unit test
- **WHEN** any unit or component test fails
- **THEN** the `check` job fails

#### Scenario: Content backend unavailable
- **GIVEN** the content backend is down
- **WHEN** the `check` job builds the site
- **THEN** the build succeeds with fallback content, so the job does not fail because of the backend

### Requirement: E2E job runs against the production build
CI SHALL run an `e2e` job only after `check` passes. It SHALL build the site, serve the production build and run the E2E suite in Chromium.

#### Scenario: Check fails
- **WHEN** the `check` job fails
- **THEN** the `e2e` job does not run

#### Scenario: Check passes
- **WHEN** the `check` job passes
- **THEN** the `e2e` job runs the E2E suite against the production server, not the dev server

### Requirement: CI E2E retries and focus guard
In CI, a failed E2E test SHALL be retried up to two times before it is reported as failed, and a test committed in focused-only mode SHALL fail the run.

#### Scenario: Transient backend hiccup
- **GIVEN** an E2E test fails once because the live backend was briefly slow
- **WHEN** its retry passes
- **THEN** the test is reported as passed (flaky), not failed

#### Scenario: Focused test committed
- **GIVEN** a spec file contains a focused-only test
- **WHEN** the E2E suite runs in CI
- **THEN** the run fails

### Requirement: E2E report kept on failure
When the `e2e` job fails, CI SHALL upload the Playwright HTML report as a downloadable run artifact.

#### Scenario: E2E failure
- **WHEN** the `e2e` job fails
- **THEN** the run has a downloadable `playwright-report` artifact
