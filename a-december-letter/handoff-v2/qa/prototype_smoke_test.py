from pathlib import Path
from playwright.sync_api import sync_playwright
import json,mimetypes
from urllib.parse import urlparse
p=Path(__file__).resolve().parents[1]; q=p/'qa'; results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 for w,h in [(393,852),(1440,900)]:
  page=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce'); errors=[]; failed=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('requestfailed',lambda r:failed.append(r.url))
  page.set_content((p/'prototype/index.html').read_text(),wait_until='load')
  def click(a):page.locator(f'button[data-a="{a}"]').first.click()
  def shot(name):
   page.screenshot(path=str(q/f'{name}-{w}x{h}.png'),full_page=True)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),name+' overflow'
  shot('01-delivery');assert page.locator('.stamp').count()==0;click('deliver');assert page.locator('.stamp').count()==1;click('next');shot('01-5-closed');click('box');click('box');assert page.locator('.obj').count()==4;shot('01-5-open');click('next');assert page.locator('[data-a=wish]').is_disabled();
  for i in range(3):click('c'+str(i))
  assert page.locator('.flame').count()==3;shot('02-lit');click('wish');assert page.locator('.flame').count()==0;click('next');
  for i in range(3):click('capture')
  assert page.locator('.album button').count()==3;click('p0');click('flip');assert '[Lời nhắn thật số 1]' in page.locator('.photo').inner_text();shot('03-memories');click('next');click('film');click('film');shot('04-behind');click('next');click('letter');click('nextpage');click('zoom');assert 'Trang 2' in page.locator('.letter').inner_text();shot('05-letter');click('next');shot('06-ending');click('next');click('b1');assert page.locator('.letter').count()==1;shot('07-bonus');click('back');click('back');assert 'Trang 2' in page.locator('.letter').inner_text();page.locator('#reset').click();assert page.locator('.stamp').count()==0;assert not errors, errors;assert not failed,failed
  results.append({'viewport':[w,h],'result':'pass','checks':'delivery confirm, unbox, candles, memories album/flip, film, letter page/zoom, bonus/back/reset, no horizontal overflow at captured states, no page errors or failed requests'})
  page.close()
 b.close()
(q/'prototype-test-results.json').write_text(json.dumps(results,indent=2))
print(results)
