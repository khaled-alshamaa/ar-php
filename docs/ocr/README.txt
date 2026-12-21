Arabic single-line OCR | Waraqa INT8 • Microsoft ONNX Runtime Web 1.23.2

Scope and redistribution
Original browser integration in index.html and licenses.html is available under
GNU LGPL version 3 or later OR Waqf Public License 2.0, at your choice.
See LGPL-3.txt, GPL-3.txt and LICENSE-WAQF.txt. Editable HTML, CSS and JS are
provided directly. Third-party assets and any upstream-derived material retain
their own terms. No dual licensing of those assets is implied.

Changes to the distribution
Waraqa supplied the INT8 variant. Its alphabet is reproduced in index.html.
The browser implementation prepares canvas pixels and decodes CTC predictions.
The model was repacked with even byte offsets first, then odd offsets, then
Gzip. The runtime WASM was Gzip-compressed. Both unpack byte-for-byte to their
upstream originals. No change to model weights or runtime logic was made.
This edition adds local notices, attribution, source access and a footer link.

When redistributing, preserve applicable licenses, credits, change notices
and source access. Keep the complete folder accessible with the web app.
For Composer or PHAR exports inspect the actual export, including notices
and source links. No Composer or PHAR artifact is part of this standalone ZIP.
Serve .mjs as JavaScript and .gz as static gzip files without extra compression.
See SOURCES.txt for verified versions and SHA256SUMS.txt for package integrity.
