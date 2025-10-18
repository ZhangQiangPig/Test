import fs from 'node:fs';

export async function ocrImageFromBuffer(buffer, lang = 'eng') {
  let Tesseract;
  try {
    Tesseract = await import('tesseract.js');
  } catch (e) {
    const err = new Error('OCR engine not available: tesseract.js not installed');
    err.code = 'OCR_NOT_AVAILABLE';
    throw err;
  }
  try {
    const result = await Tesseract.recognize(buffer, lang);
    return result?.data?.text || '';
  } catch (e) {
    const err = new Error('OCR failed: ' + (e?.message || String(e)));
    err.code = 'OCR_FAILED';
    throw err;
  }
}

export async function ocrImageFromPath(path, lang = 'eng') {
  const buffer = await fs.promises.readFile(path);
  return ocrImageFromBuffer(buffer, lang);
}
