# OSV → Slack Scanner

## Overview
Scans npm packages in a package.json file using OSV API and sends Slack direct messages to a specified user for any newly added or updated packages.

## Features
- Polls package.json periodically (configurable)
- Detects newly added or updated dependencies
- Scans each changed package/version against OSV
- Sends Slack DM containing package name, version, vulnerabilities (ID, summary), remediation (fixed version), and timestamp
- Angular dashboard for scan history and manual trigger

## Setup
1. Clone repo
2. Create Slack App:
   - Enable `users:read`, `chat:write`, `conversations:write` scopes
   - Install to workspace, get Bot token (xoxb-...)
3. Configure env vars:
   - `slack.bot.token`, `package.json.path`, `slack.user.email`, `poll.interval.ms`
4. Build & run backend:
   - `mvn spring-boot:run`
5. Start frontend:
   - `cd frontend && npm install && ng serve`

## How it works
- Scheduler polls package.json
- Diff against last snapshot to find newly added/updated packages
- For each changed package, POST to `https://api.osv.dev/v1/query` with `{package:{ecosystem:"npm",name:"..."}, version:"x.y.z"}`
- Parse OSV response, extract vulnerability info and fixed version (if present)
- Send Slack DM to user via Slack Web API

## Tests
- `mvn test` runs unit tests

## Security notes
- Keep Slack bot token secret
- For production, implement Slack OAuth and store tokens securely
- Validate & sanitize package input

## Extensibility
- Support GitHub webhooks to trigger scans on PR
- Other notification channels (email, MS Teams)
- Add auto-remediation PR creation if fix exists

## Example Slack message
<sample message shown here>
