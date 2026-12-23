import json,unittest
from pathlib import Path

class Evidence(unittest.TestCase):
    def test_edition(self):
        path=Path('web/data')
        self.assertEqual(json.loads(Path('config/edition.json').read_text())['reviewed'],'2026-12-22')
        import datetime
        d=json.loads((path/'ships.json').read_text())
        r=d['rows']
        self.assertEqual(len({s['ship'].upper() for s in r}),207)
        self.assertEqual(sum(bool(s['perfect']) for s in r),45)
        self.assertEqual(sum(bool(s['perfect']) and s['perfect']<s['date'] for s in r),15)
        self.assertEqual(sum(len(s['calls']) for s in r),572)
        self.assertEqual(len(d['orphan']),117)
        for s in r:
            self.assertTrue(0 <= s['score'] <= 100)
            datetime.date.fromisoformat(s['date'])
            if s['perfect']:datetime.date.fromisoformat(s['perfect'])
        for port,date in [c for s in r for c in s['calls']]+[c[1:] for c in d['orphan']]:
            self.assertIn(port,['VAN','VIC'])
            self.assertEqual(datetime.date.fromisoformat(date).year,2027)
