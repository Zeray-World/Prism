// Unicode CLDR 47 (see THIRD_PARTY.txt) and public-domain IANA zone.tab.
const referenceVersion = {"cldr": "47", "tz": "2026c"};
const places = {
  AD: [["ca", "es"], ["Europe/Andorra"], ["EUR"]],
  AE: [["ar", "en"], ["Asia/Dubai"], ["AED"]],
  AF: [["fa", "ps", "tk", "uz"], ["Asia/Kabul"], ["AFN"]],
  AG: [["en"], ["America/Antigua"], ["XCD"]],
  AI: [["en"], ["America/Anguilla"], ["XCD"]],
  AL: [["sq"], ["Europe/Tirane"], ["ALL"]],
  AM: [["hy"], ["Asia/Yerevan"], ["AMD"]],
  AO: [["kmb", "pt", "umb"], ["Africa/Luanda"], ["AOA"]],
  AQ: [["und"], ["Antarctica/McMurdo", "Antarctica/Casey", "Antarctica/Davis", "Antarctica/DumontDUrville", "Antarctica/Mawson", "Antarctica/Palmer", "Antarctica/Rothera", "Antarctica/Syowa", "Antarctica/Troll", "Antarctica/Vostok"], []],
  AR: [["es"], ["America/Argentina/Buenos_Aires", "America/Argentina/Cordoba", "America/Argentina/Salta", "America/Argentina/Jujuy", "America/Argentina/Tucuman", "America/Argentina/Catamarca", "America/Argentina/La_Rioja", "America/Argentina/San_Juan", "America/Argentina/Mendoza", "America/Argentina/San_Luis", "America/Argentina/Rio_Gallegos", "America/Argentina/Ushuaia"], ["ARS"]],
  AS: [["en", "sm"], ["Pacific/Pago_Pago"], ["USD"]],
  AT: [["bar", "de", "en", "hr", "hu", "sl"], ["Europe/Vienna"], ["EUR"]],
  AU: [["en"], ["Australia/Lord_Howe", "Antarctica/Macquarie", "Australia/Hobart", "Australia/Melbourne", "Australia/Sydney", "Australia/Broken_Hill", "Australia/Brisbane", "Australia/Lindeman", "Australia/Adelaide", "Australia/Darwin", "Australia/Perth", "Australia/Eucla"], ["AUD"]],
  AW: [["nl", "pap"], ["America/Aruba"], ["AWG"]],
  AX: [["sv"], ["Europe/Mariehamn"], ["EUR"]],
  AZ: [["az"], ["Asia/Baku"], ["AZN"]],
  BA: [["bs", "en", "hr", "sr"], ["Europe/Sarajevo"], ["BAM"]],
  BB: [["en"], ["America/Barbados"], ["BBD"]],
  BD: [["bn"], ["Asia/Dhaka"], ["BDT"]],
  BE: [["de", "en", "fr", "nl"], ["Europe/Brussels"], ["EUR"]],
  BF: [["dyu", "fr", "mos"], ["Africa/Ouagadougou"], ["XOF"]],
  BG: [["bg", "en", "ru"], ["Europe/Sofia"], ["BGN"]],
  BH: [["ar"], ["Asia/Bahrain"], ["BHD"]],
  BI: [["en", "fr", "rn"], ["Africa/Bujumbura"], ["BIF"]],
  BJ: [["fon", "fr"], ["Africa/Porto-Novo"], ["XOF"]],
  BL: [["fr"], ["America/St_Barthelemy"], ["EUR"]],
  BM: [["en"], ["Atlantic/Bermuda"], ["BMD"]],
  BN: [["ms"], ["Asia/Brunei"], ["BND"]],
  BO: [["ay", "es", "qu"], ["America/La_Paz"], ["BOB"]],
  BQ: [["nl", "pap"], ["America/Kralendijk"], ["USD"]],
  BR: [["pt", "vec"], ["America/Noronha", "America/Belem", "America/Fortaleza", "America/Recife", "America/Araguaina", "America/Maceio", "America/Bahia", "America/Sao_Paulo", "America/Campo_Grande", "America/Cuiaba", "America/Santarem", "America/Porto_Velho", "America/Boa_Vista", "America/Manaus", "America/Eirunepe", "America/Rio_Branco"], ["BRL"]],
  BS: [["en"], ["America/Nassau"], ["BSD"]],
  BT: [["dz"], ["Asia/Thimphu"], ["BTN", "INR"]],
  BV: [["no"], [], ["NOK"]],
  BW: [["en", "tn"], ["Africa/Gaborone"], ["BWP"]],
  BY: [["be", "ru"], ["Europe/Minsk"], ["BYN"]],
  BZ: [["en", "es"], ["America/Belize"], ["BZD"]],
  CA: [["chp", "crk", "den", "dgr", "en", "fr", "gwi", "iu"], ["America/St_Johns", "America/Halifax", "America/Glace_Bay", "America/Moncton", "America/Goose_Bay", "America/Blanc-Sablon", "America/Toronto", "America/Iqaluit", "America/Atikokan", "America/Winnipeg", "America/Resolute", "America/Rankin_Inlet", "America/Regina", "America/Swift_Current", "America/Edmonton", "America/Cambridge_Bay", "America/Inuvik", "America/Vancouver", "America/Creston", "America/Dawson_Creek", "America/Fort_Nelson", "America/Whitehorse", "America/Dawson"], ["CAD"]],
  CC: [["en", "ms"], ["Indian/Cocos"], ["AUD"]],
  CD: [["fr", "kg", "ln", "lua", "sw"], ["Africa/Kinshasa", "Africa/Lubumbashi"], ["CDF"]],
  CF: [["fr", "sg"], ["Africa/Bangui"], ["XAF"]],
  CG: [["fr"], ["Africa/Brazzaville"], ["XAF"]],
  CH: [["de", "en", "fr", "gsw", "it", "rm"], ["Europe/Zurich"], ["CHF"]],
  CI: [["fr"], ["Africa/Abidjan"], ["XOF"]],
  CK: [["en"], ["Pacific/Rarotonga"], ["NZD"]],
  CL: [["es"], ["America/Santiago", "America/Coyhaique", "America/Punta_Arenas", "Pacific/Easter"], ["CLP"]],
  CM: [["en", "fr"], ["Africa/Douala"], ["XAF"]],
  CN: [["bo", "ko", "mn", "ug", "za", "zh"], ["Asia/Shanghai", "Asia/Urumqi"], ["CNY"]],
  CO: [["es"], ["America/Bogota"], ["COP"]],
  CR: [["es"], ["America/Costa_Rica"], ["CRC"]],
  CU: [["es"], ["America/Havana"], ["CUP"]],
  CV: [["kea", "pt"], ["Atlantic/Cape_Verde"], ["CVE"]],
  CW: [["nl", "pap"], ["America/Curacao"], ["XCG"]],
  CX: [["en"], ["Indian/Christmas"], ["AUD"]],
  CY: [["el", "en", "tr"], ["Asia/Nicosia", "Asia/Famagusta"], ["EUR"]],
  CZ: [["cs", "en"], ["Europe/Prague"], ["CZK"]],
  DE: [["de", "en", "frr"], ["Europe/Berlin", "Europe/Busingen"], ["EUR"]],
  DJ: [["aa", "ar", "fr", "so"], ["Africa/Djibouti"], ["DJF"]],
  DK: [["da", "de", "en", "kl"], ["Europe/Copenhagen"], ["DKK"]],
  DM: [["en"], ["America/Dominica"], ["XCD"]],
  DO: [["es"], ["America/Santo_Domingo"], ["DOP"]],
  DZ: [["ar", "arq", "fr"], ["Africa/Algiers"], ["DZD"]],
  EC: [["es", "qu"], ["America/Guayaquil", "Pacific/Galapagos"], ["USD"]],
  EE: [["en", "et", "fi", "ru"], ["Europe/Tallinn"], ["EUR"]],
  EG: [["ar", "arz", "en"], ["Africa/Cairo"], ["EGP"]],
  EH: [["ar"], ["Africa/El_Aaiun"], ["MAD"]],
  ER: [["ar", "en", "ti"], ["Africa/Asmara"], ["ERN"]],
  ES: [["ast", "ca", "en", "es", "eu", "gl", "oc"], ["Europe/Madrid", "Africa/Ceuta", "Atlantic/Canary"], ["EUR"]],
  ET: [["am", "en", "om"], ["Africa/Addis_Ababa"], ["ETB"]],
  FI: [["en", "fi", "sms", "sv"], ["Europe/Helsinki"], ["EUR"]],
  FJ: [["en", "fj", "hi", "hif"], ["Pacific/Fiji"], ["FJD"]],
  FK: [["en"], ["Atlantic/Stanley"], ["FKP"]],
  FM: [["chk", "en", "pon"], ["Pacific/Chuuk", "Pacific/Pohnpei", "Pacific/Kosrae"], ["USD"]],
  FO: [["fo"], ["Atlantic/Faroe"], ["DKK"]],
  FR: [["en", "fr"], ["Europe/Paris"], ["EUR"]],
  GA: [["fr"], ["Africa/Libreville"], ["XAF"]],
  GB: [["cy", "en", "ga", "gd"], ["Europe/London"], ["GBP"]],
  GD: [["en"], ["America/Grenada"], ["XCD"]],
  GE: [["ab", "ka", "os"], ["Asia/Tbilisi"], ["GEL"]],
  GF: [["fr", "gcr"], ["America/Cayenne"], ["EUR"]],
  GG: [["en"], ["Europe/Guernsey"], ["GBP"]],
  GH: [["ak", "ee", "en", "gaa"], ["Africa/Accra"], ["GHS"]],
  GI: [["en", "es"], ["Europe/Gibraltar"], ["GIP"]],
  GL: [["kl"], ["America/Nuuk", "America/Danmarkshavn", "America/Scoresbysund", "America/Thule"], ["DKK"]],
  GM: [["en", "man"], ["Africa/Banjul"], ["GMD"]],
  GN: [["ff", "fr", "man"], ["Africa/Conakry"], ["GNF"]],
  GP: [["fr"], ["America/Guadeloupe"], ["EUR"]],
  GQ: [["es", "fan", "fr", "pt"], ["Africa/Malabo"], ["XAF"]],
  GR: [["el", "en"], ["Europe/Athens"], ["EUR"]],
  GS: [["en"], ["Atlantic/South_Georgia"], ["GBP"]],
  GT: [["es", "quc"], ["America/Guatemala"], ["GTQ"]],
  GU: [["ch", "en"], ["Pacific/Guam"], ["USD"]],
  GW: [["pt"], ["Africa/Bissau"], ["XOF"]],
  GY: [["en"], ["America/Guyana"], ["GYD"]],
  HK: [["en", "yue", "zh"], ["Asia/Hong_Kong"], ["HKD"]],
  HM: [["und"], [], ["AUD"]],
  HN: [["es"], ["America/Tegucigalpa"], ["HNL"]],
  HR: [["en", "hr", "it", "vec"], ["Europe/Zagreb"], ["EUR"]],
  HT: [["fr", "ht"], ["America/Port-au-Prince"], ["HTG", "USD"]],
  HU: [["en", "hu"], ["Europe/Budapest"], ["HUF"]],
  ID: [["id", "jv"], ["Asia/Jakarta", "Asia/Pontianak", "Asia/Makassar", "Asia/Jayapura"], ["IDR"]],
  IE: [["en", "ga"], ["Europe/Dublin"], ["EUR"]],
  IL: [["ar", "en", "he"], ["Asia/Jerusalem"], ["ILS"]],
  IM: [["en", "gv"], ["Europe/Isle_of_Man"], ["GBP"]],
  IN: [["as", "bn", "en", "gu", "hi", "kha", "kn", "kok", "ks", "mai", "ml", "mr", "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur"], ["Asia/Kolkata"], ["INR"]],
  IO: [["en"], ["Indian/Chagos"], ["USD"]],
  IQ: [["ar", "az", "ckb", "en"], ["Asia/Baghdad"], ["IQD"]],
  IR: [["az", "fa"], ["Asia/Tehran"], ["IRR"]],
  IS: [["is"], ["Atlantic/Reykjavik"], ["ISK"]],
  IT: [["en", "fr", "it", "vec"], ["Europe/Rome"], ["EUR"]],
  JE: [["en"], ["Europe/Jersey"], ["GBP"]],
  JM: [["en", "jam"], ["America/Jamaica"], ["JMD"]],
  JO: [["apc", "ar", "en"], ["Asia/Amman"], ["JOD"]],
  JP: [["ja"], ["Asia/Tokyo"], ["JPY"]],
  KE: [["en", "sw"], ["Africa/Nairobi"], ["KES"]],
  KG: [["ky", "ru"], ["Asia/Bishkek"], ["KGS"]],
  KH: [["km"], ["Asia/Phnom_Penh"], ["KHR"]],
  KI: [["en", "gil"], ["Pacific/Tarawa", "Pacific/Kanton", "Pacific/Kiritimati"], ["AUD"]],
  KM: [["ar", "fr", "wni", "zdj"], ["Indian/Comoro"], ["KMF"]],
  KN: [["en"], ["America/St_Kitts"], ["XCD"]],
  KP: [["ko"], ["Asia/Pyongyang"], ["KPW"]],
  KR: [["ko"], ["Asia/Seoul"], ["KRW"]],
  KW: [["ar"], ["Asia/Kuwait"], ["KWD"]],
  KY: [["en"], ["America/Cayman"], ["KYD"]],
  KZ: [["kk", "ru"], ["Asia/Almaty", "Asia/Qyzylorda", "Asia/Qostanay", "Asia/Aqtobe", "Asia/Aqtau", "Asia/Atyrau", "Asia/Oral"], ["KZT"]],
  LA: [["lo"], ["Asia/Vientiane"], ["LAK"]],
  LB: [["apc", "ar", "en", "fr"], ["Asia/Beirut"], ["LBP"]],
  LC: [["en"], ["America/St_Lucia"], ["XCD"]],
  LI: [["de", "gsw"], ["Europe/Vaduz"], ["CHF"]],
  LK: [["si", "ta"], ["Asia/Colombo"], ["LKR"]],
  LR: [["en"], ["Africa/Monrovia"], ["LRD"]],
  LS: [["en", "st"], ["Africa/Maseru"], ["ZAR", "LSL"]],
  LT: [["en", "lt", "ru"], ["Europe/Vilnius"], ["EUR"]],
  LU: [["de", "en", "fr", "lb"], ["Europe/Luxembourg"], ["EUR"]],
  LV: [["en", "lv", "ru"], ["Europe/Riga"], ["EUR"]],
  LY: [["ar"], ["Africa/Tripoli"], ["LYD"]],
  MA: [["ar", "ary", "fr", "tzm", "zgh"], ["Africa/Casablanca"], ["MAD"]],
  MC: [["fr"], ["Europe/Monaco"], ["EUR"]],
  MD: [["ro"], ["Europe/Chisinau"], ["MDL"]],
  ME: [["sr"], ["Europe/Podgorica"], ["EUR"]],
  MF: [["fr"], ["America/Marigot"], ["EUR"]],
  MG: [["en", "fr", "mg"], ["Indian/Antananarivo"], ["MGA"]],
  MH: [["en", "mh"], ["Pacific/Majuro", "Pacific/Kwajalein"], ["USD"]],
  MK: [["mk", "sq"], ["Europe/Skopje"], ["MKD"]],
  ML: [["bm", "fr"], ["Africa/Bamako"], ["XOF"]],
  MM: [["my"], ["Asia/Yangon"], ["MMK"]],
  MN: [["mn"], ["Asia/Ulaanbaatar", "Asia/Hovd"], ["MNT"]],
  MO: [["en", "pt", "yue", "zh"], ["Asia/Macau"], ["MOP"]],
  MP: [["en"], ["Pacific/Saipan"], ["USD"]],
  MQ: [["fr"], ["America/Martinique"], ["EUR"]],
  MR: [["ar"], ["Africa/Nouakchott"], ["MRU"]],
  MS: [["en"], ["America/Montserrat"], ["XCD"]],
  MT: [["en", "it", "mt"], ["Europe/Malta"], ["EUR"]],
  MU: [["en", "fr", "mfe"], ["Indian/Mauritius"], ["MUR"]],
  MV: [["dv", "en"], ["Indian/Maldives"], ["MVR"]],
  MW: [["en", "ny"], ["Africa/Blantyre"], ["MWK"]],
  MX: [["es"], ["America/Mexico_City", "America/Cancun", "America/Merida", "America/Monterrey", "America/Matamoros", "America/Chihuahua", "America/Ciudad_Juarez", "America/Ojinaga", "America/Mazatlan", "America/Bahia_Banderas", "America/Hermosillo", "America/Tijuana"], ["MXN"]],
  MY: [["en", "ms"], ["Asia/Kuala_Lumpur", "Asia/Kuching"], ["MYR"]],
  MZ: [["pt"], ["Africa/Maputo"], ["MZN"]],
  NA: [["af", "en", "kj", "ng"], ["Africa/Windhoek"], ["NAD", "ZAR"]],
  NC: [["fr"], ["Pacific/Noumea"], ["XPF"]],
  NE: [["fr", "ha"], ["Africa/Niamey"], ["XOF"]],
  NF: [["en"], ["Pacific/Norfolk"], ["AUD"]],
  NG: [["en", "pcm", "yo"], ["Africa/Lagos"], ["NGN"]],
  NI: [["es"], ["America/Managua"], ["NIO"]],
  NL: [["de", "en", "fy", "nl"], ["Europe/Amsterdam"], ["EUR"]],
  NO: [["nb", "nn", "no", "se"], ["Europe/Oslo"], ["NOK"]],
  NP: [["ne"], ["Asia/Kathmandu"], ["NPR"]],
  NR: [["en", "na"], ["Pacific/Nauru"], ["AUD"]],
  NU: [["en", "niu"], ["Pacific/Niue"], ["NZD"]],
  NZ: [["en", "mi"], ["Pacific/Auckland", "Pacific/Chatham"], ["NZD"]],
  OM: [["ar"], ["Asia/Muscat"], ["OMR"]],
  PA: [["es"], ["America/Panama"], ["PAB", "USD"]],
  PE: [["es", "qu"], ["America/Lima"], ["PEN"]],
  PF: [["fr", "ty"], ["Pacific/Tahiti", "Pacific/Marquesas", "Pacific/Gambier"], ["XPF"]],
  PG: [["en", "ho", "tpi"], ["Pacific/Port_Moresby", "Pacific/Bougainville"], ["PGK"]],
  PH: [["ceb", "en", "es", "fil", "hil", "ilo", "mdh", "pag", "tsg", "war"], ["Asia/Manila"], ["PHP"]],
  PK: [["en", "lah", "pa", "ur"], ["Asia/Karachi"], ["PKR"]],
  PL: [["csb", "de", "en", "lt", "pl"], ["Europe/Warsaw"], ["PLN"]],
  PM: [["fr"], ["America/Miquelon"], ["EUR"]],
  PN: [["en"], ["Pacific/Pitcairn"], ["NZD"]],
  PR: [["en", "es"], ["America/Puerto_Rico"], ["USD"]],
  PS: [["apc", "ar"], ["Asia/Gaza", "Asia/Hebron"], ["ILS", "JOD"]],
  PT: [["en", "pt"], ["Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores"], ["EUR"]],
  PW: [["en", "pau"], ["Pacific/Palau"], ["USD"]],
  PY: [["es", "gn"], ["America/Asuncion"], ["PYG"]],
  QA: [["ar"], ["Asia/Qatar"], ["QAR"]],
  RE: [["fr", "rcf"], ["Indian/Reunion"], ["EUR"]],
  RO: [["en", "ro"], ["Europe/Bucharest"], ["RON"]],
  RS: [["hr", "hu", "ro", "sk", "sr", "uk"], ["Europe/Belgrade"], ["RSD"]],
  RU: [["ady", "av", "az", "ba", "ce", "inh", "kbd", "koi", "krc", "kum", "kv", "lbe", "lez", "mdf", "myv", "ru", "sah", "tt", "tyv", "udm"], ["Europe/Kaliningrad", "Europe/Moscow", "Europe/Kirov", "Europe/Volgograd", "Europe/Astrakhan", "Europe/Saratov", "Europe/Ulyanovsk", "Europe/Samara", "Asia/Yekaterinburg", "Asia/Omsk", "Asia/Novosibirsk", "Asia/Barnaul", "Asia/Tomsk", "Asia/Novokuznetsk", "Asia/Krasnoyarsk", "Asia/Irkutsk", "Asia/Chita", "Asia/Yakutsk", "Asia/Khandyga", "Asia/Vladivostok", "Asia/Ust-Nera", "Asia/Magadan", "Asia/Sakhalin", "Asia/Srednekolymsk", "Asia/Kamchatka", "Asia/Anadyr"], ["RUB"]],
  RW: [["en", "fr", "rw"], ["Africa/Kigali"], ["RWF"]],
  SA: [["ar"], ["Asia/Riyadh"], ["SAR"]],
  SB: [["en", "pis"], ["Pacific/Guadalcanal"], ["SBD"]],
  SC: [["crs", "en", "fr"], ["Indian/Mahe"], ["SCR"]],
  SD: [["apd", "ar", "en"], ["Africa/Khartoum"], ["SDG"]],
  SE: [["en", "fi", "sv"], ["Europe/Stockholm"], ["SEK"]],
  SG: [["en", "ms", "ta", "zh"], ["Asia/Singapore"], ["SGD"]],
  SH: [["en"], ["Atlantic/St_Helena"], ["SHP"]],
  SI: [["de", "en", "hr", "sl", "vec"], ["Europe/Ljubljana"], ["EUR"]],
  SJ: [["nb", "ru"], ["Arctic/Longyearbyen"], ["NOK"]],
  SK: [["cs", "de", "en", "sk"], ["Europe/Bratislava"], ["EUR"]],
  SL: [["en", "kri", "men", "tem"], ["Africa/Freetown"], ["SLE"]],
  SM: [["it"], ["Europe/San_Marino"], ["EUR"]],
  SN: [["bjt", "bsc", "dyo", "ff", "fr", "knf", "mey", "mfv", "sav", "snf", "srr", "tnr", "wo"], ["Africa/Dakar"], ["XOF"]],
  SO: [["ar", "so"], ["Africa/Mogadishu"], ["SOS"]],
  SR: [["nl", "srn"], ["America/Paramaribo"], ["SRD"]],
  SS: [["ar", "en"], ["Africa/Juba"], ["SSP"]],
  ST: [["fr", "pt"], ["Africa/Sao_Tome"], ["STN"]],
  SV: [["es"], ["America/El_Salvador"], ["USD"]],
  SX: [["en", "nl"], ["America/Lower_Princes"], ["XCG"]],
  SY: [["apc", "ar"], ["Asia/Damascus"], ["SYP"]],
  SZ: [["en", "ss"], ["Africa/Mbabane"], ["SZL"]],
  TC: [["en"], ["America/Grand_Turk"], ["USD"]],
  TD: [["ar", "fr"], ["Africa/Ndjamena"], ["XAF"]],
  TF: [["fr"], ["Indian/Kerguelen"], ["EUR"]],
  TG: [["fr"], ["Africa/Lome"], ["XOF"]],
  TH: [["en", "th", "tts"], ["Asia/Bangkok"], ["THB"]],
  TJ: [["tg"], ["Asia/Dushanbe"], ["TJS"]],
  TK: [["en", "sm", "tkl"], ["Pacific/Fakaofo"], ["NZD"]],
  TL: [["pt", "tet"], ["Asia/Dili"], ["USD"]],
  TM: [["tk"], ["Asia/Ashgabat"], ["TMT"]],
  TN: [["aeb", "ar", "fr"], ["Africa/Tunis"], ["TND"]],
  TO: [["en", "to"], ["Pacific/Tongatapu"], ["TOP"]],
  TR: [["tr"], ["Europe/Istanbul"], ["TRY"]],
  TT: [["en"], ["America/Port_of_Spain"], ["TTD"]],
  TV: [["en", "tvl"], ["Pacific/Funafuti"], ["AUD"]],
  TW: [["hak", "nan", "zh"], ["Asia/Taipei"], ["TWD"]],
  TZ: [["en", "sw"], ["Africa/Dar_es_Salaam"], ["TZS"]],
  UA: [["ru", "uk"], ["Europe/Simferopol", "Europe/Kyiv"], ["UAH"]],
  UG: [["en", "sw"], ["Africa/Kampala"], ["UGX"]],
  UM: [["en"], ["Pacific/Midway", "Pacific/Wake"], ["USD"]],
  US: [["en", "es", "haw"], ["America/New_York", "America/Detroit", "America/Kentucky/Louisville", "America/Kentucky/Monticello", "America/Indiana/Indianapolis", "America/Indiana/Vincennes", "America/Indiana/Winamac", "America/Indiana/Marengo", "America/Indiana/Petersburg", "America/Indiana/Vevay", "America/Chicago", "America/Indiana/Tell_City", "America/Indiana/Knox", "America/Menominee", "America/North_Dakota/Center", "America/North_Dakota/New_Salem", "America/North_Dakota/Beulah", "America/Denver", "America/Boise", "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "America/Juneau", "America/Sitka", "America/Metlakatla", "America/Yakutat", "America/Nome", "America/Adak", "Pacific/Honolulu"], ["USD"]],
  UY: [["es"], ["America/Montevideo"], ["UYU"]],
  UZ: [["uz"], ["Asia/Samarkand", "Asia/Tashkent"], ["UZS"]],
  VA: [["it", "la"], ["Europe/Vatican"], ["EUR"]],
  VC: [["en"], ["America/St_Vincent"], ["XCD"]],
  VE: [["es"], ["America/Caracas"], ["VES"]],
  VG: [["en"], ["America/Tortola"], ["USD"]],
  VI: [["en"], ["America/St_Thomas"], ["USD"]],
  VN: [["vi"], ["Asia/Ho_Chi_Minh"], ["VND"]],
  VU: [["bi", "en", "fr"], ["Pacific/Efate"], ["VUV"]],
  WF: [["fr", "fud", "wls"], ["Pacific/Wallis"], ["XPF"]],
  WS: [["en", "sm"], ["Pacific/Apia"], ["WST"]],
  XK: [["aln", "sq", "sr"], [], ["EUR"]],
  YE: [["ar"], ["Asia/Aden"], ["YER"]],
  YT: [["buc", "fr", "swb"], ["Indian/Mayotte"], ["EUR"]],
  ZA: [["af", "en", "nr", "nso", "ss", "st", "tn", "ts", "ve", "xh", "zu"], ["Africa/Johannesburg"], ["ZAR"]],
  ZM: [["bem", "en"], ["Africa/Lusaka"], ["ZMW"]],
  ZW: [["en", "nd", "sn"], ["Africa/Harare"], ["ZWG", "USD"]]
};
const windowsZones = {
 "Afghanistan Standard Time": {
  "AF": [
   "Asia/Kabul"
  ]
 },
 "Alaskan Standard Time": {
  "US": [
   "America/Anchorage",
   "America/Juneau",
   "America/Metlakatla",
   "America/Nome",
   "America/Sitka",
   "America/Yakutat"
  ]
 },
 "Aleutian Standard Time": {
  "US": [
   "America/Adak"
  ]
 },
 "Altai Standard Time": {
  "RU": [
   "Asia/Barnaul"
  ]
 },
 "Arab Standard Time": {
  "BH": [
   "Asia/Bahrain"
  ],
  "KW": [
   "Asia/Kuwait"
  ],
  "QA": [
   "Asia/Qatar"
  ],
  "SA": [
   "Asia/Riyadh"
  ],
  "YE": [
   "Asia/Aden"
  ]
 },
 "Arabian Standard Time": {
  "AE": [
   "Asia/Dubai"
  ],
  "OM": [
   "Asia/Muscat"
  ]
 },
 "Arabic Standard Time": {
  "IQ": [
   "Asia/Baghdad"
  ]
 },
 "Argentina Standard Time": {
  "AR": [
   "America/Buenos_Aires",
   "America/Argentina/La_Rioja",
   "America/Argentina/Rio_Gallegos",
   "America/Argentina/Salta",
   "America/Argentina/San_Juan",
   "America/Argentina/San_Luis",
   "America/Argentina/Tucuman",
   "America/Argentina/Ushuaia",
   "America/Catamarca",
   "America/Cordoba",
   "America/Jujuy",
   "America/Mendoza"
  ]
 },
 "Astrakhan Standard Time": {
  "RU": [
   "Europe/Astrakhan",
   "Europe/Ulyanovsk"
  ]
 },
 "Atlantic Standard Time": {
  "BM": [
   "Atlantic/Bermuda"
  ],
  "CA": [
   "America/Halifax",
   "America/Glace_Bay",
   "America/Goose_Bay",
   "America/Moncton"
  ],
  "GL": [
   "America/Thule"
  ]
 },
 "AUS Central Standard Time": {
  "AU": [
   "Australia/Darwin"
  ]
 },
 "Aus Central W. Standard Time": {
  "AU": [
   "Australia/Eucla"
  ]
 },
 "AUS Eastern Standard Time": {
  "AU": [
   "Australia/Sydney",
   "Australia/Melbourne"
  ]
 },
 "Azerbaijan Standard Time": {
  "AZ": [
   "Asia/Baku"
  ]
 },
 "Azores Standard Time": {
  "GL": [
   "America/Scoresbysund"
  ],
  "PT": [
   "Atlantic/Azores"
  ]
 },
 "Bahia Standard Time": {
  "BR": [
   "America/Bahia"
  ]
 },
 "Bangladesh Standard Time": {
  "BD": [
   "Asia/Dhaka"
  ],
  "BT": [
   "Asia/Thimphu"
  ]
 },
 "Belarus Standard Time": {
  "BY": [
   "Europe/Minsk"
  ]
 },
 "Bougainville Standard Time": {
  "PG": [
   "Pacific/Bougainville"
  ]
 },
 "Canada Central Standard Time": {
  "CA": [
   "America/Regina",
   "America/Swift_Current"
  ]
 },
 "Cape Verde Standard Time": {
  "CV": [
   "Atlantic/Cape_Verde"
  ]
 },
 "Caucasus Standard Time": {
  "AM": [
   "Asia/Yerevan"
  ]
 },
 "Cen. Australia Standard Time": {
  "AU": [
   "Australia/Adelaide",
   "Australia/Broken_Hill"
  ]
 },
 "Central America Standard Time": {
  "BZ": [
   "America/Belize"
  ],
  "CR": [
   "America/Costa_Rica"
  ],
  "EC": [
   "Pacific/Galapagos"
  ],
  "GT": [
   "America/Guatemala"
  ],
  "HN": [
   "America/Tegucigalpa"
  ],
  "NI": [
   "America/Managua"
  ],
  "SV": [
   "America/El_Salvador"
  ]
 },
 "Central Asia Standard Time": {
  "AQ": [
   "Antarctica/Vostok"
  ],
  "CN": [
   "Asia/Urumqi"
  ],
  "IO": [
   "Indian/Chagos"
  ],
  "KG": [
   "Asia/Bishkek"
  ]
 },
 "Central Brazilian Standard Time": {
  "BR": [
   "America/Cuiaba",
   "America/Campo_Grande"
  ]
 },
 "Central Europe Standard Time": {
  "AL": [
   "Europe/Tirane"
  ],
  "CZ": [
   "Europe/Prague"
  ],
  "HU": [
   "Europe/Budapest"
  ],
  "ME": [
   "Europe/Podgorica"
  ],
  "RS": [
   "Europe/Belgrade"
  ],
  "SI": [
   "Europe/Ljubljana"
  ],
  "SK": [
   "Europe/Bratislava"
  ]
 },
 "Central European Standard Time": {
  "BA": [
   "Europe/Sarajevo"
  ],
  "HR": [
   "Europe/Zagreb"
  ],
  "MK": [
   "Europe/Skopje"
  ],
  "PL": [
   "Europe/Warsaw"
  ]
 },
 "Central Pacific Standard Time": {
  "AQ": [
   "Antarctica/Casey"
  ],
  "FM": [
   "Pacific/Ponape",
   "Pacific/Kosrae"
  ],
  "NC": [
   "Pacific/Noumea"
  ],
  "SB": [
   "Pacific/Guadalcanal"
  ],
  "VU": [
   "Pacific/Efate"
  ]
 },
 "Central Standard Time": {
  "CA": [
   "America/Winnipeg",
   "America/Rankin_Inlet",
   "America/Resolute"
  ],
  "MX": [
   "America/Matamoros",
   "America/Ojinaga"
  ],
  "US": [
   "America/Chicago",
   "America/Indiana/Knox",
   "America/Indiana/Tell_City",
   "America/Menominee",
   "America/North_Dakota/Beulah",
   "America/North_Dakota/Center",
   "America/North_Dakota/New_Salem"
  ]
 },
 "Central Standard Time (Mexico)": {
  "MX": [
   "America/Mexico_City",
   "America/Bahia_Banderas",
   "America/Merida",
   "America/Monterrey",
   "America/Chihuahua"
  ]
 },
 "Chatham Islands Standard Time": {
  "NZ": [
   "Pacific/Chatham"
  ]
 },
 "China Standard Time": {
  "CN": [
   "Asia/Shanghai"
  ],
  "HK": [
   "Asia/Hong_Kong"
  ],
  "MO": [
   "Asia/Macau"
  ]
 },
 "Cuba Standard Time": {
  "CU": [
   "America/Havana"
  ]
 },
 "E. Africa Standard Time": {
  "AQ": [
   "Antarctica/Syowa"
  ],
  "DJ": [
   "Africa/Djibouti"
  ],
  "ER": [
   "Africa/Asmera"
  ],
  "ET": [
   "Africa/Addis_Ababa"
  ],
  "KE": [
   "Africa/Nairobi"
  ],
  "KM": [
   "Indian/Comoro"
  ],
  "MG": [
   "Indian/Antananarivo"
  ],
  "SO": [
   "Africa/Mogadishu"
  ],
  "TZ": [
   "Africa/Dar_es_Salaam"
  ],
  "UG": [
   "Africa/Kampala"
  ],
  "YT": [
   "Indian/Mayotte"
  ]
 },
 "E. Australia Standard Time": {
  "AU": [
   "Australia/Brisbane",
   "Australia/Lindeman"
  ]
 },
 "E. Europe Standard Time": {
  "MD": [
   "Europe/Chisinau"
  ]
 },
 "E. South America Standard Time": {
  "BR": [
   "America/Sao_Paulo"
  ]
 },
 "Easter Island Standard Time": {
  "CL": [
   "Pacific/Easter"
  ]
 },
 "Eastern Standard Time": {
  "BS": [
   "America/Nassau"
  ],
  "CA": [
   "America/Toronto",
   "America/Iqaluit"
  ],
  "US": [
   "America/New_York",
   "America/Detroit",
   "America/Indiana/Petersburg",
   "America/Indiana/Vincennes",
   "America/Indiana/Winamac",
   "America/Kentucky/Monticello",
   "America/Louisville"
  ]
 },
 "Eastern Standard Time (Mexico)": {
  "MX": [
   "America/Cancun"
  ]
 },
 "Egypt Standard Time": {
  "EG": [
   "Africa/Cairo"
  ]
 },
 "Ekaterinburg Standard Time": {
  "RU": [
   "Asia/Yekaterinburg"
  ]
 },
 "Fiji Standard Time": {
  "FJ": [
   "Pacific/Fiji"
  ]
 },
 "FLE Standard Time": {
  "AX": [
   "Europe/Mariehamn"
  ],
  "BG": [
   "Europe/Sofia"
  ],
  "EE": [
   "Europe/Tallinn"
  ],
  "FI": [
   "Europe/Helsinki"
  ],
  "LT": [
   "Europe/Vilnius"
  ],
  "LV": [
   "Europe/Riga"
  ],
  "UA": [
   "Europe/Kiev"
  ]
 },
 "Georgian Standard Time": {
  "GE": [
   "Asia/Tbilisi"
  ]
 },
 "GMT Standard Time": {
  "ES": [
   "Atlantic/Canary"
  ],
  "FO": [
   "Atlantic/Faeroe"
  ],
  "GB": [
   "Europe/London"
  ],
  "GG": [
   "Europe/Guernsey"
  ],
  "IE": [
   "Europe/Dublin"
  ],
  "IM": [
   "Europe/Isle_of_Man"
  ],
  "JE": [
   "Europe/Jersey"
  ],
  "PT": [
   "Europe/Lisbon",
   "Atlantic/Madeira"
  ]
 },
 "Greenland Standard Time": {
  "GL": [
   "America/Godthab"
  ]
 },
 "Greenwich Standard Time": {
  "BF": [
   "Africa/Ouagadougou"
  ],
  "CI": [
   "Africa/Abidjan"
  ],
  "GH": [
   "Africa/Accra"
  ],
  "GL": [
   "America/Danmarkshavn"
  ],
  "GM": [
   "Africa/Banjul"
  ],
  "GN": [
   "Africa/Conakry"
  ],
  "GW": [
   "Africa/Bissau"
  ],
  "IS": [
   "Atlantic/Reykjavik"
  ],
  "LR": [
   "Africa/Monrovia"
  ],
  "ML": [
   "Africa/Bamako"
  ],
  "MR": [
   "Africa/Nouakchott"
  ],
  "SH": [
   "Atlantic/St_Helena"
  ],
  "SL": [
   "Africa/Freetown"
  ],
  "SN": [
   "Africa/Dakar"
  ],
  "TG": [
   "Africa/Lome"
  ]
 },
 "GTB Standard Time": {
  "CY": [
   "Asia/Nicosia",
   "Asia/Famagusta"
  ],
  "GR": [
   "Europe/Athens"
  ],
  "RO": [
   "Europe/Bucharest"
  ]
 },
 "Haiti Standard Time": {
  "HT": [
   "America/Port-au-Prince"
  ]
 },
 "Hawaiian Standard Time": {
  "CK": [
   "Pacific/Rarotonga"
  ],
  "PF": [
   "Pacific/Tahiti"
  ],
  "US": [
   "Pacific/Honolulu"
  ]
 },
 "India Standard Time": {
  "IN": [
   "Asia/Calcutta"
  ]
 },
 "Iran Standard Time": {
  "IR": [
   "Asia/Tehran"
  ]
 },
 "Israel Standard Time": {
  "IL": [
   "Asia/Jerusalem"
  ]
 },
 "Jordan Standard Time": {
  "JO": [
   "Asia/Amman"
  ]
 },
 "Kaliningrad Standard Time": {
  "RU": [
   "Europe/Kaliningrad"
  ]
 },
 "Korea Standard Time": {
  "KR": [
   "Asia/Seoul"
  ]
 },
 "Libya Standard Time": {
  "LY": [
   "Africa/Tripoli"
  ]
 },
 "Line Islands Standard Time": {
  "KI": [
   "Pacific/Kiritimati"
  ]
 },
 "Lord Howe Standard Time": {
  "AU": [
   "Australia/Lord_Howe"
  ]
 },
 "Magadan Standard Time": {
  "RU": [
   "Asia/Magadan"
  ]
 },
 "Magallanes Standard Time": {
  "CL": [
   "America/Punta_Arenas"
  ]
 },
 "Marquesas Standard Time": {
  "PF": [
   "Pacific/Marquesas"
  ]
 },
 "Mauritius Standard Time": {
  "MU": [
   "Indian/Mauritius"
  ],
  "RE": [
   "Indian/Reunion"
  ],
  "SC": [
   "Indian/Mahe"
  ]
 },
 "Middle East Standard Time": {
  "LB": [
   "Asia/Beirut"
  ]
 },
 "Montevideo Standard Time": {
  "UY": [
   "America/Montevideo"
  ]
 },
 "Morocco Standard Time": {
  "EH": [
   "Africa/El_Aaiun"
  ],
  "MA": [
   "Africa/Casablanca"
  ]
 },
 "Mountain Standard Time": {
  "CA": [
   "America/Edmonton",
   "America/Cambridge_Bay",
   "America/Inuvik"
  ],
  "MX": [
   "America/Ciudad_Juarez"
  ],
  "US": [
   "America/Denver",
   "America/Boise"
  ]
 },
 "Mountain Standard Time (Mexico)": {
  "MX": [
   "America/Mazatlan"
  ]
 },
 "Myanmar Standard Time": {
  "CC": [
   "Indian/Cocos"
  ],
  "MM": [
   "Asia/Rangoon"
  ]
 },
 "N. Central Asia Standard Time": {
  "RU": [
   "Asia/Novosibirsk"
  ]
 },
 "Namibia Standard Time": {
  "NA": [
   "Africa/Windhoek"
  ]
 },
 "Nepal Standard Time": {
  "NP": [
   "Asia/Katmandu"
  ]
 },
 "New Zealand Standard Time": {
  "AQ": [
   "Antarctica/McMurdo"
  ],
  "NZ": [
   "Pacific/Auckland"
  ]
 },
 "Newfoundland Standard Time": {
  "CA": [
   "America/St_Johns"
  ]
 },
 "Norfolk Standard Time": {
  "NF": [
   "Pacific/Norfolk"
  ]
 },
 "North Asia East Standard Time": {
  "RU": [
   "Asia/Irkutsk"
  ]
 },
 "North Asia Standard Time": {
  "RU": [
   "Asia/Krasnoyarsk",
   "Asia/Novokuznetsk"
  ]
 },
 "North Korea Standard Time": {
  "KP": [
   "Asia/Pyongyang"
  ]
 },
 "Omsk Standard Time": {
  "RU": [
   "Asia/Omsk"
  ]
 },
 "Pacific SA Standard Time": {
  "CL": [
   "America/Santiago"
  ]
 },
 "Pacific Standard Time": {
  "CA": [
   "America/Vancouver"
  ],
  "US": [
   "America/Los_Angeles"
  ]
 },
 "Pacific Standard Time (Mexico)": {
  "MX": [
   "America/Tijuana"
  ]
 },
 "Pakistan Standard Time": {
  "PK": [
   "Asia/Karachi"
  ]
 },
 "Paraguay Standard Time": {
  "PY": [
   "America/Asuncion"
  ]
 },
 "Qyzylorda Standard Time": {
  "KZ": [
   "Asia/Qyzylorda"
  ]
 },
 "Romance Standard Time": {
  "BE": [
   "Europe/Brussels"
  ],
  "DK": [
   "Europe/Copenhagen"
  ],
  "ES": [
   "Europe/Madrid",
   "Africa/Ceuta"
  ],
  "FR": [
   "Europe/Paris"
  ]
 },
 "Russia Time Zone 3": {
  "RU": [
   "Europe/Samara"
  ]
 },
 "Russia Time Zone 10": {
  "RU": [
   "Asia/Srednekolymsk"
  ]
 },
 "Russia Time Zone 11": {
  "RU": [
   "Asia/Kamchatka",
   "Asia/Anadyr"
  ]
 },
 "Russian Standard Time": {
  "RU": [
   "Europe/Moscow",
   "Europe/Kirov"
  ],
  "UA": [
   "Europe/Simferopol"
  ]
 },
 "SA Eastern Standard Time": {
  "AQ": [
   "Antarctica/Rothera",
   "Antarctica/Palmer"
  ],
  "BR": [
   "America/Fortaleza",
   "America/Belem",
   "America/Maceio",
   "America/Recife",
   "America/Santarem"
  ],
  "FK": [
   "Atlantic/Stanley"
  ],
  "GF": [
   "America/Cayenne"
  ],
  "SR": [
   "America/Paramaribo"
  ]
 },
 "SA Pacific Standard Time": {
  "BR": [
   "America/Rio_Branco",
   "America/Eirunepe"
  ],
  "CA": [
   "America/Coral_Harbour"
  ],
  "CO": [
   "America/Bogota"
  ],
  "EC": [
   "America/Guayaquil"
  ],
  "JM": [
   "America/Jamaica"
  ],
  "KY": [
   "America/Cayman"
  ],
  "PA": [
   "America/Panama"
  ],
  "PE": [
   "America/Lima"
  ]
 },
 "SA Western Standard Time": {
  "AG": [
   "America/Antigua"
  ],
  "AI": [
   "America/Anguilla"
  ],
  "AW": [
   "America/Aruba"
  ],
  "BB": [
   "America/Barbados"
  ],
  "BL": [
   "America/St_Barthelemy"
  ],
  "BO": [
   "America/La_Paz"
  ],
  "BQ": [
   "America/Kralendijk"
  ],
  "BR": [
   "America/Manaus",
   "America/Boa_Vista",
   "America/Porto_Velho"
  ],
  "CA": [
   "America/Blanc-Sablon"
  ],
  "CW": [
   "America/Curacao"
  ],
  "DM": [
   "America/Dominica"
  ],
  "DO": [
   "America/Santo_Domingo"
  ],
  "GD": [
   "America/Grenada"
  ],
  "GP": [
   "America/Guadeloupe"
  ],
  "GY": [
   "America/Guyana"
  ],
  "KN": [
   "America/St_Kitts"
  ],
  "LC": [
   "America/St_Lucia"
  ],
  "MF": [
   "America/Marigot"
  ],
  "MQ": [
   "America/Martinique"
  ],
  "MS": [
   "America/Montserrat"
  ],
  "PR": [
   "America/Puerto_Rico"
  ],
  "SX": [
   "America/Lower_Princes"
  ],
  "TT": [
   "America/Port_of_Spain"
  ],
  "VC": [
   "America/St_Vincent"
  ],
  "VG": [
   "America/Tortola"
  ],
  "VI": [
   "America/St_Thomas"
  ]
 },
 "Saint Pierre Standard Time": {
  "PM": [
   "America/Miquelon"
  ]
 },
 "Sakhalin Standard Time": {
  "RU": [
   "Asia/Sakhalin"
  ]
 },
 "Samoa Standard Time": {
  "WS": [
   "Pacific/Apia"
  ]
 },
 "Sao Tome Standard Time": {
  "ST": [
   "Africa/Sao_Tome"
  ]
 },
 "Saratov Standard Time": {
  "RU": [
   "Europe/Saratov"
  ]
 },
 "SE Asia Standard Time": {
  "AQ": [
   "Antarctica/Davis"
  ],
  "CX": [
   "Indian/Christmas"
  ],
  "ID": [
   "Asia/Jakarta",
   "Asia/Pontianak"
  ],
  "KH": [
   "Asia/Phnom_Penh"
  ],
  "LA": [
   "Asia/Vientiane"
  ],
  "TH": [
   "Asia/Bangkok"
  ],
  "VN": [
   "Asia/Saigon"
  ]
 },
 "Singapore Standard Time": {
  "BN": [
   "Asia/Brunei"
  ],
  "ID": [
   "Asia/Makassar"
  ],
  "MY": [
   "Asia/Kuala_Lumpur",
   "Asia/Kuching"
  ],
  "PH": [
   "Asia/Manila"
  ],
  "SG": [
   "Asia/Singapore"
  ]
 },
 "South Africa Standard Time": {
  "BI": [
   "Africa/Bujumbura"
  ],
  "BW": [
   "Africa/Gaborone"
  ],
  "CD": [
   "Africa/Lubumbashi"
  ],
  "LS": [
   "Africa/Maseru"
  ],
  "MW": [
   "Africa/Blantyre"
  ],
  "MZ": [
   "Africa/Maputo"
  ],
  "RW": [
   "Africa/Kigali"
  ],
  "SZ": [
   "Africa/Mbabane"
  ],
  "ZA": [
   "Africa/Johannesburg"
  ],
  "ZM": [
   "Africa/Lusaka"
  ],
  "ZW": [
   "Africa/Harare"
  ]
 },
 "South Sudan Standard Time": {
  "SS": [
   "Africa/Juba"
  ]
 },
 "Sri Lanka Standard Time": {
  "LK": [
   "Asia/Colombo"
  ]
 },
 "Sudan Standard Time": {
  "SD": [
   "Africa/Khartoum"
  ]
 },
 "Syria Standard Time": {
  "SY": [
   "Asia/Damascus"
  ]
 },
 "Taipei Standard Time": {
  "TW": [
   "Asia/Taipei"
  ]
 },
 "Tasmania Standard Time": {
  "AU": [
   "Australia/Hobart",
   "Antarctica/Macquarie"
  ]
 },
 "Tocantins Standard Time": {
  "BR": [
   "America/Araguaina"
  ]
 },
 "Tokyo Standard Time": {
  "ID": [
   "Asia/Jayapura"
  ],
  "JP": [
   "Asia/Tokyo"
  ],
  "PW": [
   "Pacific/Palau"
  ],
  "TL": [
   "Asia/Dili"
  ]
 },
 "Tomsk Standard Time": {
  "RU": [
   "Asia/Tomsk"
  ]
 },
 "Tonga Standard Time": {
  "TO": [
   "Pacific/Tongatapu"
  ]
 },
 "Transbaikal Standard Time": {
  "RU": [
   "Asia/Chita"
  ]
 },
 "Turkey Standard Time": {
  "TR": [
   "Europe/Istanbul"
  ]
 },
 "Turks And Caicos Standard Time": {
  "TC": [
   "America/Grand_Turk"
  ]
 },
 "Ulaanbaatar Standard Time": {
  "MN": [
   "Asia/Ulaanbaatar"
  ]
 },
 "US Eastern Standard Time": {
  "US": [
   "America/Indianapolis",
   "America/Indiana/Marengo",
   "America/Indiana/Vevay"
  ]
 },
 "US Mountain Standard Time": {
  "CA": [
   "America/Creston",
   "America/Dawson_Creek",
   "America/Fort_Nelson"
  ],
  "MX": [
   "America/Hermosillo"
  ],
  "US": [
   "America/Phoenix"
  ]
 },
 "UTC-02": {
  "BR": [
   "America/Noronha"
  ],
  "GS": [
   "Atlantic/South_Georgia"
  ]
 },
 "UTC-08": {
  "PN": [
   "Pacific/Pitcairn"
  ]
 },
 "UTC-09": {
  "PF": [
   "Pacific/Gambier"
  ]
 },
 "UTC-11": {
  "AS": [
   "Pacific/Pago_Pago"
  ],
  "NU": [
   "Pacific/Niue"
  ],
  "UM": [
   "Pacific/Midway"
  ]
 },
 "UTC+12": {
  "KI": [
   "Pacific/Tarawa"
  ],
  "MH": [
   "Pacific/Majuro",
   "Pacific/Kwajalein"
  ],
  "NR": [
   "Pacific/Nauru"
  ],
  "TV": [
   "Pacific/Funafuti"
  ],
  "UM": [
   "Pacific/Wake"
  ],
  "WF": [
   "Pacific/Wallis"
  ]
 },
 "UTC+13": {
  "KI": [
   "Pacific/Enderbury"
  ],
  "TK": [
   "Pacific/Fakaofo"
  ]
 },
 "Venezuela Standard Time": {
  "VE": [
   "America/Caracas"
  ]
 },
 "Vladivostok Standard Time": {
  "RU": [
   "Asia/Vladivostok",
   "Asia/Ust-Nera"
  ]
 },
 "Volgograd Standard Time": {
  "RU": [
   "Europe/Volgograd"
  ]
 },
 "W. Australia Standard Time": {
  "AU": [
   "Australia/Perth"
  ]
 },
 "W. Central Africa Standard Time": {
  "AO": [
   "Africa/Luanda"
  ],
  "BJ": [
   "Africa/Porto-Novo"
  ],
  "CD": [
   "Africa/Kinshasa"
  ],
  "CF": [
   "Africa/Bangui"
  ],
  "CG": [
   "Africa/Brazzaville"
  ],
  "CM": [
   "Africa/Douala"
  ],
  "DZ": [
   "Africa/Algiers"
  ],
  "GA": [
   "Africa/Libreville"
  ],
  "GQ": [
   "Africa/Malabo"
  ],
  "NE": [
   "Africa/Niamey"
  ],
  "NG": [
   "Africa/Lagos"
  ],
  "TD": [
   "Africa/Ndjamena"
  ],
  "TN": [
   "Africa/Tunis"
  ]
 },
 "W. Europe Standard Time": {
  "AD": [
   "Europe/Andorra"
  ],
  "AT": [
   "Europe/Vienna"
  ],
  "CH": [
   "Europe/Zurich"
  ],
  "DE": [
   "Europe/Berlin",
   "Europe/Busingen"
  ],
  "GI": [
   "Europe/Gibraltar"
  ],
  "IT": [
   "Europe/Rome"
  ],
  "LI": [
   "Europe/Vaduz"
  ],
  "LU": [
   "Europe/Luxembourg"
  ],
  "MC": [
   "Europe/Monaco"
  ],
  "MT": [
   "Europe/Malta"
  ],
  "NL": [
   "Europe/Amsterdam"
  ],
  "NO": [
   "Europe/Oslo"
  ],
  "SE": [
   "Europe/Stockholm"
  ],
  "SJ": [
   "Arctic/Longyearbyen"
  ],
  "SM": [
   "Europe/San_Marino"
  ],
  "VA": [
   "Europe/Vatican"
  ]
 },
 "W. Mongolia Standard Time": {
  "MN": [
   "Asia/Hovd"
  ]
 },
 "West Asia Standard Time": {
  "AQ": [
   "Antarctica/Mawson"
  ],
  "KZ": [
   "Asia/Oral",
   "Asia/Almaty",
   "Asia/Aqtau",
   "Asia/Aqtobe",
   "Asia/Atyrau",
   "Asia/Qostanay"
  ],
  "MV": [
   "Indian/Maldives"
  ],
  "TF": [
   "Indian/Kerguelen"
  ],
  "TJ": [
   "Asia/Dushanbe"
  ],
  "TM": [
   "Asia/Ashgabat"
  ],
  "UZ": [
   "Asia/Tashkent",
   "Asia/Samarkand"
  ]
 },
 "West Bank Standard Time": {
  "PS": [
   "Asia/Hebron",
   "Asia/Gaza"
  ]
 },
 "West Pacific Standard Time": {
  "AQ": [
   "Antarctica/DumontDUrville"
  ],
  "FM": [
   "Pacific/Truk"
  ],
  "GU": [
   "Pacific/Guam"
  ],
  "MP": [
   "Pacific/Saipan"
  ],
  "PG": [
   "Pacific/Port_Moresby"
  ]
 },
 "Yakutsk Standard Time": {
  "RU": [
   "Asia/Yakutsk",
   "Asia/Khandyga"
  ]
 },
 "Yukon Standard Time": {
  "CA": [
   "America/Whitehorse",
   "America/Dawson"
  ]
 }
};
