# Design Document: Markdown Reader

## Overview

The Markdown Reader is a single-page React application that renders Markdown files dropped onto the browser window. It is entirely client-side — no backend, no persistence, no network calls after initial page load. The user drags a `.md` file onto a drop zone, the app reads it via the browser FileReader API, converts it to sanitized HTML with syntax-highlighted code blocks, and displays it in a clean, GitHub-style layout.

The app is built with Vite + React (TypeScript), uses `react-markdown` with remark/rehype plugins for rendering, and deploys as static assets to GitHub Pages.

### Key Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Build tool | Vite | Fast builds, small output, native ESM, excellent React support |
| Markdown engine | `react-markdown` | React-native rendering, plugin ecosystem (remark/rehype), no `dangerouslySetInnerHTML` |
| Syntax highlighting | `rehype-highlight` + `highlight.js` | Lightweight, supports language auto-detection via info strings, tree-shakeable |
| HTML sanitization | `rehype-sanitize` | Integrates directly into the rehype pipeline, uses GitHub's sanitization schema |
| Styling | CSS Modules or plain CSS | No runtime CSS-in-JS overhead, keeps bundle small |
| Testing | Vitest + fast-check | Vitest for unit tests, fast-check for property-based tests |

## Architecture

The app follows a simple unidirectional data flow. There is no global state management library — React's `useState` is sufficient for the two pieces of state: the raw markdown string and any error message.

```mermaid
flowchart TD
    A[User drops file] --> B[DropZone component]
    B --> C{Validate file}
    C -->|Invalid extension| D[Show error message]
    C -->|Valid .md/.markdown| E[FileReader reads as UTF-8]
    E --> F[Store raw markdown in state]
    F --> G[MarkdownRenderer component]
    G --> H[react-markdown + remark + rehype pipeline]
    H --> I[Rendered HTML in Canvas]
    
    J[User drops new file] --> B
    K[Page refresh] --> L[Initial DropZone state]
```

### Rendering Pipeline

```mermaid
flowchart LR
    A[Raw Markdown string] --> B[react-markdown]
    B --> C[remark-gfm]
    C --> D[rehype-highlight]
    D --> E[rehype-sanitize]
    E --> F[Custom components: links, images]
    F --> G[Rendered React elements]
```

The pipeline order matters: `rehype-highlight` runs before `rehype-sanitize` so that the highlight markup is preserved while any user-injected HTML is stripped.

## Components and Interfaces

### Component Tree

```
App
├── DropZone          (visible when no markdown loaded, or as overlay)
├── ErrorBanner       (conditionally rendered on validation errors)
└── MarkdownRenderer  (visible when markdown is loaded)
    └── react-markdown
        ├── Custom link component (target="_blank", rel="noopener noreferrer")
        └── Custom image component (placeholder for broken/relative images)
```

### Component Interfaces

#### `App`
Root component. Owns the application state.

```typescript
// State
interface AppState {
  markdown: string | null;  // raw markdown text, null = nothing loaded
  error: string | null;     // validation error message, null = no error
}
```

#### `DropZone`
Handles drag-and-drop events, validates the file, reads contents.

```typescript
interface DropZoneProps {
  onFileLoaded: (content: string) => void;
  onError: (message: string) => void;
  hasContent: boolean; // controls whether to show as full-page or overlay
}
```

Key behaviors:
- Listens to `onDragOver`, `onDragEnter`, `onDragLeave`, `onDrop` events
- On drop: validates extension (`.md` or `.markdown`), takes first file if multiple
- Reads file via `FileReader.readAsText()` with UTF-8 encoding
- Shows size warning for files > 5MB but still proceeds
- Displays drag-over visual indicator via local state

#### `ErrorBanner`
Displays inline error messages.

```typescript
interface ErrorBannerProps {
  message: string;
}
```

#### `MarkdownRenderer`
Wraps `react-markdown` with the configured plugin pipeline.

```typescript
interface MarkdownRendererProps {
  content: string;
}
```

### Utility Functions

```typescript
// File validation
function validateFile(file: File): { valid: boolean; error?: string };

// Accepted extensions check
function hasMarkdownExtension(filename: string): boolean;

// File reading
function readFileAsText(file: File): Promise<string>;
```

## Data Models

This app has minimal data. There are no persisted models, no API payloads, no database schemas.

### Runtime State

```typescript
// The only application-level state
interface AppState {
  markdown: string | null;
  error: string | null;
}
```

### File Validation Result

```typescript
interface ValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;  // e.g., "File exceeds 5MB, rendering may be slow"
}
```

### Constants

```typescript
const ACCEPTED_EXTENSIONS = ['.md', '.markdown'];
const MAX_RECOMMENDED_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_CONTENT_WIDTH = 800; // px
```

No data is serialized, stored, or transmitted. The markdown string lives in React state and is discarded on page refresh.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Markdown extension validation

*For any* filename string, `hasMarkdownExtension` should return `true` if and only if the filename ends with `.md` or `.markdown` (case-insensitive), and `false` for all other extensions.

**Validates: Requirements 1.4**

### Property 2: First-file selection

*For any* list of files with length ≥ 1, the drop handler should process exactly the first file in the list and ignore all subsequent files.

**Validates: Requirements 1.5**

### Property 3: File content round-trip

*For any* valid UTF-8 string, creating a File blob from that string and reading it back via `readFileAsText` should produce the original string.

