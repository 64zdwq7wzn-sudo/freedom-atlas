import sys,pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=sys.argv[2] if len(sys.argv)>2 else '/tmp/chromium',args=['--no-sandbox','--no-proxy-server'])
 page=b.new_page(viewport={'width':1270,'height':900})
 errors=[]
 page.on('pageerror',lambda e:errors.append(e.message))
 page.set_default_timeout(7500)
 page.goto(pathlib.Path(sys.argv[1]).resolve().as_uri())
 page.wait_for_selector('#chart')
 page.fill('#q','Lyallpur')
 page.click('#results a[href="/district/PK-faisalabad-district/"]')
 page.wait_for_selector('#names li')
 print('Historic district',page.inner_text('h1'))
 page.click('#names li a >> nth=0')
 page.wait_for_selector('#citation')
 print('Person',page.inner_text('h1'),page.inner_text('#citation'))
 print('Locator',page.locator('figure img').evaluate('e=>e.naturalWidth'))
 page.click('.brand');page.wait_for_selector('#chart')
 page.click('#lang');page.wait_for_selector('#chart');print('Hindi',page.inner_text('h1'))
 page.click('[data-nav="about"]');page.wait_for_selector('.sheet h1')
 print('Method',page.inner_text('h1'))
 print('Script errors',errors)
 assert not errors
