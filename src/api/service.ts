import toast from 'react-hot-toast';
import { api } from './axios';

export interface FlagResult {
  country: string;
  code: string;
  confidence: number;
}

export async function identifyFlag(image: string): Promise<FlagResult[]> {
  const res: FlagResult[] = [];
  try {
    const countriesRes = await api.get('/countries');
    const countries = countriesRes.data.countries;

    const predictionsRes = await api.post('/predict', { image });
    const predictions = predictionsRes.data.predictions;

    const countriesCodes = Object.assign(
      {},
      ...countries.map(([name, code]: [string, string]) => ({
        [name.toLowerCase()]: code,
      })),
    );

    for (const prediction of predictions as FlagResult[]) {
      res.push({
        ...prediction,
        code: countriesCodes[prediction.country.toLowerCase()],
      });
    }
  } catch (err) {
    console.error('Error identifying flag:', err);
    toast.error('Error identifying the flag. Please try again.');
  }

  return res;
}
