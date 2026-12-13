// Vercel Serverless Function: POST /api/chat
// Configure GEMINI_API_KEY in Vercel Project Settings -> Environment Variables.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: 'AI is not configured yet. Add GEMINI_API_KEY to your Vercel environment variables and redeploy.'
    });
  }

  try {
    const body = req.body || {};
    if (!Array.isArray(body.contents) || body.contents.length === 0) {
      return res.status(400).json({ error: 'A conversation with at least one message is required.' });
    }

    const contents = body.contents.slice(-24).map((message) => {
      const role = message?.role === 'model' ? 'model' : 'user';
      const text = Array.isArray(message?.parts)
        ? message.parts.map(part => typeof part?.text === 'string' ? part.text : '').join('\n').trim()
        : '';
      if (!text) throw new Error('Every conversation message must contain text.');
      return { role, parts: [{ text: text.slice(0, 16000) }] };
    });

    const systemText = body.systemInstruction?.parts?.map(part => part?.text || '').join('\n').slice(0, 12000) || '';
    const generationConfig = body.generationConfig || {};
    const temperature = Number.isFinite(generationConfig.temperature)
      ? Math.min(1.2, Math.max(0, generationConfig.temperature))
      : 0.6;

    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents,
          systemInstruction: systemText ? { parts: [{ text: systemText }] } : undefined,
          generationConfig: { temperature, maxOutputTokens: 4096 }
        })
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data?.error?.message || 'The Gemini service rejected the request.';
      return res.status(upstream.status >= 500 ? 502 : upstream.status).json({ error: message });
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map(part => typeof part.text === 'string' ? part.text : '')
      .join('\n')
      .trim();

    if (!answer) {
      return res.status(502).json({ error: 'Gemini returned no answer. Please rephrase your question and try again.' });
    }

    return res.status(200).json({ text: answer });
  } catch (error) {
    // Network/upstream failures are server errors, not malformed user requests.
    return res.status(502).json({
      error: error.message || 'The AI service could not be reached. Please try again.'
    });
  }
}
