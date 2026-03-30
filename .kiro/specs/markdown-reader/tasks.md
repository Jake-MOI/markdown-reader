# Implementation Plan: Markdown Reader

## Overview

Build a stateless React app (Vite + TypeScript) that renders drag-and-dropped Markdown files using react-markdown with remark-gfm, rehype-highlight, and rehype-sanitize. Implementation proceeds bottom-up: utilities first, then components, then wiring and integration.

## Tasks

- [x] 1. Set up project structure and install dependencies
  - Initialize Vite + React + TypeScript project (if not already scaffolded)
  - Install runtime dependencies: `react-markdown`, `remark-gfm`, `rehype-highlight`, `rehype-sanitize`, `highlight.js`
  - Install dev dependencies: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `fast-check`
  - Configure Vitest in `vite.config.ts` with jsdom environment
  - Set Vite `base` config to support GitHub Pages subdirectory path (e.g., `./`)
  - Create directory structure: `src/utils/`, `src/components/`
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 2. Implement utility functions and their tests
  - [x] 2.1 Implement `hasMarkdownExtension` and `validateFile` in `src/utils/validation.ts`
    - `hasMarkdownExtension(filename: string): boolean` — returns true for `.md` / `.markdown` (case-insensitive)
    - `validateFile(file: File): ValidationResult` — checks extension, returns warning for files > 5MB
    - Define `ValidationResult` interface and constants (`ACCEPTED_EXTENSIONS`, `MAX_RECOMMENDED_SIZE`)
    - _Requirements: 1.3, 1.4, 5.3_

  - [ ]* 2.2 Write property test: Markdown extension validation
    - **Property 1: Markdown extension validation**
    - For any filename, `hasMarkdownExtension` returns true iff it ends with `.md` or `.markdown` (case-insensitive)
    - **Validates: Requirements 1.4**

  - [ ]* 2.3 Write property test: Large file warning with continued processing
    - **Property 8: Large file warning with continued processing**
    - For any file > 5MB with valid extension, `validateFile` returns `valid: true` with a warning; for ≤ 5MB with valid extension, returns `valid: true` with no warning
    - **Validates: Requirements 5.3**

  - [x] 2.4 Implement `readFileAsText` in `src/utils/validation.ts`
    - `readFileAsText(file: File): Promise<string>` — wraps FileReader.readAsText with UTF-8 encoding
    - Rejects on FileReader error
    - _Requirements: 1.3_

  - [ ]* 2.5 Write property test: File content round-trip
    - **Property 3: File content round-trip**
    - For any valid UTF-8 string, creating a File blob and reading it back via `readFileAsText` produces the original string
    - **Validates: Requirements 1.3**

