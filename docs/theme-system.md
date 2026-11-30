# Theme system

`theme-tokens.css` is the palette source. Each of the ten combinations (five color modes, light/dark) defines semantic roles: page, surface, raised surface, text, muted text, borders, accent, text on accent, hover, focus and scrollbar colors. New components should use these roles rather than introduce palette-specific colors.

`theme-components.css` connects shared public components to those roles. Component stylesheets retain layout, spacing and typography. Palette changes belong in the token file; do not add light-mode or color-mode patches to individual components.

Admin workspace styles also consume these roles directly. `theme-admin.css` connects shared admin interaction states, dialogs, navigation and charts. Derived chart roles live in `theme-tokens.css`; the activity chart also distinguishes series with solid/dashed lines. The admin sidebar exposes the same accessibility panel, so palette changes apply immediately and persist through refresh and navigation back to the library. Only the sidebar/navigation scrollbars are hidden; their contents remain scrollable.

Example: use `background: var(--theme-raised)` and `color: var(--theme-ink)` for a control; use `--theme-hover` and `--theme-on-hover` together for its hover state. Use `--theme-accent` with `--theme-on-accent` for filled actions. Artwork overlays use a distinct readable image-accent role because the artwork remains dark in light mode.

The existing `vera-accessibility` preference is preserved. The shell applies the selected theme immediately after settings change, and the document receives the same theme/mode attributes so the loading screen uses the shared palette before the app loads.

Browser coverage includes all ten combinations for the accessibility panel, native select, text-size controls, input text contrast and hover states, plus refresh persistence. These checks cover representative shared controls; they do not constitute a full assistive-technology audit.
