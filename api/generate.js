const usageMap = new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for'] || 'unknown';
  const today = new Date().toISOString().split('T')[0];
  const key = `${ip}-${today}`;
  const count = usageMap.get(key) || 0;

  if (count >= 5) {
    return res.status(429).json({ error: '1日の無料利用回数（5回）に達しました。明日また使えます。' });
  }

  usageMap.set(key, count + 1);

  const { text, style } = req.body;

  if (!text || !style) {
    return res.status(400).json({ error: 'text・styleは必須です' });
  }

  // リライトのスタイル定義
  const stylePrompts = {
    'フォーマル':   'ビジネス向けの丁寧でフォーマルな文章',
    'カジュアル':   '親しみやすくフレンドリーな文章',
    'シンプル':     '簡潔でわかりやすい短い文章',
    '説得力アップ': '論理的で説得力のある文章',
    'SNS向け':      '絵文字とハッシュタグを含むSNS向けの文章',
  };

  const styleDesc = stylePrompts[style] ?? 'わかりやすい文章';

  const prompt = `以下の文章を「${styleDesc}」にリライトしてください。
意味や内容は変えずに、文体だけを変えてください。
リライト後の文章のみ出力してください。説明は不要です。

【元の文章】
${text}`;

  try {
    const results = await Promise.all([
      callClaude(prompt),
      callClaude(prompt),
      callClaude(prompt),
    ]);

    const remaining = 5 - (count + 1);
    return res.status(200).json({ results, remaining });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: '生成に失敗しました。もう一度お試しください。' });
  }
}

async function callClaude(prompt) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.content?.[0]?.text ?? '';
}