- [x] 3. Checkpoint
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Implement components
  - [x] 4.1 Implement `ErrorBanner` component in `src/components/ErrorBanner.tsx`
    - Accepts `message: string` prop, renders an inline error/warning banner
    - _Requirements: 1.4, 5.3_

  - [ ]* 4.2 Write unit tests for `ErrorBanner`
    - Verify it renders the provided message text
    - _Requirements: 1.4_

  - [x] 4.3 Implement `MarkdownRenderer` component in `src/components/MarkdownRenderer.tsx`
    - Accepts `content: string` prop
    - Configures `react-markdown` with `remark-gfm`, `rehype-highlight`, `rehype-sanitize` pipeline
    - Custom link component: sets `target="_blank"` and `rel="noopener noreferrer"` on all anchors
    - Custom image component: detects relative paths (not `http://` or `https://`) and renders a placeholder
    - Wraps content in a container with max-width 800px, centered, readable typography
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.1_

  - [ ]* 4.4 Write property test: Links open in new tab
    - **Property 5: Links open in new tab**
    - For any markdown containing links, every rendered anchor has `target="_blank"` and `rel` containing `noopener`
    - **Validates: Requirements 2.3**

  - [ ]* 4.5 Write property test: Relative images show placeholder
    - **Property 6: Relative images show placeholder**
    - For any markdown with relative image paths, rendered output shows a placeholder instead of a broken image
    - **Validates: Requirements 2.4**

  - [ ]* 4.6 Write property test: HTML sanitization strips dangerous content
    - **Property 7: HTML sanitization strips dangerous content**
    - For any markdown containing `<script>`, event handler attributes, or `javascript:` URLs, rendered output contains none of these
    - **Validates: Requirements 2.5**

  - [ ]* 4.7 Write property test: Code blocks receive syntax highlighting markup
    - **Property 9: Code blocks receive syntax highlighting markup**
    - For any markdown with a fenced code block with a language info string, rendered output contains elements with `hljs` CSS classes
    - **Validates: Requirements 2.2**

  - [ ]* 4.8 Write property test: CommonMark elements produce corresponding HTML
    - **Property 10: CommonMark elements produce corresponding HTML**
    - For any markdown with headings or list items, rendered output contains the expected HTML elements (`h1`, `ul`, `li`, etc.)
    - **Validates: Requirements 2.1**

  - [x] 4.9 Implement `DropZone` component in `src/components/DropZone.tsx`
    - Accepts `onFileLoaded`, `onError`, `hasContent` props
    - Handles `onDragOver`, `onDragEnter`, `onDragLeave`, `onDrop` events
    - On drop: takes first file, validates via `validateFile`, reads via `readFileAsText`
    - Shows drag-over visual indicator via local state
    - When `hasContent` is false: renders full-page drop zone with instructional text
    - When `hasContent` is true: renders as an overlay target for replacing content
    - Ignores non-file drag items (checks `dataTransfer.files.length`)
    - Shows size warning for files > 5MB via `onError` (or inline)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 3.3, 5.3_

  - [ ]* 4.10 Write property test: First-file selection
    - **Property 2: First-file selection**
    - For any list of files with length ≥ 1, the drop handler processes exactly the first file
    - **Validates: Requirements 1.5**

  - [ ]* 4.11 Write unit tests for `DropZone`
    - Test instructional text renders when no content
    - Test drag-over visual indicator appears
    - Test error callback fires for non-markdown files
    - _Requirements: 1.1, 1.2, 1.4, 3.3_

- [x] 5. Checkpoint
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Wire up App and add styles
  - [x] 6.1 Implement `App` component in `src/App.tsx`
    - Manages `markdown: string | null` and `error: string | null` state via `useState`
    - Renders `DropZone` (always mounted for re-drop support)
    - Conditionally renders `ErrorBanner` when `error` is non-null
    - Conditionally renders `MarkdownRenderer` when `markdown` is non-null
    - Clears error when a new valid file is loaded
    - No localStorage, sessionStorage, IndexedDB, or cookies usage
    - _Requirements: 1.6, 3.3, 4.1, 4.2, 4.3_

  - [ ]* 6.2 Write property test: New file replaces previous content
    - **Property 4: New file replaces previous content**
    - For any two distinct markdown strings A and B, loading A then B results in state equal to B
    - **Validates: Requirements 1.6**

  - [ ]* 6.3 Write integration tests for `App`
    - Test initial state shows drop zone, no rendered content
    - Test dropping a valid file renders markdown
    - Test dropping an invalid file shows error
    - Test dropping a new file replaces previous content
    - _Requirements: 1.6, 3.3, 4.3_

  - [x] 6.4 Add global styles
    - Readable typography scale, appropriate line height
    - Light color scheme with WCAG 2.1 AA contrast ratios
    - Max content width 800px, centered
    - Responsive layout for 320px–1920px viewports
    - Import a highlight.js theme CSS for code block styling
    - _Requirements: 3.1, 3.2, 3.4_

- [x] 7. Build configuration and deployment readiness
  - Verify `vite build` produces static assets (HTML, CSS, JS) with no server-side dependencies
  - Confirm `base` config in `vite.config.ts` supports GitHub Pages subdirectory paths
  - Verify production build works when served from a subdirectory
  - _Requirements: 6.1, 6.2, 6.3_

- [ ] 8. Final checkpoint
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties from the design document
- Checkpoints ensure incremental validation between major phases
