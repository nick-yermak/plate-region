# PlateRegion — UI specification (Epic 2)

Living specification of `apps/web` screens and behaviour. UI issues of Epic 2 reference its sections by heading. How plates are parsed is defined by `plate-domain` and `docs/decisions.md`, not here.

## Goals

- Product: type or photograph a Polish plate and see where it is registered. Two audiences: someone who saw a plate on the street, and someone exploring how Polish plates work.
- Learning: NG-ZORRO, Signal Forms, charts, end-to-end testing techniques.
- Phone and desktop are equally important.

## Global

- UI library: NG-ZORRO with the Ant Design theme, adjusted through theme variables and global rules in `src/theme/` for WCAG AA contrast and the header design (D-28 and its Updates). Custom component styling only for the plate component, the plate input and the home Search button (see Components).
- Theme: follows the system setting; a toggle in the top bar overrides it (D-28).
- Links: text links are underlined in both themes; the logo, menus, tabs, links styled as buttons and the plate-style code tags are not (D-28 Update #192).
- Languages: Polish and English. Plural forms must be handled: Polish uses the CLDR categories one, few, many and other; English uses one and other.
- Navigation: a light top bar on every page (component background, a 1 px divider below, the Tablicomat logo — a plate with the word "TABLICOMAT" and a location pin — as the brand link to home); below 992 px (tablets and phones) its links collapse into a burger menu; on wider screens the menu is centred in the bar, with the brand at the left edge and the controls at the right edge. The bar holds the theme toggle and the language switch. Page content starts 24 px below the bar.
- Pages work from 320 px; there only the codes table may scroll sideways.
- No network: every lookup runs on-device against `plate-data` and `plate-domain`. No HTTP APIs in Epic 2; the app requests only its own static assets (fonts, i18n dictionaries).
- No search history: the collection is Epic 5.
- Zoneless: no `NgZone`, no dependency that requires zone.js.

## Pages

### Home — `/`

- Heading: "Decode a Polish plate" / "Rozszyfruj polską tablicę" (D-53 Update #115).
- The heading, the plate input with a square icon Search button beside it and the hint under them, centred horizontally and vertically (D-53 Update #115).
- Photo (Epic 4, #92): a photo button that starts recognition and opens the result page; on phones it is the primary action, placed before Search. Home has no photo control in Epic 2 (D-53 Update #92).
- Search runs on Enter or the Search button, not on every keystroke.
- Every input except an empty one or one with characters not allowed on Polish plates navigates to the result page; those two stay errors under the plate (D-52 Update #115).
- No map on home for now; a map on home is a Backlog follow-up (#148, D-53 Update #146).

### Result — `/plate/:plate`

- The URL holds the plate, so the page can be shared.
- The `h1` names the county with `countyHeading` (seat-based; Warsaw may include a single district; D-54 Names Update #169); the reading's County row keeps the act name.
- Shows: the plate on a car (D-54); the reading — voivodeship, county, district and plate type, or two readings when the characters allow both (D-54); a button that opens the voivodeship map in a dialog (D-54 Update #161, D-61 Update #161); a link to the voivodeship page at the matching code (D-54 Update #141); a card with the voivodeship and every main code as a plate-style tag named by `countyHeading` (capitals, then other cities with powiat rights, then land counties; one tag per county with its main code, linking to the voivodeship page `#CODE`, over a faint map of Poland centred on the voivodeship, D-54 Update #176); and the map of Poland with the voivodeship tinted and clickable, the county ringed, and the 18 capitals marked, labelled "Seat (CODE)" like the county (D-64 Update #161, Update #205).
- For m.st. Warszawa with a five-character vehicle part, a District row (or Possible districts) follows the powiat; the names come from unofficial data (D-57).
- Image: an SVG car with the plate drawn in its plate area. For a complete code without a number the car shows the code's example plate with the caption "Przykładowa tablica" / "Example plate" (D-54 Update #193). From Epic 4 (#92), a photo taken or uploaded in this session replaces the car until reload; a shared link always shows the SVG car: photos never leave the device (D-04 Update #92).
- Layout: cards (D-67). The shell caps header and content at 1440 px (D-50 Update #175). From 1200 px two columns, 6:5: a full-width `h1` over both, the map card on the left and the car card with the voivodeship card on the right (D-54 Update #175); at 1200 the map keeps its natural height and the right column is longer; from 1280 px (and W_sbs) the voivodeship card stretches when the map is taller so resolved and candidates end level (D-54 Update #176). DOM and tab order at every width: heading → map → car → voivodeship. In a message state the car card comes before the map card in the DOM, so below 1200 px the map is last; from 1200 px the columns are the same (D-54 Update #196). Below 1200 px one column of at most 40rem in that same order. In the car card the reading sits beside the car (reading left, car right, 24 px gap) once the card is 28.25rem wide, else above it with a 16 px gap; the car is at most 220 px at every width and centred when stacked. Below 768 px the map keeps its 328 px width at 360 px. The car card's actions (the map button, then the codes link) are one row under the reading and the car, spanning both when side by side; in English one line at 1199 px and from about 1283 px, wrapped between buttons at W_sbs (1221 px) and at 360 px; with two readings each reading keeps its codes link and the row holds only the map button (D-54 Update #179).
- Map of Poland: at most 650 px wide and centred in its card (D-54 Update #167). In a message state it is static: the voivodeship borders and the 18 capitals, no highlight and no subtitle (D-64 Update #196).
- Covers every `ParseResult` variant, including service and military plates (a heading per series, D-54), unknown codes (`not-in-registry`), ambiguous readings and invalid input.
- A short code or an incomplete plate with candidates (`candidatesFor`) shows them under the car: the answer county as the heading when a county's code equals the whole normalised input, otherwise the voivodeship and a counted list of every county (D-54 Update #115). When there is no answer and exactly one county, the page shows that county as a reading with an incomplete-plate note and no plate type row (D-54 Update #166).

### Voivodeship — `/registry/:slug`

- One page per voivodeship (16); any other slug shows a not-found message with a link home (D-58).
- URL: the slug is the ASCII form of the Polish name (`mazowieckie`, `slaskie`, `warminsko-mazurskie`). Not by letter: some voivodeships have two letters. Old `/voivodeship/:slug` links redirect here with their query and fragment (D-58 Update #191).
- Heading: the voivodeship name, then its letters and the counts of counties and codes.
- Tabs (`nz-tabs`) link "All" (the registry, D-68) and all 16 voivodeships; the current one is selected. Query parameters do not change the selected tab (D-68 Update #191).
- A map button in every table row, after the county name, opens the voivodeship map dialog of the result page with the row's county filled; a Warsaw row opens the district map with its districts filled. The dialog's table link closes it and moves to the row of the picked county (D-58 Update #150).
- An `nz-table` with one row per county: the county, its codes and an example plate of its first code shown with the plate component; m.st. Warszawa has a row per district group (D-57); the same code always shows the same plate (D-44 Update #93).
- Each code is a link to its result page and an anchor (`#DW`); the result page links to the plate's own code, and the page opens scrolled to the row holding it, highlighted.

### Registry — `/registry`

- The "All" tab of the voivodeship tabs: the codes table over all 689 codes, one row per county as on the voivodeship page, without map buttons (D-68).
- The tabs filter by voivodeship; a search field finds rows by county, seat, Warsaw district or code, and keeps the query in the URL (`?q=`). The counts of counties and codes follow the search.
- No sorting and no pagination (D-68).

### Charts — `/charts`

- Two bar charts with one bar per voivodeship: the number of county codes, and the share of two-character and three-character codes. Each is sorted by its own value.
- A tooltip shows the counts. The table below has the same data; it stays when a chart fails to load.
- The charts are side by side from 992 px and stacked below. Chart data comes from pure functions in `plate-domain` (D-29).

### About — `/about`

- Five cards: the project, how to read a plate, sources, technology and fonts. From 992 px they form two columns of equal height: the project, the guide and technology on the left, sources and fonts on the right; below 992 px they are one column in this order (D-69).
- The plate guide explains one ordinary plate, `KR 12345`, and lists the other kinds of plates; its rules come from `docs/pl-plate-rules.md`.
- Sources: the act and its amendments from the registry provenance with the legal-state date, the acts on service and military plates, the map attribution of D-63, the county-seat list (D-65) and the unofficial sources of Warsaw districts (D-57).
- Fonts link to the licence files shipped with the app.

## Components

- Plate: read-only; renders a plate in the style of a real Polish plate (blue PL strip, plate font). Used on the result page over the SVG car, on the voivodeship page and in the registry table.
- Plate input: the editable variant of the plate component, used on the home page.
- Map: SVG county map of one voivodeship, or of Warsaw with its 18 districts, drawn from bundled geometry (D-60) with no requests beyond the app's own chunks; areas filled per result, a label where the code fits, and a tooltip with the county, its codes and a link to its row (D-61). The map of Poland (D-62) uses the same component without county interaction: faint county lines, the voivodeship outlines, the voivodeship tinted as one button that opens the dialog, the powiat filled and ringed, and "Seat (CODE)" labels with markers for the 18 capitals (D-64 Update #161). Dots, rings and capital markers stand at the seat towns; a land county seated in a city county shows its code without a dot, and a capital next to the ring is a small solid dot (D-61 and D-64 Update #205).

## Testing

- Unit tests (Vitest) and end-to-end tests (Playwright) are acceptance criteria of every UI issue, not separate tasks.
- End-to-end techniques to cover: user journeys (search → result → voivodeship), mobile emulation and several screen sizes, photo upload and camera input (Epic 4), visual regression with screenshots.
- Visual regression baselines are taken and compared in one environment, the Playwright Docker image, both locally and in CI: screenshots differ between operating systems. Pages, commands and tolerance: D-70.
