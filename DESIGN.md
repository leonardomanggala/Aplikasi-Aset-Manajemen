# SIMAS Gereja Design Direction

## Identity

SIMAS Gereja is an operational inventory workspace for a parish team. The interface should feel dependable, calm, and practical rather than promotional. Information density is intentional because users reconcile many assets, but every screen must keep one clear focal action.

## Visual direction

- **Personality:** institutional, warm, precise, and easy to scan.
- **Palette:** neutral slate surfaces with one blue primary action color, semantic green/amber/red statuses, and no decorative gradients in application surfaces.
- **Typography:** Inter or the system sans stack for interface text. Monospace is reserved for serial numbers, codes, and calculated values.
- **Shape:** medium corner radius for cards and controls, with hierarchy coming from spacing and borders rather than heavy shadows.
- **Theme:** light mode is the default for office work. Dark mode remains available for low-light use and must preserve the same semantic colors and focus states.

## Dials

- **ENERGY:** 2/5. Calm and trustworthy, with color reserved for status and primary actions.
- **RHYTHM:** 3/5. Dashboard cards, data panels, and operational tables use distinct density levels.
- **MOTION:** 1/5. Motion is limited to state changes and feedback, and is disabled for reduced-motion users.

## Interaction principles

- Use semantic native controls or shadcn primitives for every interactive element.
- Keep labels visible for primary actions and provide accessible names for icon-only controls.
- Treat tables as operational data: preserve keyboard access, visible focus, empty/loading/error states, and a deliberate mobile reflow or scroll cue.
- Do not invent statistics, testimonials, or security claims.
