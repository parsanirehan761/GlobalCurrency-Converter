// Currency code -> ISO 3166 country code, used to build emoji flags.
// Currencies shared by several countries use a representative one.
const MAP = {
  USD: 'US', EUR: 'EU', GBP: 'GB', JPY: 'JP', CNY: 'CN', INR: 'IN', AUD: 'AU', CAD: 'CA', CHF: 'CH',
  SEK: 'SE', NOK: 'NO', DKK: 'DK', NZD: 'NZ', SGD: 'SG', HKD: 'HK', KRW: 'KR', MXN: 'MX', BRL: 'BR',
  ZAR: 'ZA', RUB: 'RU', TRY: 'TR', AED: 'AE', SAR: 'SA', QAR: 'QA', KWD: 'KW', BHD: 'BH', OMR: 'OM',
  JOD: 'JO', ILS: 'IL', EGP: 'EG', PLN: 'PL', CZK: 'CZ', HUF: 'HU', RON: 'RO', BGN: 'BG', ISK: 'IS',
  HRK: 'HR', UAH: 'UA', THB: 'TH', MYR: 'MY', IDR: 'ID', PHP: 'PH', VND: 'VN', PKR: 'PK', BDT: 'BD',
  LKR: 'LK', NPR: 'NP', TWD: 'TW', ARS: 'AR', CLP: 'CL', COP: 'CO', PEN: 'PE', UYU: 'UY', NGN: 'NG',
  KES: 'KE', GHS: 'GH', MAD: 'MA', TND: 'TN', DZD: 'DZ', ETB: 'ET', TZS: 'TZ', UGX: 'UG', XOF: 'SN',
  XAF: 'CM', KZT: 'KZ', UZS: 'UZ', GEL: 'GE', AMD: 'AM', AZN: 'AZ', BYN: 'BY', RSD: 'RS', MKD: 'MK',
  ALL: 'AL', BAM: 'BA', MDL: 'MD', MNT: 'MN', MMK: 'MM', KHR: 'KH', LAK: 'LA', BND: 'BN', MVR: 'MV',
  AFN: 'AF', IQD: 'IQ', IRR: 'IR', LBP: 'LB', SYP: 'SY', YER: 'YE', LYD: 'LY', SDG: 'SD', ANG: 'CW',
  AWG: 'AW', BBD: 'BB', BSD: 'BS', BZD: 'BZ', BMD: 'BM', KYD: 'KY', CRC: 'CR', CUP: 'CU', DOP: 'DO',
  GTQ: 'GT', HNL: 'HN', HTG: 'HT', JMD: 'JM', NIO: 'NI', PAB: 'PA', PYG: 'PY', SVC: 'SV', TTD: 'TT',
  BOB: 'BO', VES: 'VE', VED: 'VE', GYD: 'GY', SRD: 'SR', FJD: 'FJ', PGK: 'PG', WST: 'WS', TOP: 'TO',
  VUV: 'VU', SBD: 'SB', XPF: 'PF', XCD: 'AG', MUR: 'MU', SCR: 'SC', MGA: 'MG', MWK: 'MW', ZMW: 'ZM',
  MZN: 'MZ', AOA: 'AO', BWP: 'BW', NAD: 'NA', LSL: 'LS', SZL: 'SZ', RWF: 'RW', BIF: 'BI', CDF: 'CD',
  DJF: 'DJ', ERN: 'ER', GMD: 'GM', GNF: 'GN', LRD: 'LR', SLE: 'SL', SLL: 'SL', SOS: 'SO', MRU: 'MR',
  CVE: 'CV', KMF: 'KM', STN: 'ST', SSP: 'SS', TJS: 'TJ', TMT: 'TM', KGS: 'KG', BTN: 'BT', KPW: 'KP',
  MOP: 'MO', FKP: 'FK', GIP: 'GI', SHP: 'SH', JEP: 'JE', GGP: 'GG', IMP: 'IM', TRL: 'TR', CUC: 'CU',
};

const FALLBACK = '🌐';

export function flagEmoji(code) {
  const cc = MAP[code];
  if (!cc) return FALLBACK;
  return String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
