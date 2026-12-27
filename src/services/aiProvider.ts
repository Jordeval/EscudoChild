export interface MensagemChat {
  autor: 'usuario' | 'ia';
  texto: string;
}

export interface FallbackResult {
  texto: string;
  provedor: string;
}

interface ProviderParams {
  systemInstruction: string;
  historico: MensagemChat[];
  signal: AbortSignal;
}

interface ProviderConfig {
  nome: string;
  call: (params: ProviderParams) => Promise<string>;
}

const TIMEOUT_MS = 15000;

async function fetchComTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function criarProviders(keys: {
  geminiKey?: string;
  openRouterKey?: string;
  groqKey?: string;
}): ProviderConfig[] {
  const providers: ProviderConfig[] = [];

  if (keys.geminiKey) {
    const modelosGemini = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

    for (const modelo of modelosGemini) {
      providers.push({
        nome: `gemini (${modelo})`,
        call: async ({ systemInstruction, historico, signal }) => {
          const contents = historico.map((m) => ({
            role: m.autor === 'usuario' ? 'user' : 'model',
            parts: [{ text: m.texto }],
          }));

          const res = await fetchComTimeout(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': keys.geminiKey!.trim(),
              },
              body: JSON.stringify({
                system_instruction: { parts: [{ text: systemInstruction }] },
                contents,
              }),
              signal,
            },
            25000
          );

          const data = await res.json();
          if (!res.ok) {
            throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`);
          }

          const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (!texto) throw new Error('Gemini retornou resposta vazia');
          return texto;
        },
      });
    }
  }

  const addOpenAICompatible = (
    nome: string,
    url: string,
    model: string,
    apiKey?: string
  ) => {
    if (!apiKey) return;
    providers.push({
      nome,
      call: async ({ systemInstruction, historico, signal }) => {
        const messages = [
          { role: 'system', content: systemInstruction },
          ...historico.map((m) => ({
            role: m.autor === 'usuario' ? 'user' : 'assistant',
            content: m.texto,
          })),
        ];

        const res = await fetchComTimeout(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: JSON.stringify({ model, messages, temperature: 0.6 }),
          signal,
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error?.message || `${nome} HTTP ${res.status}`);
        }

        const texto = data?.choices?.[0]?.message?.content?.trim();
        if (!texto) throw new Error(`${nome} retornou resposta vazia`);
        return texto;
      },
    });
  };

  addOpenAICompatible(
    'groq',
    'https://api.groq.com/openai/v1/chat/completions',
    'llama-3.3-70b-versatile',
    keys.groqKey
  );

  addOpenAICompatible(
    'openrouter',
    'https://openrouter.ai/api/v1/chat/completions',
    'openrouter/free',
    keys.openRouterKey
  );

  return providers;
}

export async function gerarRespostaComFallback(params: {
  systemInstruction: string;
  historico: MensagemChat[];
  providers: ProviderConfig[];
}): Promise<FallbackResult> {
  const erros: string[] = [];

  for (const provider of params.providers) {
    const controller = new AbortController();
    try {
      const texto = await provider.call({
        systemInstruction: params.systemInstruction,
        historico: params.historico,
        signal: controller.signal,
      });
      return { texto, provedor: provider.nome };
    } catch (err: any) {
      const msg = err?.name === 'AbortError' ? 'timeout' : err?.message || 'erro desconhecido';
      erros.push(`${provider.nome}: ${msg}`);
    }
  }

  throw new Error(`Todas as IAs falharam (${erros.join(' | ')})`);
}