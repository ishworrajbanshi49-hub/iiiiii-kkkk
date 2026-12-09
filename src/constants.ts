import type { GameKey, PackageItem, StoreConfig } from './types';

export const OWNER_EMAIL = 'ishworrajbanshi49@gmail.com';
export const OWNER_PIN = '6116';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_battle_royale_1796447292150.jpg';
export const FF_BUNDLE_IMAGE = '/src/assets/images/ff_diamond_bundle_1796447291267.jpg';
export const PUBG_BUNDLE_IMAGE = '/src/assets/images/pubg_uc_bundle_1796447291637.jpg';

export const PACKAGES: Record<GameKey, PackageItem[]> = {
  ff: [
    { id: 'ff-100', name: '100 Diamonds', price: 90, tag: 'Starter', amountLabel: '100' },
    { id: 'ff-200', name: '200 Diamonds', price: 180, tag: 'Popular', amountLabel: '200' },
    { id: 'ff-300', name: '300 Diamonds', price: 250, tag: 'Best Value', amountLabel: '300' },
    { id: 'ff-500', name: '500 Diamonds', price: 450, tag: 'Hot Deal', amountLabel: '500' },
    { id: 'ff-weekly', name: 'Weekly Membership', price: 220, tag: 'Weekly Pass', amountLabel: 'WK' },
    { id: 'ff-monthly', name: 'Monthly Membership', price: 800, tag: 'Monthly Pass', amountLabel: 'MO' },
    { id: 'ff-1000', name: '1000 Diamonds', price: 900, tag: 'Pro Pack', amountLabel: '1K' },
    { id: 'ff-2000', name: '2000 Diamonds', price: 1800, tag: 'Elite Pack', amountLabel: '2K' },
    { id: 'ff-5000', name: '5000 Diamonds', price: 4050, tag: 'Mega Discount', amountLabel: '5K' }
  ],
  pubg: [
    { id: 'pubg-60', name: '60 UC', price: 90, tag: 'Starter', amountLabel: '60' },
    { id: 'pubg-120', name: '120 UC', price: 180, tag: 'Popular', amountLabel: '120' },
    { id: 'pubg-180', name: '180 UC', price: 250, tag: 'Best Value', amountLabel: '180' },
    { id: 'pubg-325', name: '325 UC', price: 450, tag: 'Royal Pass', amountLabel: '325' },
    { id: 'pubg-weekly', name: 'Weekly Prime Pass', price: 220, tag: 'Weekly', amountLabel: 'WK' },
    { id: 'pubg-monthly', name: 'Monthly Prime Plus', price: 800, tag: 'Monthly', amountLabel: 'MO' },
    { id: 'pubg-660', name: '660 UC', price: 900, tag: 'Elite Pass', amountLabel: '660' },
    { id: 'pubg-1800', name: '1800 UC', price: 1800, tag: 'Pro Pack', amountLabel: '1.8K' },
    { id: 'pubg-3850', name: '3850 UC', price: 4050, tag: 'Mega Pack', amountLabel: '3.8K' }
  ]
};

export const ESEWA_QR_MATRIX: string[] = [
  '11111110101001010101101111111',
  '10000010011011110001001000001',
  '10111010100001010010101011101',
  '10111010010111111011001011101',
  '10111010110101000000101011101',
  '10000010011010110010001000001',
  '11111110101010101010101111111',
  '00000000010100101011000000000',
  '01111010101101011001011111010',
  '01101100010110011101110011011',
  '00000111011101110010101010110',
  '11101000101000110010001110110',
  '00011110111100101010111010011',
  '11101001101010010111011010110',
  '11111011101110110011101111000',
  '11110101110000101101111001101',
  '00011110000011100101111001100',
  '01011100010011001001000100110',
  '11110111010000011110001011110',
  '01011101010111011001011010001',
  '10111110111011111111111110111',
  '00000000111000101000100010110',
  '11111110110000110101101011010',
  '10000010111101000001100011000',
  '10111010000011101111111110101',
  '10111010011000111101001001111',
  '10111010110110001101010100101',
  '10000010010010110100111110100',
  '11111110101111100111100110110'
];

export const DEFAULT_CONFIG: StoreConfig = {
  siteName: 'Ishwor Free Fire Top Up Center',
  address: 'शिवसताक्षी-४, झगेथान, झापा, नेपाल',
  esewaName: 'Ishwor Rajbanshi',
  esewaNumber: '9820507871',
  whatsapp: '9716352845',
  email: 'ishworrajbanshi49@gmail.com',
  quote:
    'तपाईंको Free Fire र PUBG Mobile को लागि सस्तो, छिटो र भरपर्दो Diamond र UC टप-अप सेन्टर। eSewa बाट तुरुन्तै पेमेन्ट गर्नुहोस् र केही मिनेटमै डाइमण्ड प्राप्त गर्नुहोस्!'
};
