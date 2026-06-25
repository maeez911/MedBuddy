import { PROMPTS } from './prompts';

async function fetchWithRetry(url, options, maxRetries = 5) {
  let delay = 1000;
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response;

      let errorMsg = response.statusText;
      try {
        const errJson = await response.clone().json();
        if (errJson?.error?.message) errorMsg = errJson.error.message;
      } catch { /* ignore */ }

      if (response.status === 404) return response;

      if (response.status === 400 || response.status === 401 || response.status === 403) {
        const fatalErr = new Error(`Configuration Error (${response.status}): ${errorMsg}`);
        fatalErr.isFatal = true;
        throw fatalErr;
      }

      if (response.status >= 500 && response.status !== 429) {
        throw new Error(`API Server Error (${response.status}): ${errorMsg}`);
      }
    } catch (err) {
      if (err.isFatal) throw err;
      if (i === maxRetries - 1) throw err;
    }
    await new Promise(resolve => setTimeout(resolve, delay));
    delay *= 2;
  }
  throw new Error('All request retries failed.');
}

const getGenerationPayload = (mimeType, base64) => ({
  contents: [{
    role: 'user',
    parts: [
      { inlineData: { mimeType, data: base64 } },
      { text: PROMPTS.analyze },
    ],
  }],
  generationConfig: {
    responseMimeType: 'application/json',
    responseSchema: {
      type: 'OBJECT',
      properties: {
        report_date: { type: 'STRING' },
        patient_summary: { type: 'STRING' },
        biomarkers: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              name: { type: 'STRING' },
              value: { type: 'STRING' },
              unit: { type: 'STRING' },
              reference_range: { type: 'STRING' },
              status: { type: 'STRING' },
            },
            required: ['name', 'value', 'unit', 'reference_range', 'status'],
          },
        },
        risks: { type: 'ARRAY', items: { type: 'STRING' } },
        conditions: { type: 'ARRAY', items: { type: 'STRING' } },
        precautions: { type: 'ARRAY', items: { type: 'STRING' } },
        nutrition: {
          type: 'OBJECT',
          properties: {
            eat: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: { item: { type: 'STRING' }, reason: { type: 'STRING' } },
                required: ['item', 'reason'],
              },
            },
            avoid: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: { item: { type: 'STRING' }, reason: { type: 'STRING' } },
                required: ['item', 'reason'],
              },
            },
          },
          required: ['eat', 'avoid'],
        },
      },
      required: ['report_date', 'patient_summary', 'biomarkers', 'risks', 'conditions', 'precautions', 'nutrition'],
    },
  },
});

const modelChain = [
  'gemini-2.5-flash',
  'gemini-1.5-flash',
  'gemini-3.5-flash',
  'gemini-2.5-pro',
  'gemini-1.5-pro',
  'gemini-2.5-flash-preview-09-2025',
];

export async function analyzeReportWithGemini(base64Clean, mimeType, filename, rawBlobUrl, apiKey, isTimeline = false) {
  let finalResponse = null;
  let fatalError = null;

  const payload = isTimeline
    ? {
        contents: [{
          role: 'user',
          parts: [
            { inlineData: { mimeType, data: base64Clean } },
            { text: PROMPTS.analyze },
          ],
        }],
        generationConfig: { responseMimeType: 'application/json' },
      }
    : getGenerationPayload(mimeType, base64Clean);

  for (const model of modelChain) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const response = await fetchWithRetry(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response?.status === 200) {
        finalResponse = await response.json();
        break;
      }
    } catch (err) {
      if (err.isFatal) {
        fatalError = err;
        break;
      }
      console.warn(`Connection error with model route ${model}. Trying next fallback…`, err);
    }
  }

  if (fatalError) throw fatalError;

  if (!finalResponse?.candidates?.length) {
    throw new Error('All active Gemini model endpoints returned 404 or failed to parse. Please verify your Google API key has correct permissions and usage quotas.');
  }

  const jsonText = finalResponse.candidates[0].content.parts[0].text;
  let parsedData;
  try {
    parsedData = JSON.parse(jsonText);
  } catch {
    throw new Error('Failed to parse clean clinical dataset from AI response structure.');
  }

  if (!parsedData.conditions) parsedData.conditions = [];
  if (!parsedData.nutrition) parsedData.nutrition = { eat: [], avoid: [] };

  return {
    id: Date.now(),
    filename: filename || 'Unnamed Report',
    date: parsedData.report_date || new Date().toISOString().split('T')[0],
    data: parsedData,
    rawContext: jsonText,
    fileDataUrl: rawBlobUrl,
    fileMimeType: mimeType,
    chatHistory: [{
      html: 'Hello. I have analyzed your report in detail. What specific questions do you have about your findings?',
      sender: 'bot',
      isMarkdown: false,
    }],
  };
}

export async function sendChatToGemini(text, context, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{
      role: 'user',
      parts: [{
        text: `FULL REPORT ANALYSIS CONTEXT (use this for every answer):\n${context}\n\n---\nPatient question: ${text}`,
      }],
    }],
    systemInstruction: { parts: [{ text: PROMPTS.chat }] },
  };

  const response = await fetchWithRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = await response.json();
  if (!result?.candidates?.length) throw new Error('No response from AI.');
  return result.candidates[0].content.parts[0].text;
}
