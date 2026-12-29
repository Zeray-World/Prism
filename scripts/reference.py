"""Optional refresh of the offline tables. Usage: python3 scripts/reference.py path/to/cldr-core /usr/share/zoneinfo"""
from pathlib import Path
import json
import sys

cldr = Path(sys.argv[1])
zoneinfo = Path(sys.argv[2])
data = json.loads((cldr/'supplemental/territoryInfo.json').read_text(encoding='utf8'))['supplemental']
currency = json.loads((cldr/'supplemental/currencyData.json').read_text(encoding='utf8'))['supplemental']['currencyData']['region']
zones = {}
for line in (zoneinfo/'zone.tab').read_text(encoding='utf8').splitlines():
    if line and not line.startswith('#'):
        iso, _, tz, *_ = line.split()
        zones.setdefault(iso, []).append(tz)
result = {}
for iso in sorted(set(zones) | {'XK','BV','HM'}):
    populations = data['territoryInfo'].get(iso, {}).get('languagePopulation',{})
    languages = {lang.split('_')[0] for lang, x in populations.items()
                 if x.get('_officialStatus') in ('official','de_facto_official','official_regional')
                 or float(x['_populationPercent']) >= 20}
    money = [k for record in currency.get(iso,[]) for k,period in record.items() if period.get('_tender')!='false' and '_to' not in period]
    result[iso] = [sorted(languages),zones.get(iso,[]),money]
out = Path(__file__).resolve().parents[1]/'ui/reference.js'
version = zoneinfo.joinpath('tzdata.zi').read_text().splitlines()[0].split()[-1]
out.write_text('// Unicode CLDR 47 (see THIRD_PARTY.txt) and public-domain IANA zone.tab.\n'
               + 'const referenceVersion = '+json.dumps({'cldr':data['version']['_cldrVersion'],'tz':version})+';\n'
               + 'const places = {\n' + ',\n'.join(f'  {code}: '+json.dumps(row) for code,row in result.items())+'\n};\n',encoding='utf8')
print(len(result),'places')

windows = {}
for record in json.loads((cldr/'supplemental/windowsZones.json').read_text(encoding='utf8'))['supplemental']['windowsZones']['mapTimezones']:
    z = record['mapZone']
    if z['_territory'] in result:
        windows.setdefault(z['_other'], {})[z['_territory']] = z['_type'].split()
with out.open('a', encoding='utf8') as f:
    f.write('const windowsZones = '+json.dumps(windows,indent=1)+';\n')
