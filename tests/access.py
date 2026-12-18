"""Accessibility tree, mobile layout and large print smoke checks."""
import subprocess,os,json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_PATH','/tmp/chromium'),args=['--no-sandbox','--no-proxy-server'])
 page=b.new_page(viewport={'width':320,'height':720},has_touch=True,is_mobile=True)
 base='http://127.0.0.1:4199'
 page.goto(base+'/')
 page.wait_for_selector('#chart')
 for s in ['#q','#plus','#eventsLayer','#play','#chart [data-zone="IN-27"]']:
  snap=page.locator(s).aria_snapshot()
  print(s,snap[:140])
  if s!='#eventsLayer':assert len(snap)>7
 page.locator('#list').tap()
 page.locator('[data-region="Punjab"]').tap()
 page.locator('[data-district="IN-27"]').tap()
 page.locator('#panel .solid').tap()
 page.wait_for_selector('#names li')
 assert page.url.endswith('/district/IN-27/')
 print('Touch path opens Amritsar at 320 px')
 page.locator('#lang').tap()
 page.wait_for_function('document.documentElement.lang==="hi"')
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print('Hindi district',page.locator('h1').inner_text())
 page.evaluate('localStorage.clear()')
 page.close()
 page=b.new_page()
 for d in sorted(json.load(open('data/public/districts.json')),key=lambda x:-x['count'])[:10]:
  page.goto(base+'/district/'+d['key']+'/')
  page.wait_for_selector('#names li')
  page.evaluate('document.fonts.ready')
  f='/tmp/'+d['key']+'.pdf'
  page.pdf(path=f,prefer_css_page_size=True)
  info=subprocess.check_output(['pdfinfo',f]).decode()
  pages=int([s.split()[-1] for s in info.splitlines() if s.startswith('Pages:')][0])
  print(d['name'],d['count'],pages,'page(s)')
  assert pages==1
 b.close()
