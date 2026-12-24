"""Read public XML sitemaps and find whole-word URL matches for 'dumber'."""
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlsplit,unquote
from xml.etree import ElementTree as xml
import re
for month in ('2023-07','2025-09'):
    url = f'https://www.businessinsider.com/sitemap/{month}.xml'
    p=Path('bi',month+'.txt')
    if p.exists():
        urls = set(p.read_text().splitlines())
    else:
        with urlopen(url) as r:
            urls = {x.text for x in xml.parse(r).findall('{*}url/{*}loc')}
    matches = [u for u in sorted(urls)
               if re.search(r'(?:^|/|-)dumber(?:-|/|$)', unquote(urlsplit(u).path).lower())]
    print(month, len(matches), 'matches in', len(urls), 'distinct URLs')
    for u in matches: print('   ', u)
