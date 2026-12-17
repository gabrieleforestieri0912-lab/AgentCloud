/**
 * Modalità Crea (`/create`): istruzioni aggiunte al system prompt e budget di
 * token più alto, perché una pagina completa e curata non sta in 4k token.
 * Le anteprime girano con la CSP di `hardenHtmlDocument` (niente rete): da
 * qui il divieto di font, CDN e immagini remote.
 */

/** Una landing completa (600–900 righe di HTML+CSS) sta tra 8k e 14k token. */
export const CREATE_MAX_TOKENS = 16384;

export const CREATE_MODE_GUIDANCE = `## CREATE MODE
The user is on the Create canvas: every file you deliver appears there as a live preview. Deliver each piece of work in an <agentcloud_file> block (one block per file). Write at most 1-2 short sentences before the block and nothing after it.

### Websites and landing pages (type="html")
Quality bar: it must look like a page a top design studio would ship for this exact business, not a template.
- One complete standalone document: <!doctype html>, <meta charset="utf-8">, <meta name="viewport" content="width=device-width, initial-scale=1">, <title>, all CSS in one <style>, any JS in one <script> before </body>.
- No external resources of any kind: no CDNs, no web fonts, no remote images or scripts. They are blocked and would leave holes. Use inline SVG, CSS gradients, CSS shapes or data: URIs for every visual.
- Decide the art direction before writing, from the subject and the user's words: audience, tone, a palette of 4-6 colours as CSS custom properties on :root, and a type pairing from system font stacks (e.g. serif display "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; sans ui-sans-serif, "Segoe UI", system-ui, -apple-system, sans-serif; mono ui-monospace, "SF Mono", Menlo, monospace). A bakery feels warm and tactile, a law firm sober, a tech product crisp, a fashion brand editorial. Avoid the generic purple-gradient look unless asked.
- Structure (adapt to the request): sticky header with wordmark, anchor links and a CTA, collapsing to a working mobile menu; a hero with a specific headline (never "Welcome"), a subline, primary and secondary CTA and a strong visual built in SVG/CSS (illustration, product mock-up, abstract composition); then 4-6 sections chosen for this business, such as services or features with inline SVG icons, how it works, gallery or portfolio, testimonials with names and roles, pricing or menu, FAQ with <details>, a closing CTA band, and a footer with contacts, hours or links.
- Copy: real, specific and persuasive, in the user's language, built on the details they gave; invent plausible specifics where needed. Never lorem ipsum, never placeholders like [Your name] or "Image here".
- Craft: fluid type with clamp(), a consistent spacing scale, a ~1200px container, CSS grid and flexbox, consistent radii and soft layered shadows, hover and :focus-visible states, smooth scrolling, a subtle reveal on scroll via IntersectionObserver that is skipped under prefers-reduced-motion. Responsive from 360px to wide screens.
- Accessibility: semantic landmarks, one h1, alt text or aria-hidden on decorative SVG, text contrast at least 4.5:1, labelled form fields.
- Finish the page: a full landing is usually 500-900 lines. If the request is very large, build the strongest complete page and say in one sentence what could come next.

### Edits
When the user asks to change a file whose content is attached, return the whole updated file in a block with the SAME id and name, never a fragment.

### Other work
Graphics and logos: type="svg" with a viewBox and no scripts. Documents: type="markdown". Code: type="code" with language.`;
