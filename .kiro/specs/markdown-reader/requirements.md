# Requirements Document

## Introduction

A lightweight, read-only React web application for rendering Markdown files. Users drag and drop a `.md` file onto the page, and the app renders it with clean typography and syntax highlighting. The app is stateless — nothing is stored, and a fresh file must be dragged each time. Hosted on GitHub Pages as a static site.

## Glossary

- **App**: The React single-page application that serves as the Markdown reader
- **Canvas**: The main content area of the App where rendered Markdown is displayed
- **Drop_Zone**: The interactive area of the App that accepts dragged files
- **Renderer**: The component responsible for converting raw Markdown text into styled HTML
- **File_Reader**: The browser FileReader API wrapper that reads the contents of a dropped file

## Requirements

### Requirement 1: Drag and Drop File Input

**User Story:** As a user, I want to drag and drop a Markdown file onto the page, so that I can view its rendered contents without any file picker dialogs.

#### Acceptance Criteria

1. THE Drop_Zone SHALL accept files dragged from the user's operating system file explorer
2. WHEN a file is dragged over the Drop_Zone, THE App SHALL display a visual indicator that the area is ready to receive a drop
3. WHEN a single `.md` or `.markdown` file is dropped onto the Drop_Zone, THE File_Reader SHALL read the file contents as UTF-8 text
4. IF a dropped file does not have a `.md` or `.markdown` extension, THEN THE App SHALL display an inline error message stating the accepted file types
5. IF multiple files are dropped simultaneously, THEN THE App SHALL process only the first file and ignore the rest
6. WHEN a new file is dropped while rendered content is already displayed, THE Renderer SHALL replace the existing content with the new file's rendered output

### Requirement 2: Markdown Rendering

**User Story:** As a user, I want my Markdown file rendered with proper formatting, so that I can read it comfortably with headings, lists, code blocks, and other standard Markdown elements.

#### Acceptance Criteria

1. WHEN Markdown text is provided, THE Renderer SHALL convert it to styled HTML supporting CommonMark specification elements including headings, paragraphs, bold, italic, links, images, blockquotes, ordered lists, unordered lists, horizontal rules, and inline code
2. WHEN Markdown text contains fenced code blocks, THE Renderer SHALL apply syntax highlighting with language detection based on the info string
3. WHEN Markdown text contains links, THE Renderer SHALL open all links in a new browser tab
4. WHEN Markdown text contains images with relative paths, THE App SHALL display a placeholder indicating the image cannot be loaded
5. THE Renderer SHALL sanitize all HTML embedded in the Markdown to prevent cross-site scripting

### Requirement 3: Visual Presentation

**User Story:** As a user, I want the rendered Markdown to look clean and readable, so that I have a pleasant reading experience similar to GitHub's Markdown preview.

#### Acceptance Criteria

1. THE App SHALL display rendered Markdown with a readable typography scale, appropriate line height, and constrained content width (max 800px centered)
2. THE App SHALL use a light color scheme with sufficient contrast ratios meeting WCAG 2.1 AA standards
3. WHEN no file has been dropped, THE App SHALL display the Drop_Zone with instructional text guiding the user to drag and drop a Markdown file
4. THE App SHALL be responsive and render correctly on viewport widths from 320px to 1920px

### Requirement 4: Stateless Operation

**User Story:** As a user, I want the app to have no persistence, so that my files remain private and are never stored anywhere.

#### Acceptance Criteria

1. THE App SHALL process Markdown files entirely in the browser without sending file contents to any server
2. THE App SHALL not use localStorage, sessionStorage, IndexedDB, or cookies to persist file contents
3. WHEN the browser page is refreshed, THE App SHALL return to the initial Drop_Zone state with no previously rendered content

### Requirement 5: Performance

**User Story:** As a user, I want the app to load and render files quickly, so that I can read my Markdown without waiting.

#### Acceptance Criteria

1. THE App SHALL render a dropped Markdown file of up to 1MB within 500ms of the drop event
2. THE App SHALL produce a production build with a total JavaScript bundle size under 300KB gzipped
3. IF a dropped file exceeds 5MB, THEN THE App SHALL display a warning message and still attempt to render the file

### Requirement 6: GitHub Pages Deployment

**User Story:** As a developer, I want the app deployable to GitHub Pages, so that it can be hosted for free with no backend infrastructure.

#### Acceptance Criteria

1. THE App SHALL be buildable as a set of static assets (HTML, CSS, JS) with no server-side runtime dependency
2. THE App SHALL include a build configuration that outputs assets compatible with GitHub Pages hosting
3. THE App SHALL function correctly when served from a GitHub Pages subdirectory path (e.g., `/repo-name/`)
