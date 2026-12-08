---
"@ventostack/file-parser": minor
---

Generated Markdown now carries page-attribution markers so LLM citations can trace text back to its source page. Each page of a PDF and each slide of a PPTX/PPT/ODP presentation is prefixed with an HTML comment before its content, including the first page: `<!-- @source page=1 -->`.

- PDF: the pdf-engine emits the marker at every page transition, including pages that contain only tables or images.
- Presentations (PPTX, PPT, ODP): one marker per slide, numbered by deck position; slides that render no content still carry their marker.
- Flow documents (docx, odt, rtf, epub, html, sheets, csv) have no page concept and are unchanged.

The marker is unconditional and requires no new option.
