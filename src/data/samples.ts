import type { SampleForwardItem } from '../types';

export const SAMPLE_FORWARDS: SampleForwardItem[] = [
  {
    id: 'sample-lottery',
    title: 'Fake Lottery Prize',
    text: 'CONGRATULATIONS!! Your WhatsApp number has won Rs. 25,00,000 in the KBC International Lucky Draw 2026! To claim your prize money immediately, send your name, bank account number, and Rs. 2,500 processing fee to our manager on WhatsApp. Do not tell anyone until money arrives. Forward this good news to 5 groups!',
  },
  {
    id: 'sample-kyc',
    title: 'Fake Bank KYC Link',
    text: 'URGENT SBI ALERT: Your bank account and ATM card will be blocked tonight within 2 hours because your PAN & KYC update is incomplete. Click http://sbi-kyc-update-fast.example.in immediately and enter your OTP to keep your account active.',
  },
  {
    id: 'sample-weather',
    title: 'Genuine Weather Advisory',
    text: 'Weather Update: Heavy rain is expected in coastal Andhra Pradesh and Telangana over the next 48 hours due to a low-pressure area in the Bay of Bengal. Residents are advised to check official bulletins on mausam.imd.gov.in and follow local municipal safety advisories.',
  },
];

export interface TipCardItem {
  number: string;
  title: string;
  description: string;
}

export const LEARN_TIPS: TipCardItem[] = [
  {
    number: '01',
    title: 'Watch out for "Forward to everyone" pressure',
    description:
      'Fake messages often create panic or say "share with 10 groups right now" so you forward before stopping to think.',
  },
  {
    number: '02',
    title: 'Check if a real source is named',
    description:
      'Messages that say "a top doctor confirmed" or "government just ordered" without an official link or date are usually rumors.',
  },
  {
    number: '03',
    title: 'Never click urgent bank or KYC links',
    description:
      'Real banks never ask for your OTP, PIN, or urgent KYC updates through random WhatsApp links or unknown mobile numbers.',
  },
  {
    number: '04',
    title: 'Be skeptical of too-good-to-be-true prizes',
    description:
      'You cannot win a lottery you never entered. Anyone asking for a "processing fee" or tax before sending prize money is running a scam.',
  },
  {
    number: '05',
    title: 'Inspect photos for strange details',
    description:
      'Zoom in on hands, text on signs, faces in the background, and lighting. AI-made or edited images often distort small text and fingers.',
  },
  {
    number: '06',
    title: 'Old photos often get recycled',
    description:
      'Even a real photo can be misleading if it is from another year or another country. Use Google Lens to see where the photo first appeared.',
  },
];

export interface FactCheckerItem {
  name: string;
  focus: string;
  url: string;
}

export const TRUSTED_FACT_CHECKERS: FactCheckerItem[] = [
  {
    name: 'PIB Fact Check',
    focus: 'Official Government of India portal for verifying claims about central government policies and schemes.',
    url: 'https://factcheck.pib.gov.in',
  },
  {
    name: 'Alt News',
    focus: 'Independent Indian fact-checking organization covering viral videos, social media claims, and doctored images.',
    url: 'https://www.altnews.in',
  },
  {
    name: 'BOOM',
    focus: 'IFCN-certified newsroom debunking viral WhatsApp forwards, health myths, and financial scams across India.',
    url: 'https://www.boomlive.in',
  },
  {
    name: 'Factly',
    focus: 'Hyderabad-based fact-checking and public data portal publishing verification in English and Telugu.',
    url: 'https://factly.in',
  },
];
