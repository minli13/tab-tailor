# TabTailor Agent Workflow Evaluation

This project compares two ways of building the same Chrome extension from a customer request: a coordinated multi-agent workflow and an independent single-agent workflow. The Focus Friend request and resulting deliverables are organized in `tasks/`, `outputs/`, and `baseline/`.

## Multi-agent workflow

Start by giving the agents the Herdr setup prompt in [`prompts/herdr_prompt.md`](prompts/herdr_prompt.md). It instructs the project manager to discover the existing agents and wait for the product request so it can communicate with the team through Herdr.

Before work begins, each agent reads its own role instructions in `agents/` and its assigned task in `tasks/focus_friend/`. Then give the project manager [`prompts/coordinator_prompt.md`](prompts/coordinator_prompt.md), with the customer request attached. The coordinator delegates design, development, and QA work, and manages the handoffs and revision cycle through the shared project files.

The multi-agent extension and its supporting project deliverables are in [`outputs/focus_friend/`](outputs/focus_friend/). The installable Chrome extension is in `outputs/focus_friend/extension/`.

## Single-agent workflow

Give one agent [`prompts/baseline.md`](prompts/baseline.md) with the same customer request. That agent independently designs, implements, reviews, and documents the extension without delegating. Its deliverables, including the installable extension and installation instructions, are in [`baseline/`](baseline/).

## Evaluation

The two approaches are compared in [`evaluation/evaluation.md`](evaluation/evaluation.md). The evaluation covers functional behavior, visual design, QA and revision process, and experimental limitations. In this project, the single-agent version had stronger visual consistency and interaction details, while the multi-agent version had a more expressive cat, a circular progress indicator, and a structured independent QA and revision cycle.

## Repository map

- `prompts/` — setup, coordinator, and single-agent prompts
- `agents/` — role instructions for the multi-agent team
- `tasks/focus_friend/` — individual project assignments and revision tasks
- `outputs/focus_friend/` — multi-agent project artifacts and extension
- `baseline/` — single-agent deliverables and extension
- `evaluation/` — comparison of the two approaches
- `TEAM_RULES.md` — shared team workflow and technical standards
