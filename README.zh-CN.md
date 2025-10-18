AI 文本 AI 浓度检测 API

概述
- 提供一个简易的 HTTP API，用于估计一段文本的“AI 浓度”（是否更像由 AI 生成）。
- 输入可为：文本或包含文字的图片（会先 OCR 提取文字）。
- 参考腾讯矩阵 AI 检测（https://matrix.tencent.com/ai-detect/）的使用场景，本项目不调用其官方接口，仅在本地进行启发式分析。

功能
- POST /api/ai-detect 支持：
  - JSON：{ text: string } 或 { imageBase64: string }
  - multipart/form-data：字段 "text" 或 文件字段 "image"
- 返回 aiDensity（0..1）、label（low/medium/high）以及若干分析指标。若上传了图片，会先 OCR 识别文字再分析。

运行
- 需要 Node.js 18+
- 安装依赖：npm install
- 启动：npm start
- 端口：PORT 环境变量（默认 3000）

请求示例
1）文本 JSON
curl -s -X POST http://localhost:3000/api/ai-detect \
  -H 'Content-Type: application/json' \
  -d '{ "text": "这是一个用于示例的中文段落。它将用于演示 AI 浓度估计。" }'

2）图片（multipart）
curl -s -X POST http://localhost:3000/api/ai-detect \
  -F 'image=@/path/to/image-with-text.jpg' \
  -F 'lang=chi_sim'

响应示例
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
    "language": "zh"
  },
  "detectedText": "...如果使用了 OCR，这里会返回识别出的文本...",
  "source": "text" // 或 "image-ocr"
}

说明
- 评分为启发式（非权威），综合了词汇多样性（TTR）、n-gram 重复率、句长变化系数、停用词占比等指标，仅供参考。
- 图片 OCR 使用 tesseract.js。运行时可能需要下载语言数据；通过 lang 参数设置语言（英文 eng，简体中文 chi_sim）。如果运行环境无法使用 OCR，本 API 会对图片请求返回 501，可直接提交文本使用。
- 本仓库不对接腾讯矩阵官方接口，仅提供类似的本地 API 形态。
