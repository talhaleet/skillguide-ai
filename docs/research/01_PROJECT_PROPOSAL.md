# Project Proposal, Problem Statement & Research Plan

**Project Title:** AI-Powered Onboarding Assistant That Learns User Skill Level  
**Product Name:** SkillGuide AI — Adaptive Onboarding Assistant (for **TaskFlow**)  
**Course:** Human Computer Interaction (HCI) — Project Reference #23  
**Jira Workspace:** [SCRUM Project](https://pucit-team-hci-project.atlassian.net/jira/software/projects/SCRUM/summary)

---

## 1. Project Proposal

Modern SaaS productivity applications serve users with vastly different levels of technical literacy and domain familiarity. Yet most products rely on a single static onboarding tour—either overwhelming novices with unexplained jargon or frustrating experienced users with repetitive, intrusive popups.

**SkillGuide AI** is an adaptive onboarding assistant embedded inside **TaskFlow**, a functional simulated project-management SaaS application. SkillGuide AI estimates each user's skill level (**Beginner**, **Intermediate**, or **Expert**) via a short initial assessment and continuously refines that estimate from privacy-safe interaction behaviour (task completion, errors, repeated attempts, help requests, and completion time). The onboarding side panel, contextual tutorials, and optional LLM-enriched explanations dynamically adapt to match the user's current proficiency while preserving full user control (Skip, Dismiss, Show Again, Manual Help).

---

## 2. Problem Statement

Static, one-size-fits-all software onboarding creates a usability mismatch:
- **Novice users** struggle with unfamiliar workspace terminology, multi-step workflows, and unguided error recovery, leading to high cognitive load and early abandonment.
- **Intermediate users** receive basic explanations they already know while missing workflow shortcuts and deeper productivity features.
- **Expert users** are slowed down by mandatory tooltips and modal tours, causing them to dismiss onboarding immediately and miss product-specific conventions.

There is a need for a transparent, user-controlled adaptive onboarding system that accurately estimates user proficiency, adapts guidance in real time, and explains *why* its guidance changes.

---

## 3. Research Objectives

1. **Understand Onboarding Pain Points:** Identify how users across different experience levels currently learn new project-management tools and where they get stuck.
2. **Validate Skill Indicators:** Determine which behavioural cues (errors, hesitation, help requests, skipped tours) users perceive as fair and accurate indicators of proficiency.
3. **Evaluate Adaptive Guidance Preferences:** Identify what format and density of guidance (step-by-step checklists, tooltips, keyboard shortcuts, on-demand hints) each skill tier prefers.
4. **Assess Privacy & Trust Expectations:** Understand what disclosures and controls users require to feel comfortable with interaction tracking and explainable skill estimation.
5. **Measure Usability Impact:** Evaluate TaskFlow + SkillGuide AI with 10–15 representative participants using task success rate, time to first success, error counts, help requests, and System Usability Scale (SUS).

---

## 4. Target User Identification

Target sample for initial formative research: **8–10 participants** across three proficiency groups:

| Segment | Description | Recruitment Target |
| :--- | :--- | :--- |
| **Beginners** | Students or early-career users with little to no prior experience in tools like Jira, Linear, Asana, or Trello. | 3–4 participants |
| **Intermediates** | Users who occasionally manage projects or tasks in tools like Notion, Trello, or ClickUp but do not use advanced workflows or shortcuts. | 3 participants |
| **Experts** | Software developers, PMs, or power users who daily use Jira, Linear, GitHub Projects, or similar SaaS tools. | 2–3 participants |

---

## 5. Ethics, Consent & Privacy Notice (Summary)

- Participation in interviews, surveys, and usability tests is voluntary; participants may withdraw at any time.
- No passwords, sensitive personal data, or unconsented screen recordings are collected.
- All participant data is anonymized (`P01`, `P02`, ...) before analysis and reporting.
