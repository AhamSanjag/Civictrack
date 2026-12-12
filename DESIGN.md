# CivicTrack Design System — Urban Cartography & Civic Atelier

Generated with **Google Stitch** (`projects/428164933594533946` · Design System `assets/13064373195877800348`) for **CivicTrack — Public Infrastructure Asset Monitoring & Maintenance Management**.

## 1. Aesthetic Direction
**Urban Cartography & Civic Atelier** blends architectural precision with approachable civic stewardship:
- **Dual-Surface Architectural Contrast**: Deep Harbor Obsidian (`#0A1C32` / `#081423`) overlaid with subtle blueprint coordinate grids (`.blueprint-grid`) and topographic contour rings (`.topo-contours`) powers the public hero, authentication story rail, and workspace command sidebar.
- **Warm Alabaster Workspace**: Warm Alabaster Paper (`#FAF9F4` / `#F5F4EF`) paired with crisp Porcelain (`#FFFFFF`) bento cards reduces visual fatigue across dense operational tables, GIS views, and multi-chart dashboards.
- **Cartographic Telemetry Details**: Pulsing spatial beacons, WGS84 datum/coordinate readouts, frosted-glass floating status cards, and monospace reference chips (`DEMO-AST-001`, `DEMO-CMP-001`, `DEMO-WO-001`).

### Stitch Reference Screens
| Screen | Stitch Screen ID | Dimensions | Purpose |
|---|---|---|---|
| **CivicTrack — Public Infrastructure Asset Monitoring & Care** | `56fa28fe6f99494389ddd05c962f1ce0` | 2560 × 5414 | Public Portal, Interactive Telemetry Hero & Bento Grid |
| **CivicTrack — Operations Command Dashboard** | `4a86cd0e1af24f668867c3a3f80ac225` | 2560 × 2858 | Administrator Workspace, KPI Bento & Budget Gauge |
| **CivicTrack — Public Asset Directory & GIS Map Explorer** | `c101c605f9214b0b886242347da46132` | 2560 × 2502 | Spatial Asset Inventory, Filter Bar & GIS Map |
| **CivicTrack — Complaint Review & Work Order Command Ledger** | `9af207afa4d14ff2ac75a73e305a2ab6` | 2560 × 2988 | 6-Stage Lifecycle Telemetry, Recessed Metadata & QR Specimen |
| **CivicTrack — Citizen Issue Reporting & Field Observation Studio** | `144cb17223694ed993439db45068a6fc` | 2560 × 3510 | Guided Observation Studio, Severity Cards & Evidence Dropzone |

---

## 2. Color Palette

### Core Surfaces & Ink
| Token | Hex | Role |
|---|---|---|
| `--surface` / `background` | `#FAF9F4` | Warm Alabaster workspace canvas |
| `--surface-low` / `surface-container-low` | `#F5F4EF` | Secondary section backgrounds & recessed metric tiles |
| `--surface-card` / `surface-container-lowest` | `#FFFFFF` | Primary Porcelain bento cards, tables, and form panels |
| `--surface-high` / `surface-container-high` | `#E9E8E3` | Subtle dividers, tracks, and neutral badges |
| `--obsidian` / `on-secondary-fixed` | `#0A1C32` | Deep Harbor Obsidian sidebar, hero canvas, and auth story panel |
| `--obsidian-deep` | `#061221` | Deepest cartographic shadow & map backdrop |
| `--ink` / `on-surface` | `#1B1C19` | Primary typographic ink |
| `--ink-muted` / `on-surface-variant` | `#3D4947` | Secondary body copy and table descriptions |
| `--outline` | `#6D7A77` | Accessible control borders and muted icons |
| `--outline-variant` | `#BCC9C6` | 1px architectural card hairlines (at 40%–60% opacity) |

### Brand & Semantic Accents
| Token | Light Surface Hex | Dark Surface / Container Hex | Usage |
|---|---|---|---|
| **Primary (Patina Verdigris)** | `#00685F` / `#008378` | `#6BD8CB` / `#89F5E7` | Primary CTAs, active nav accent, operational/resolved states |
| **Secondary (Cartographic Slate-Cobalt)** | `#374860` / `#4F5F78` | `#D0E1FF` / `#B7C7E5` | Asset inventory metrics, verified status, spatial tags |
| **Tertiary (Signal Amber)** | `#8D4B00` / `#B15F00` | `#FFDCC3` / `#FFB77D` | Pending verification, under-maintenance, inspection alerts |
| **Error (Terracotta Coral)** | `#BA1A1A` / `#93000A` | `#FFDAD6` | Critical severity alerts, damaged assets, validation errors |

