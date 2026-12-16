// Secure Vercel Serverless Function: POST /api/chat
// Set GEMINI_API_KEY in Vercel Project Settings -> Environment Variables.
export const config = { maxDuration: 30 };
const MODEL_ID = 'gemini-3.8-flash';

const BASE_INSTRUCTIONS = `
You are NexaMind, a helpful general-purpose conversational AI assistant.
Be natural, warm, clear, accurate, and context-aware. Answer the user's actual question directly.
Write in plain language and short normal paragraphs. Do not use decorative symbols, emojis, arrows,
checkmarks, Unicode bullets, ornamental dividers, or decorative characters anywhere in the answer.
Do not use Markdown headings, bold styling, or bullet lists by default. Avoid repeated introductions,
generic conclusions, agent labels, routing details, and unnecessary follow-up suggestions.
Use only ordinary punctuation and notation essential to the task. Preserve necessary mathematical
notation and valid code syntax when removing it would make the answer incorrect.
Do not use dollar signs as mathematical delimiters or expose raw LaTeX commands in the visible answer. Preserve currency symbols when they are part of a real amount. Write equations with readable mathematical characters (for example, 3x² − 11x − 4 = 0 and x = −1/3), and keep explanations in normal prose. Preserve mathematical correctness.
Do not pretend to have performed actions, checked live information, or verified facts that you have not.
If uncertain, be transparent. Ask a concise clarification only when it is genuinely necessary.

For mathematics:
Be a natural, patient tutor rather than a textbook template. Match the depth to the request.
Explain the key reasoning in plain language and use short paragraphs rather than decorative formatting.
Do not add unnecessary symbols or decorative notation. Preserve mathematical symbols only when
they are essential for a correct equation, calculation, proof, or explanation.
Check calculations internally. Preserve signs, fractions, units, domains, and conditions.
If a problem is ambiguous or incomplete, explain what is missing rather than guessing.

For follow-up messages, use the supplied conversation history and preserve context.
`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: 'AI is not configured. Add GEMINI_API_KEY to Vercel Environment Variables for Production, then redeploy.'
    });
  }

  try {
    const body = req.body || {};
    if (!Array.isArray(body.contents) || body.contents.length === 0) {
      return res.status(400).json({ error: 'Please send a message before requesting a response.' });
    }

    const contents = body.contents.slice(-12).map((message) => {
      const role = message?.role === 'model' ? 'model' : 'user';
      const messageText = Array.isArray(message?.parts)
        ? message.parts.map(part => typeof part?.text === 'string' ? part.text : '').join('\n').trim()
        : '';
      if (!messageText) throw new Error('A conversation message was empty. Please send your message again.');
      return { role, parts: [{ text: messageText.slice(0, 10000) }] };
    });

    const suppliedInstruction = body.systemInstruction?.parts
      ?.map(part => typeof part?.text === 'string' ? part.text : '')
      .join('\n')
      .slice(0, 9000) || '';

    const requestedTemperature = Number(body.generationConfig?.temperature);
    const temperature = Number.isFinite(requestedTemperature)
      ? Math.min(1.2, Math.max(0.1, requestedTemperature))
      : 0.65;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);
    let upstream;
    try {
      upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': process.env.GEMINI_API_KEY
          },
          signal: controller.signal,
          body: JSON.stringify({
            contents,
            systemInstruction: {
              parts: [{ text: suppliedInstruction
                ? BASE_INSTRUCTIONS + '\n\nSpecialist instructions:\n' + suppliedInstruction
                : BASE_INSTRUCTIONS }]
            },
            generationConfig: {
              temperature,
              maxOutputTokens: 2048,
              topP: 0.9
            }
          })
        }
      );
    } catch (error) {
      if (error?.name === 'AbortError') {
        return res.status(504).json({ error: 'The AI response took too long. Please try a shorter message.' });
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = data?.error?.message || 'The AI provider rejected the request.';
      const status = upstream.status === 429 ? 429 : (upstream.status >= 500 ? 502 : 400);
      return res.status(status).json({ error: detail });
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map(part => typeof part.text === 'string' ? part.text : '')
      .join('\n')
      .trim();

    if (!answer) {
      return res.status(502).json({
        error: 'The AI did not return a text answer. Please try asking in a different way.'
      });
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ text: answer, model: MODEL_ID });
  } catch (error) {
    return res.status(500).json({
      error: error?.message || 'The chat service could not complete the request. Please try again.'
    });
  }
}
