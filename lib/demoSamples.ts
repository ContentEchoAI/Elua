export type DemoSample = {
  id: string;
  file: string;
  label: string;
  tradeId: string;
  prompt: string;
};

export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: 'demo-yard',
    file: '/demo-yard.jpg',
    label: 'Landscaping',
    tradeId: 'landscaping',
    prompt: 'Yard cleanup and edging for a local landscaping business',
  },
  {
    id: 'demo-carwash',
    file: '/demo-carwash.jpg',
    label: 'Auto detailing',
    tradeId: 'auto-detailing',
    prompt: 'Car wash and detailing for a local auto detailer',
  },
  {
    id: 'demo-cleaning',
    file: '/demo-cleaning.jpg',
    label: 'House cleaning',
    tradeId: 'house-cleaning',
    prompt: 'Home cleaning before and after for a local house cleaner',
  },
  {
    id: 'demo-nails',
    file: '/demo-nails.jpg',
    label: 'Nail salon',
    tradeId: 'nails-and-salons',
    prompt: 'Fresh manicure set for a local nail salon',
  },
];

export function sampleForTrade(tradeId: string): DemoSample | undefined {
  return DEMO_SAMPLES.find((sample) => sample.tradeId === tradeId);
}
