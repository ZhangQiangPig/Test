function clamp01(x) {
  if (Number.isNaN(x) || !Number.isFinite(x)) return 0;
  return Math.max(0, Math.min(1, x));
}

function containsChinese(text) {
  return /[\u4e00-\u9fa5]/.test(text);
}

function tokenize(text) {
  // Use Unicode letter matches. This yields whole Chinese sequences as single tokens, which is acceptable for heuristics.
  const tokens = (text.match(/\p{L}+/gu) || []).map((t) => t.toLowerCase());
  return tokens;
}

function splitSentences(text) {
  return (text.split(/[.!?。！？]+/).map((s) => s.trim()).filter(Boolean));
}

const EN_STOPWORDS = new Set([
  'a','an','the','and','or','but','if','then','else','when','at','by','for','from','in','into','of','on','onto','with','to','as','is','are','was','were','be','been','being','it','its','this','that','these','those','i','you','he','she','we','they','them','me','my','your','our','their','his','her','not','no','so','than','too','very','can','could','should','would','may','might','will','just','also','about'
]);

const ZH_STOPWORDS = new Set([
  '的','了','和','是','在','我','有','就','不','人','都','一','一个','上','也','很','到','说','要','去','你','会','着','没有','看','好','自己','还','这','那','与','及'
]);

function detectLanguage(text) {
  const hasZh = containsChinese(text);
  const hasLat = /[A-Za-z]/.test(text);
  if (hasZh && hasLat) return 'mixed';
  if (hasZh) return 'zh';
  if (hasLat) return 'en';
  return 'unknown';
}

function computeTTR(tokens) {
  if (!tokens.length) return 0;
  const set = new Set(tokens);
  return set.size / tokens.length;
}

function ngramRepetition(tokens, n) {
  if (tokens.length < n + 1) return 0;
  const counts = new Map();
  for (let i = 0; i <= tokens.length - n; i++) {
    const ng = tokens.slice(i, i + n).join('\u0001');
    counts.set(ng, (counts.get(ng) || 0) + 1);
  }
  let repeats = 0;
  for (const [, c] of counts) {
    if (c > 1) repeats += (c - 1);
  }
  const total = Math.max(1, tokens.length - n + 1);
  return repeats / total;
}

function sentenceLengthStats(sentences, tokens) {
  if (!sentences.length) return { mean: 0, std: 0, cv: 0 };
  // Approx sentence lengths by proportion of tokens per sentence boundary
  // Simpler: split tokens across sentences using rough ratio
  const approxLengths = sentences.map((s) => (s.match(/\p{L}+/gu) || []).length);
  const arr = approxLengths.filter((n) => n > 0);
  if (!arr.length) return { mean: 0, std: 0, cv: 0 };
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  const variance = arr.reduce((sum, x) => sum + (x - mean) * (x - mean), 0) / arr.length;
  const std = Math.sqrt(variance);
  const cv = mean > 0 ? std / mean : 0;
  return { mean, std, cv };
}

function stopwordRatio(tokens, lang) {
  if (!tokens.length) return 0;
  if (lang === 'zh') {
    const stop = tokens.filter((t) => ZH_STOPWORDS.has(t)).length;
    return stop / tokens.length;
  }
  // For 'en' and others, default to EN stopwords. For mixed, both sets can apply reasonably.
  const stop = tokens.filter((t) => EN_STOPWORDS.has(t)).length;
  return stop / tokens.length;
}

export function analyzeText(rawText) {
  const text = (rawText || '').trim();
  const language = detectLanguage(text);
  const tokens = tokenize(text);
  const sentences = splitSentences(text);

  const ttr = computeTTR(tokens); // higher -> more diverse -> more human-like
  const rep2 = ngramRepetition(tokens, 2);
  const rep3 = ngramRepetition(tokens, 3);
  const repetitionRate = clamp01((rep2 * 0.6) + (rep3 * 0.4));
  const { cv } = sentenceLengthStats(sentences, tokens);
  const cvNorm = clamp01(cv); // cv around 0.5-1.0 typical; clamp to [0,1]
  const stopRatio = clamp01(stopwordRatio(tokens, language));

  const f1 = clamp01(1 - ttr);
  const f2 = repetitionRate;
  const f3 = clamp01(1 - cvNorm);
  const f4 = stopRatio;

  const weights = { f1: 0.3, f2: 0.3, f3: 0.2, f4: 0.2 };
  let aiDensity = (f1 * weights.f1) + (f2 * weights.f2) + (f3 * weights.f3) + (f4 * weights.f4);
  aiDensity = clamp01(aiDensity);

  const label = aiDensity < 0.33 ? 'low' : (aiDensity < 0.66 ? 'medium' : 'high');

  return {
    aiDensity: Number(aiDensity.toFixed(3)),
    label,
    metrics: {
      tokens: tokens.length,
      sentences: sentences.length,
      ttr: Number(ttr.toFixed(3)),
      repetitionRate: Number(repetitionRate.toFixed(3)),
      sentenceCV: Number(cvNorm.toFixed(3)),
      stopwordRatio: Number(stopRatio.toFixed(3)),
      language
    }
  };
}
