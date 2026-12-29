import csv
import os
from pathlib import Path
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory='dist', **kw)
    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
Path('browser-checks').mkdir(exist_ok=True)
with sync_playwright() as pl:
    browser=pl.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (1280,390,320):
        page=browser.new_page(viewport={'width':width,'height':850},accept_downloads=True)
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.goto('http://127.0.0.1:%s/'%server.server_port)
        page.wait_for_selector('#ready',state='attached')
        def fits():
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        fits()
        page.screenshot(path=f'browser-checks/{width}.png',full_page=True)
        assert page.locator('#q').bounding_box()['y'] < 290
        assert not page.is_visible('#visit')
        assert page.locator('.row').first.is_visible()
        page.fill('#q','Xcel Celebrity')
        assert page.locator('#list .row').count()==1
        assert page.inner_text('#detail h3')=='Celebrity Xcel'
        assert page.is_hidden('#list') and page.is_visible('#download')
        assert page.inner_text('#detail .number b')=='100'
        assert page.locator('#detail time').get_attribute('datetime')=='2026-04-22'
        assert page.locator('#detail .number b').bounding_box()['y'] < 500
        assert 'Xcel%20Celebrity' not in page.url and page.url.endswith('#ship=Celebrity+Xcel')
        page.click('#find')
        assert page.locator('#detail').evaluate('(el)=>el === document.activeElement')
        if width<741:
            page.locator('#detail .mobile').click()
            assert page.locator('#q').evaluate('(el)=>el === document.activeElement')
        page.fill('#q','Celebrity Xcel')
        assert page.locator('#detail h3').bounding_box()['y'] < 550
        assert '11 entries' in page.inner_text('#detail')
        page.press('#q','Enter')
        assert page.locator('#detail').evaluate('(el)=>el === document.activeElement')
        page.reload()
        page.wait_for_selector('#ready',state='attached')
        page.evaluate("scrollTo(0,0)")
        assert page.inner_text('#detail h3') == 'Celebrity Xcel'
        assert page.locator('#detail h3').bounding_box()['y'] < 550
        assert page.is_visible('#detail .shareLine button')
        assert page.is_visible('#detail .note a')
        assert 'Find another ship' == page.locator('#q').get_attribute('placeholder')
        page.click('#detail summary')
        assert page.is_visible('#detail .range')
        page.click('#clear')
        page.fill('#q','greg mortimer')
        page.click('#broaden')
        assert 'GREG MORTIMER' in page.inner_text('#detail')
        page.click('#clear')
        page.click('#filters summary')
        for view,n in [('all',207),('perfect',45),('later',15),('low',4),('gap',5),('missing',12),('all',207)]:
            page.locator('[data-view='+view+']').click()
            assert page.locator('.row').count()==n
            fits()
        page.select_option('#port','BC')
        assert '572' in page.inner_text('#count') and '41' in page.inner_text('#count')
        page.click('#clear')
        page.fill('#q','no results please')
        assert page.is_disabled('#download') and page.is_disabled('#find')
        page.click('#clear')
        page.click('[data-view=later]')
        with page.expect_download() as resp:page.click('#download')
        assert len(list(csv.reader(resp.value.path().open())))==16
        for i,needle in enumerate(['86','11 entries','Vancouver']):
            page.locator('[data-pick]').nth(i).click()
            assert needle in page.inner_text('#detail')
            fits()
        assert page.locator('#detail .dates a').count()==12
        fits()
        page.click('#may')
        assert '7 scheduled' in page.inner_text('#ondate')
        assert '6 matched' in page.inner_text('#ondate')
        page.locator('#ondate button').click()
        assert page.locator('.row').count()==1
        assert 'GREG MORTIMER' in page.inner_text('#detail')
        page.reload()
        page.wait_for_selector('#ready',state='attached')
        assert 'GREG MORTIMER' in page.inner_text('#detail')
        fits()
        page.goto('http://127.0.0.1:%s/#methods'%server.server_port)
        assert page.is_visible('#scope')
        assert page.url.endswith('#methods')
        page.goto('http://127.0.0.1:%s/#ship=Anthem+of+the+Seas&date=2027-05-07&port=BC'%server.server_port)
        page.wait_for_selector('#ready',state='attached')
        page.evaluate("scrollTo(0,0)")
        assert page.locator('#detail .number:last-child time').bounding_box()['y'] < 800
        assert page.inner_text('#detail h3')=='Anthem of the Seas'
        page.click('#ondate summary')
        assert '6 matched' in page.inner_text('#ondate')
        assert page.locator('#detail .dates a').count()==1
        assert not errors,errors
        page.close()
    browser.close()
server.shutdown()
