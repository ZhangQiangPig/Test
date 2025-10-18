import express from 'express';
import multer from 'multer';
import { analyzeText } from './analyzeText.js';
import { ocrImageFromBuffer } from './ocrImage.js';

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    name: 'AI Detect API',
    version: '0.1.0',
    endpoints: {
      detect: {
        method: 'POST',
        path: '/api/ai-detect',
        accepts: 'application/json or multipart/form-data',
        input: {
          text: 'string',
          imageBase64: 'string (base64 of PNG/JPEG)',
          lang: 'optional language hint: en | zh | eng | chi_sim'
        },
        output: {
          aiDensity: '0..1',
          label: 'low | medium | high',
          metrics: 'supporting metrics',
          detectedText: 'text recognized from image if OCR was used',
          source: 'text | image-ocr'
        }
      }
    }
  });
});

app.post('/api/ai-detect', upload.single('image'), async (req, res) => {
  try {
    const langHint = (req.body.lang || '').toLowerCase();
    const isZhHint = ['zh', 'chi_sim', 'zh-cn', 'chinese'].includes(langHint);
    const tesseractLang = isZhHint ? 'chi_sim' : 'eng';

    let text = (req.body.text || '').trim();
    let source = 'text';

    if (!text) {
      // Try image from multipart upload
      const file = req.file;
      const imageBase64 = req.body.imageBase64;
      if (file && file.buffer) {
        source = 'image-ocr';
        try {
          text = await ocrImageFromBuffer(file.buffer, tesseractLang);
        } catch (e) {
          if (e?.code === 'OCR_NOT_AVAILABLE') {
            return res.status(501).json({ error: 'OCR engine not available. Provide text directly or install tesseract.js language data.' });
          }
          return res.status(422).json({ error: e.message || 'OCR failed' });
        }
      } else if (imageBase64) {
        source = 'image-ocr';
        try {
          const buffer = Buffer.from(imageBase64.replace(/^data:[^;]+;base64,/, ''), 'base64');
          text = await ocrImageFromBuffer(buffer, tesseractLang);
        } catch (e) {
          if (e?.code === 'OCR_NOT_AVAILABLE') {
            return res.status(501).json({ error: 'OCR engine not available. Provide text directly or install tesseract.js language data.' });
          }
          return res.status(422).json({ error: e.message || 'OCR failed' });
        }
      }
    }

    if (!text) {
      return res.status(400).json({ error: 'No text or image provided.' });
    }

    const result = analyzeText(text);
    return res.json({ ...result, detectedText: source === 'image-ocr' ? text : undefined, source });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal Server Error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AI Detect API listening on http://localhost:${PORT}`);
});
