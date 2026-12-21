# {{PROJECT_NAME}} — Specification

| | |
| --- | --- |
| **Purpose** | The source of truth for what this project is, what it must do, and how we know it works |
| **Version** | 1.0 |
| **Date** | YYYY-MM-DD |
| **Status** | {{PLANNING_OR_IN_DEVELOPMENT_OR_RELEASED}} |

## How to use this document

- This document is authoritative. If work needs to differ from it, do not silently diverge: record the decision in
  [DECISIONS.md](DECISIONS.md) and update this document in the same change.
- Requirement keywords: **MUST** (required), **SHOULD** (expected; may be deferred with a logged reason), **MAY** (optional).
- Every requirement has an ID (`F-1`, `NF-2`, `AC-3`) so backlog items, sprint plans, tests and decisions can refer to it.
- Anything marked **[LATER]** is out of scope for now. Do not build it, but do not make choices that block it.
- Raise the version and date in the table above whenever requirements change, and name the decision that changed them.

## 1. Objective

{{WHAT_THE_PROJECT_IS_AND_THE_PROBLEM_IT_SOLVES}}

### 1.1 Users

{{WHO_USES_IT}}

### 1.2 Non-goals

- {{WHAT_IT_WILL_NOT_DO}}

## 2. Functional requirements

| ID | Requirement | Level |
| --- | --- | --- |
| F-1 | {{REQUIREMENT}} | MUST |

## 3. Non-functional requirements

Performance, security, privacy, platforms, accessibility, reliability.

| ID | Requirement | Level |
| --- | --- | --- |
| NF-1 | {{REQUIREMENT}} | MUST |

## 4. Acceptance criteria

How each requirement is proven. Weakening any of these needs a Decisions Log entry.

| ID | Criterion | Proves |
| --- | --- | --- |
| AC-1 | {{OBSERVABLE_TESTABLE_CRITERION}} | F-1 |

## 5. Architecture

{{MAIN_PARTS_AND_THE_RULES_BETWEEN_THEM_OR_TBD}}

## 6. Later

Ideas and requirements kept for after the current scope, marked **[LATER]**.

- none