**Validates: Requirements 1.3**

### Property 4: New file replaces previous content

*For any* two distinct markdown strings A and B, if A is loaded into state and then B is loaded, the current state should equal B with no trace of A.

**Validates: Requirements 1.6**

### Property 5: Links open in new tab

*For any* markdown string containing one or more links, every rendered anchor element should have `target="_blank"` and `rel` containing `noopener`.

**Validates: Requirements 2.3**

### Property 6: Relative images show placeholder

*For any* markdown string containing image references with relative paths (not starting with `http://` or `https://`), the rendered output should display a placeholder element instead of a broken image.

**Validates: Requirements 2.4**

### Property 7: HTML sanitization strips dangerous content

*For any* markdown string containing embedded `<script>` tags, `onerror`/`onclick` event handler attributes, or `javascript:` URLs, the rendered HTML output should contain none of these dangerous elements.

**Validates: Requirements 2.5**

### Property 8: Large file warning with continued processing

*For any* file with size exceeding 5MB, `validateFile` should return `valid: true` with a non-empty `warning` string. For any file with size ≤ 5MB and a valid extension, `validateFile` should return `valid: true` with no warning.

**Validates: Requirements 5.3**

### Property 9: Code blocks receive syntax highlighting markup

*For any* markdown string containing a fenced code block with a language info string (e.g., ` ```js `), the rendered output should contain elements with highlight.js CSS class names (e.g., `hljs`).

**Validates: Requirements 2.2**

### Property 10: CommonMark elements produce corresponding HTML

*For any* markdown string containing a heading (e.g., `# text`), the rendered output should contain an `<h1>` element. *For any* markdown string containing a bulleted list item (e.g., `- item`), the rendered output should contain `<ul>` and `<li>` elements. This generalizes: each CommonMark construct should map to its expected HTML element.

**Validates: Requirements 2.1**

## Error Handling

### File Validation Errors

| Condition | Behavior | User-Facing Message |
|---|---|---|
| Non-markdown extension | Reject file, show error | "Only .md and .markdown files are accepted." |
| File > 5MB | Accept with warning | "This file is large (>5MB). Rendering may take a moment." |
| FileReader failure | Show error | "Could not read the file. Please try again." |
| Empty file | Accept, render empty canvas | (no error — just blank content area) |

### Rendering Errors

- If `react-markdown` throws during rendering, catch with an error boundary and display a fallback message: "Something went wrong rendering this file."
- Malformed markdown is not an error — CommonMark parsers are lenient and will produce output for any input string.

### Drag-and-Drop Edge Cases

- Dragging non-file items (text, URLs) onto the drop zone: ignore silently (check `dataTransfer.files.length`).
- Browser compatibility: the app targets modern evergreen browsers (Chrome, Firefox, Safari, Edge). No IE11 support.

## Testing Strategy

### Testing Stack

- **Unit & integration tests**: Vitest + React Testing Library
- **Property-based tests**: fast-check (via Vitest)
- **Test runner**: Vitest with `--run` flag for CI (no watch mode)

### Unit Tests

Unit tests cover specific examples, edge cases, and integration points:

- `hasMarkdownExtension`: specific filenames like `"readme.md"`, `"doc.markdown"`, `"file.txt"`, `"file.MD"`, `""`, `".md"`
- `validateFile`: specific file sizes at boundaries (exactly 5MB, 5MB + 1 byte)
- `DropZone` component: renders instructional text when no content, shows drag-over indicator
- `MarkdownRenderer`: renders a known markdown string and snapshot-tests the output
- `ErrorBanner`: renders the provided message
- Initial app state: no storage APIs called, drop zone visible
- Page refresh returns to initial state (no persisted content)

### Property-Based Tests

Each property test runs a minimum of 100 iterations using fast-check. Each test is tagged with a comment referencing its design property.

```
// Feature: markdown-reader, Property 1: Markdown extension validation
// Feature: markdown-reader, Property 2: First-file selection
// Feature: markdown-reader, Property 3: File content round-trip
// Feature: markdown-reader, Property 4: New file replaces previous content
// Feature: markdown-reader, Property 5: Links open in new tab
// Feature: markdown-reader, Property 6: Relative images show placeholder
// Feature: markdown-reader, Property 7: HTML sanitization strips dangerous content
// Feature: markdown-reader, Property 8: Large file warning with continued processing
// Feature: markdown-reader, Property 9: Code blocks receive syntax highlighting markup
// Feature: markdown-reader, Property 10: CommonMark elements produce corresponding HTML
```

### Test Organization

```
src/
├── utils/
│   ├── validation.ts
│   └── validation.test.ts          # Unit + property tests for file validation
├── components/
│   ├── DropZone.tsx
│   ├── DropZone.test.tsx            # Unit tests for drop zone behavior
│   ├── MarkdownRenderer.tsx
│   ├── MarkdownRenderer.test.tsx    # Unit + property tests for rendering
│   ├── ErrorBanner.tsx
│   └── ErrorBanner.test.tsx         # Unit tests
├── App.tsx
└── App.test.tsx                     # Integration tests for state management
```

### What Is NOT Tested

- Visual appearance (typography, colors, responsive layout) — these are verified by manual review
- Performance benchmarks (500ms render time) — verified in CI with lighthouse or manual profiling
- Bundle size (300KB gzipped) — verified by build script / CI check
- GitHub Pages deployment — verified by deployment pipeline
