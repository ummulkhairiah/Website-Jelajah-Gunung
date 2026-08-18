import fetch from 'node-fetch';

export const AI_ENDPOINT = 'https://ollama.if.unismuh.ac.id/api/generate';
export const AI_MODEL = 'llama3.2:latest';

export async function generateWithAi(prompt) {
  const response = await fetch(AI_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: AI_MODEL,
      prompt,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error(`Ollama API responded with status ${response.status}`);
  }

  const data = await response.json();
  const generatedText = data.response || data.text || '';

  if (!generatedText) {
    throw new Error('Empty response from Ollama API');
  }

  return generatedText.trim();
}