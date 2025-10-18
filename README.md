AI Detect API

Overview
- Simple HTTP API that estimates the AI-generated text "density" from either raw text or an image (using OCR).
- Inspired by Tencent Matrix AI Detect (https://matrix.tencent.com/ai-detect/). This project does not use their API; it performs a heuristic analysis locally.

Key Features
- POST /api/ai-detect accepts:
  - JSON: { text: string } or { imageBase64: string } (base64-encoded image)
  - multipart/form-data: field "text" or file field "image"
- Returns an aiDensity score (0..1), label (low/medium/high), and supporting metrics. If an image was provided, it will attempt OCR to extract text prior to analysis.

Run
- Requires Node.js 18+
- Install dependencies: npm install
- Start: npm start
- The server listens on PORT (default 3000)

Request Examples
1) Text JSON
curl -s -X POST http://localhost:3000/api/ai-detect \
  -H 'Content-Type: application/json' \
  -d '{ "text": "This is a short paragraph that should look rather typical for human writing." }'

2) Image (multipart)
curl -s -X POST http://localhost:3000/api/ai-detect \
  -F 'image=@/path/to/image-with-text.jpg' \
  -F 'lang=eng'

3) Image base64
curl -s -X POST http://localhost:3000/api/ai-detect \
  -H 'Content-Type: application/json' \
  -d '{ "imageBase64": "data:image/png;base64,....", "lang": "eng" }'

Response
{
  "aiDensity": 0.412,
  "label": "medium",
  "metrics": {
    "tokens": 42,
    "sentences": 3,
    "ttr": 0.667,
    "repetitionRate": 0.048,
    "sentenceCV": 0.510,
    "stopwordRatio": 0.330,
    "language": "en"
  },
  "detectedText": "...optional OCR text...",
  "source": "text" // or "image-ocr"
}

Notes
- The AI density score is heuristic and not a definitive detector. It combines lexical diversity, n-gram repetition, sentence length variance, and stopword ratio.
- OCR uses tesseract.js. At runtime it may need to download language data; provide lang=chi_sim for simplified Chinese or eng for English. If OCR is not available in your environment, the API will return 501 for image requests; you can still submit text directly.
- This repository does not integrate with Tencent Matrix APIs; it only mirrors the concept with a local interface.
