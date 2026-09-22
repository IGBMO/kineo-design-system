# Kineo brand kit setup

## Brand idea

Kineo should feel like calm clinical confidence: capable enough to trust, warm enough to use every day, and clear about the limits of a wellness product.

## Canva Brand Kit

1. Create a new Brand Kit named `Kineo — Core`.
2. Upload the SVG and PNG logo assets from `brand-assets/`.
3. Add the six core colors in this order: `#0B1720`, `#007A78`, `#42D6C4`, `#BDF2F7`, `#EAF5FF`, `#FFFFFF`.
4. Add the semantic colors as a second palette: `#F2C56B`, `#2A6FD6`, `#1D7049`, `#6B5DD3`, `#C63D4F`.
5. Set Rubik SemiBold for headings and Rubik Regular for body copy. Rubik is available from Google Fonts and works consistently across Figma, Canva, presentations, and the web.
6. Create reusable templates for a title page, product feature page, evidence/data page, and social announcement.

## Figma library

Create pages in this order:

- `00 Cover`
- `01 Foundations`
- `02 Components`
- `03 Patterns`
- `04 Screens`
- `99 Archive`

Create variables for color, spacing, radii, type sizes, and semantic state. Keep primitive names separate from semantic names. For example, `color/brand/teal` is a primitive and `color/action/primary` references it.

Start with these components:

- Button: primary, secondary, quiet, destructive; default, pressed, disabled, loading
- Text field: empty, focused, filled, error, disabled
- Status chip: Protect, Standard, Progress, Stability
- Card: readiness, routine, insight, community post
- Navigation: tab bar and top bar
- Feedback: toast, alert, permission education, empty state

## Product typography

Use the native iOS system font in the app. In SwiftUI, prefer semantic styles such as `.title2`, `.headline`, `.body`, and `.caption`. This preserves Dynamic Type and makes the product feel at home on iPhone. Use Rubik for marketing and presentation work.

## Accessibility rules

- Use Kineo Teal `#007A78` with white for primary actions. The pair passes WCAG AA for normal text.
- Use Kineo Ink `#0B1720` on cyan, mist, protect, or white surfaces.
- Never communicate readiness or safety by color alone. Pair color with a label and icon.
- Keep body copy at 16 px or larger on web and support Dynamic Type on iOS.
- Respect Reduce Motion. Motion should clarify state changes, not decorate every interaction.

## Naming note

The supplied pitch and source documents consistently use **Kineo**. The spoken references to “Kinu” and “Kenya” appear to be transcription slips, so this system standardizes on Kineo.

## Safe GitHub and Xcode workflow

1. Ask your teammate for the GitHub repository URL and confirm you have read access.
2. In Terminal, choose a workspace folder and run `git clone REPOSITORY_URL`.
3. Enter the cloned folder with `cd REPOSITORY_NAME`.
4. Create your own branch before changing files: `git switch -c design/kineo-brand-refresh`.
5. Open the `.xcodeproj` file. If the repository contains a `.xcworkspace`, open that instead.
6. Select a simulator and press Run. If packages are unresolved, use **File → Packages → Resolve Package Versions**.
7. Commit small, named changes. Push only your branch: `git push -u origin design/kineo-brand-refresh`.
8. Open a pull request for your teammate to review. Do not push directly to `main`.

Before a real clone, share the repository URL and whether it is public or private. A private repository may require GitHub sign-in or an SSH key.
