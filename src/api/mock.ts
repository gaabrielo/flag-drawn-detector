export interface FlagResult {
  country: string;
  code: string;
  confidence: number;
}

const MOCK_RESULTS: Omit<FlagResult, 'confidence'>[] = [
  { country: 'Canadá', code: 'CA' },
  { country: 'Brasil', code: 'BR' },
  { country: 'Japão', code: 'JP' },
  { country: 'França', code: 'FR' },
];

// Mock: troque pelo fetch real depois.
// O `image` (base64, fundo preto, já cropado) será enviado ao backend.
export async function identifyFlag(image: string): Promise<FlagResult> {
  void image;
  // await new Promise((r) => setTimeout(r, 2600));
  await new Promise((r) => setTimeout(r, 10600));
  const pick = MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)];
  return { ...pick, confidence: 0.85 + Math.random() * 0.14 };
}
