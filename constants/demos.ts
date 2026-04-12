import type { DemoExample } from '@/store/types';

export const DEMO_EXAMPLES: DemoExample[] = [
  {
    id: 'demo-scam',
    label: 'Obvious Scam',
    description: 'Typical phishing attempt with suspicious link and urgency.',
    previewColor: '#FF4D4D',
    preseededResult: {
      scamScore: 91,
      verdict: 'scam',
      redFlags: [
        'Urgency & Pressure',
        'Unusual Payment Request (Zelle/CashApp)',
        'Generic Profile Image',
        'Too-good-to-be-true offer',
        'Suspicious external link',
      ],
      explanation:
        'The seller uses high-pressure tactics and requests non-standard, irreversible payment methods. The language pattern is typical of known scam scripts. The urgency to act immediately is a classic manipulation technique.',
      suggestedReply:
        'I prefer to use a secure platform with buyer protection. Can we use PayPal Goods & Services?',
      nextSteps: ['Ask for Proof', 'Block Seller', 'Report to Platform'],
    },
  },
  {
    id: 'demo-uncertain',
    label: 'Uncertain',
    description: 'Lack of detail and very low price, but could be legitimate.',
    previewColor: '#F59E0B',
    preseededResult: {
      scamScore: 48,
      verdict: 'uncertain',
      redFlags: [
        'Lack of detail in listing',
        'Very low price for item',
        'No reviews or verification',
      ],
      explanation:
        'The listing lacks detail and the price seems unusually low for the item described. However, this could be a legitimate seller trying to sell quickly. Proceed with caution and request more information before committing.',
      suggestedReply:
        "Can you provide more photos and details about the item's condition? I'd like to see a receipt if available.",
      nextSteps: ['Ask for Proof', 'Check Seller Profile', 'Meet in Public Place'],
    },
  },
  {
    id: 'demo-safe',
    label: 'Likely Safe',
    description: 'Profile has good history and standard payment methods.',
    previewColor: '#22C55E',
    preseededResult: {
      scamScore: 12,
      verdict: 'safe',
      redFlags: [],
      explanation:
        'The seller has a verified profile with good transaction history. Standard payment methods are offered, prices are reasonable, and there are no pressure tactics or suspicious elements detected.',
      suggestedReply:
        "Thanks for the details! I'm interested. What's the best way to arrange pickup or shipping?",
      nextSteps: ['Proceed with Caution', 'Use Platform Payment', 'Save Receipt'],
    },
  },
];