---

## 3. Typography

Loaded via Google Fonts (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`):

| Scale Level | Font Family | Weight | Size | Line Height | Letter Spacing | Usage |
|---|---|---|---|---|---|---|
| `display-xl` | `Bricolage Grotesque` | `700–800` | `clamp(2.5rem, 4.8vw, 3.75rem)` | `1.06` | `-0.035em` | Hero & Auth story headlines |
| `headline-lg` | `Bricolage Grotesque` | `700` | `clamp(1.75rem, 3vw, 2.35rem)` | `1.14` | `-0.028em` | Landing section headers |
| `headline-md` | `Bricolage Grotesque` | `700` | `1.55rem` (`25px`) | `1.2` | `-0.025em` | Workspace page titles & KPI values |
| `title-card` | `Bricolage Grotesque` | `700` | `1.05rem` (`17px`) | `1.3` | `-0.015em` | Bento panel & card titles |
| `body-lg` | `Plus Jakarta Sans` | `400–500` | `1rem` (`16px`) | `1.68` | `0em` | Hero lead & editorial introductions |
| `body-md` | `Plus Jakarta Sans` | `400–500` | `0.875rem` (`14px`) | `1.6` | `0em` | Default UI copy, forms, and descriptions |
| `label-mono` | `JetBrains Mono` | `500–600` | `0.72rem` (`11.5px`) | `1.2` | `0.06em` | Asset/Complaint/Work-Order IDs, GPS coordinates, eyebrows |

---

## 4. Spacing & Layout Grid
- **Base Unit**: `4px` (`0.25rem`)
- **Workspace Shell**: Fixed `268px` left command rail (`aside.sidebar`) + fluid main workspace (`max-width: 1560px`, horizontal padding `32px` desktop / `16px` mobile).
- **Sticky Frosted Topbar**: `68px` height with `backdrop-filter: blur(14px)` over `rgba(250, 249, 244, 0.86)`.
- **Bento Grid Gaps**: `18px–20px` between KPI tiles and analytics panels; `96px` vertical section rhythm on public editorial pages.

---

## 5. Border Radius & Elevation
- **Bento Cards & Panels**: `14px` (`--radius-card`) with `1px solid rgba(188, 201, 198, 0.55)` border.
- **Buttons & Inputs**: `10px` (`--radius-control`) with tactile active press feedback (`transform: scale(0.985)`).
- **Reference Badges**: `7px` monospace code chips (`background: #F5F4EF`, `border: 1px solid rgba(188, 201, 198, 0.65)`).
- **Status / Severity / Condition Pills**: `9999px` full pill with inline `6px` semantic dot indicator.
- **Ambient Bento Shadow**: `0 1px 2px rgba(10, 28, 50, 0.04), 0 10px 28px -6px rgba(10, 28, 50, 0.055)`.

---

## 6. Component Styles & Surface Patterns
1. **Topographic & Blueprint Textures**:
   - `.topo-contours`: Radial contour rings (`rgba(107, 216, 203, 0.07)`) layered over Deep Harbor Obsidian heroes and CTAs.
   - `.blueprint-grid`: `28px × 28px` micro-grid (`rgba(107, 216, 203, 0.055)`) inside the command sidebar and dark map telemetry headers.
2. **Command Sidebar Navigation**:
   - Active link highlighted with `rgba(0, 131, 120, 0.28)` fill, `3px` left verdigris accent bar (`#6BD8CB`), and glowing `6px` status dot.
3. **Interactive Cartographic Cards & GIS Map**:
   - Custom pulsing condition markers (Operational `#008378`, Needs Inspection `#D97706`, Under Maintenance `#EA580C`, Damaged `#DC2626`) with clean porcelain Leaflet popups and frosted legend toolbar.
4. **Data Tables**:
   - Warm Alabaster header row (`#F5F4EF`), uppercase `JetBrains Mono` column headers, monospace clickable ID chips, and soft row hover state.
