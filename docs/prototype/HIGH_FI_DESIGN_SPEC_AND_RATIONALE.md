# High-Fidelity Design Specification & HCI Design Rationale

## 1. Visual Design System (Linear / Notion / Stripe-Inspired)

SkillGuide AI uses a **light-first, minimal, high-clarity SaaS aesthetic** with zero decorative clutter, no excessive gradients, no glassmorphism, and no oversized headings.

### Colour Palette (WCAG 2.2 AA Compliant)

| Token | Hex | Usage | Contrast vs. `#FFFFFF` |
| :--- | :--- | :--- | :---: |
| `--bg-canvas` | `#F8FAFC` | Application background | — |
| `--bg-surface` | `#FFFFFF` | Primary workspace surfaces, tables, panels | — |
| `--border-subtle` | `#E2E8F0` | 1px crisp dividers and input borders | — |
| `--text-primary` | `#0F172A` | Primary headings, labels, body text | `17.9:1` (AAA) |
| `--text-secondary` | `#475569` | Secondary descriptions, metadata | `7.6:1` (AAA) |
| `--accent-navy` | `#1E3A8A` | Primary CTA buttons, active nav accent | `10.4:1` (AAA) |
| `--accent-blue` | `#2563EB` | Interactive links, focus rings, progress fill | `5.2:1` (AA) |
| `--status-success` | `#15803D` | Completed tasks/tutorials, skill upgrade | `5.1:1` (AA) |
| `--status-warning` | `#B45309` | Attention states, intermediate badge | `5.0:1` (AA) |
| `--status-error` | `#B91C1C` | Validation errors, failed actions | `6.5:1` (AA) |

### Typography & Spacing
- **Font Family:** `Inter, system-ui, -apple-system, sans-serif` (monospace `JetBrains Mono, ui-monospace` for task keys and shortcuts).
- **Scale:** Page titles `20px` (`font-semibold`), Section headings `15px` (`font-semibold`), Body `14px` (`leading-relaxed`), Metadata `12px`.
- **Spacing:** Strict `4px / 8px` grid (`p-4`, `gap-4`, `p-6` max for page shells).
- **Border Radius:** Restrained `6px` (`rounded-md`) for inputs/buttons and `8px` (`rounded-lg`) for panels.

### Interactive States (Mandatory on Every View)
- **Loading:** Subtle skeleton rows / inline button spinners (never layout jumps).
- **Empty:** Clear explanation + single primary CTA (e.g., *"No projects yet — Create your first project"*).
- **Error:** Inline accessible alert (`role="alert"`) with plain-language recovery action.
- **Success:** Non-blocking toast notification with clear confirmation.
- **Focus:** 2px `#2563EB` visible outline on keyboard navigation (`focus-visible`).

---

## 2. HCI Design Rationale (Mapped to Nielsen's 10 Heuristics + WCAG 2.2 AA)

| HCI Principle | How SkillGuide AI Implements It |
| :--- | :--- |
| **1. Visibility of System Status** | Real-time skill badge, tutorial step counter (`Step 2 of 3`), project progress bars, explicit loading/saving indicators, and clear skill-change banners. |
| **2. Match Between System & Real World** | Plain-language terminology for Beginners; concise PM vocabulary for Intermediates/Experts; human-readable explanations of skill score signals. |
| **3. User Control & Freedom** | Non-blocking side panel; **Skip**, **Dismiss**, **Next**, **Previous**, **Show Again**, and **Ask Help** always available; tracking consent visible in Settings. |
| **4. Consistency & Standards** | Uniform left navigation, consistent table/form controls, predictable button placement, and standard Lucide icons across all TaskFlow pages. |
| **5. Error Prevention** | Zod client validation + Pydantic server validation, clear required field markers, and confirmation dialogs for destructive actions (e.g., deleting a project/task). |
| **6. Recognition Rather Than Recall** | Contextual side panel surfaces guidance for the *exact* page currently open; visible status badges and assignee dropdowns eliminate guesswork. |
| **7. Flexibility & Efficiency of Use** | Experience adapts automatically: Experts get an uncluttered canvas and shortcuts while Beginners receive structured walkthroughs. |
| **8. Aesthetic & Minimalist Design** | Restrained navy/blue palette on neutral slate/white surfaces; zero fake metrics or decorative noise. |
| **9. Help Users Recognize, Diagnose & Recover from Errors** | Specific validation messages, logged failed-action detection that triggers contextual recovery hints, and manual on-demand help. |
| **10. Accessibility & Inclusive Design** | WCAG 2.2 AA contrast ratios, semantic HTML landmarks (`<nav>`, `<main>`, `<aside>`), keyboard-navigable forms/modals, and `aria-live` status announcements. |
