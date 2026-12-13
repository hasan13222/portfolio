# automated-testing Specification

## Purpose

Defines how the portfolio's automated test suites behave, so contributors can trust that a green run means the site's data handling, interactive components and routes work, without depending on network access or sending real email.

## Requirements

### Requirement: Unit and component tests run offline
The unit and component test command SHALL complete without making any real network request. Calls to the content backend and to the send-email endpoint SHALL be replaced by test doubles.

#### Scenario: No network available
- **GIVEN** the machine has no network access
- **WHEN** a contributor runs `npm test`
- **THEN** every unit and component test runs and reports pass or fail based only on the code under test

#### Scenario: Contact form submission in a component test
- **WHEN** a component test submits the contact form
- **THEN** no request reaches the real send-email endpoint

### Requirement: Unit and component tests are deterministic
Unit and component test results SHALL NOT depend on the machine's time zone or the current date.

#### Scenario: Different time zone
- **GIVEN** a contributor's machine is set to a non-UTC time zone
- **WHEN** they run `npm test`
- **THEN** date formatting and age calculation tests give the same results as on a UTC machine

#### Scenario: Age calculation around a birthday
- **WHEN** the age tests run on any calendar date
- **THEN** they check the day before the birthday, the birthday itself and the day after, against a fixed "now"

### Requirement: Backend failure handling is covered
The test suite SHALL verify that a failed or empty backend response produces a fallback in every page section rather than an error.

#### Scenario: Every backend call fails
- **GIVEN** every content request returns no data
- **WHEN** the home page is rendered in a test
- **THEN** the page renders, each data-driven section shows its load-error fallback, and the hero shows its default greeting

#### Scenario: Data fetch failure modes
- **WHEN** the backend responds with a non-OK status, a body without `data`, an unparseable body, or the request rejects
- **THEN** the data-fetching function returns null

### Requirement: Coverage gate
The coverage test command SHALL fail when line, statement, function or branch coverage of `src/` falls below the configured threshold. The threshold SHALL NOT be lowered to make a run pass.

#### Scenario: Untested code added
- **GIVEN** a new function is added under `src/` with no tests, bringing coverage below the threshold
- **WHEN** `npm run test:coverage` runs
- **THEN** the run exits with a failure that reports the coverage shortfall

#### Scenario: Coverage at or above threshold
- **WHEN** `npm run test:coverage` runs on the full suite
- **THEN** it exits successfully

### Requirement: End-to-end tests never send email
End-to-end tests SHALL intercept every browser request to the send-email endpoint and answer it with a mocked response.

#### Scenario: Successful submission in E2E
- **GIVEN** the send-email request is intercepted with a success response
- **WHEN** the E2E test fills in and submits the contact form
- **THEN** the page shows the thank-you message and no real email is sent

#### Scenario: Failed submission in E2E
- **GIVEN** the send-email request is intercepted with a failure response
- **WHEN** the form is submitted
- **THEN** the page shows the error message

### Requirement: End-to-end tests assert structure, not content
End-to-end tests SHALL check page structure and behavior only, so changes to the backend's content do not break them.

#### Scenario: Backend content changes
- **GIVEN** projects, skills or profile text change in the backend
- **WHEN** the E2E suite runs
- **THEN** its results are unchanged

#### Scenario: No projects in the backend
- **GIVEN** the backend returns no projects
- **WHEN** the project dialog E2E test runs
- **THEN** it passes without trying to open a dialog

### Requirement: End-to-end coverage of key user flows
The E2E suite SHALL cover, in a real Chromium browser: page sections and nav anchors; theme toggle and its persistence across reloads; the mobile menu at a 375px viewport; opening and closing the project dialog with scroll lock; contact form validation and submission; and the legacy-route redirects.

#### Scenario: Legacy route redirect
- **WHEN** the browser visits `/about`, `/skills`, `/projects` or `/contact`
- **THEN** it lands on `/` with the matching `#` anchor

#### Scenario: Services redirect
- **WHEN** the browser visits `/services`
- **THEN** it lands on `/`

#### Scenario: Theme persists
- **WHEN** the user toggles the theme and reloads the page
- **THEN** the `<html>` element keeps the chosen theme's `dark` class state

#### Scenario: Empty contact form
- **WHEN** the user submits the contact form with empty fields
- **THEN** the browser's validation blocks the submission and no send-email request is made
