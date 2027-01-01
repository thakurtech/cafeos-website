Files the browser fetches only when someone reads a menu from a photo (`components/read.ts`). About 4 MB, and the engine from `public/cut/`.

- `find.onnx`: finds where there are words. `read.onnx`: reads one line. Both are PP-OCRv6 tiny from PaddleOCR, Apache 2.0 licence (`LICENSE`), as ONNX files from https://github.com/PT-Perkasa-Pilar-Utama/ppu-paddle-ocr-models.
  `read.onnx` is changed: its last layer knew 6,906 letters and is cut down to the 127 in `letters.txt`, which halves the file. The answers stay the same.
- `letters.txt`: the letters `read.onnx` knows, in its order. The last one is a space.
- `engine.mjs`: ours. Finds the lines, straightens each one and reads it. No imports, so the tests run it too.
- `worker.mjs`: ours. Runs it away from the page.

What the words mean (which price belongs to which dish) is worked out in `lib/menu-photo.ts`.
