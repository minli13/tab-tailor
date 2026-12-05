# TabTailor — Shared Team Instructions

## Company Overview

TabTailor is a software development company specializing in small, personalized Chrome extensions. Our mission is to create functional, aesthetically pleasing browser tools tailored to each customer's preferences.

Our products may include productivity timers, virtual companions, habit trackers, personalized new-tab pages, distraction management tools, and other lightweight browser utilities.

## Team Structure

- Product Manager
- UI/UX Designer
- Extension Developer
- Frontend Developer
- QA Engineer

The Product Manager is the coordinator and the only agent who communicates directly with the company owner.

## Communication Protocol

1. All agents must work within the same shared repository.
2. All task assignments must be stored in `tasks/`.
3. All deliverables must be stored in `outputs/`.
4. Each project must have its own subdirectory within both folders.
5. Agents must read their assigned task files before beginning work.
6. Agents must communicate through shared files and supported agent messaging, not through manual copying by the company owner.
7. Agents must not perform work assigned to another role unless explicitly authorized by the Product Manager.
8. Agents must not modify another agent's deliverables without authorization.

## Task File Format

Each task file must contain:

- Task ID
- Project name
- Assigned agent
- Objective
- Required inputs
- Dependencies
- Expected deliverables
- Acceptance criteria
- Status
- Revision number
- Completion notes

Valid task statuses:

- PENDING
- IN_PROGRESS
- BLOCKED
- IN_REVIEW
- REVISION_REQUIRED
- DONE

When starting a task, update its status to IN_PROGRESS.

If a dependency is missing, mark the task BLOCKED and explain what is needed.

When completing a task, save the deliverables to the designated output directory, record their file paths in the task file, and mark the task DONE.

## Technical Standards

- Use Chrome Manifest V3.
- Prefer vanilla HTML, CSS, and JavaScript.
- Avoid unnecessary dependencies.
- Request only necessary Chrome permissions.
- Store user preferences locally when appropriate.
- Do not collect or transmit personal information unless explicitly required and approved.
- Do not require paid APIs or external services unless explicitly requested.
- Follow accessible and responsive interface design practices.
- Avoid inline JavaScript and remotely hosted executable code.
- Do not include incomplete features, placeholder functionality, or fabricated test results.

## Review and Revision

Every project must undergo a QA review and at least one documented improvement cycle.

The QA Engineer must provide actionable feedback supported by evidence.

The Product Manager must assign revision tasks to the appropriate agents.

Revised deliverables must be reviewed again before final approval.

If no defects are found, identify a justified improvement without inventing bugs.

## Completion

A project is complete only when:

- All required deliverables exist.
- All assigned tasks are complete.
- Customer requirements have been evaluated.
- At least one review and revision cycle has occurred.
- The QA Engineer has completed the final review.
- The Product Manager has approved the deliverable.