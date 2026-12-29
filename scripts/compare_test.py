"""Exercise two independent collectors in a real Chromium window. All IP replies are fixtures."""
from pathlib import Path
import os
import subprocess
import sys
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
binary = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'dist'/'Prism'
env = dict(os.environ, LANG='zh_CN.UTF-8', LANGUAGE='zh_CN', LC_ALL='zh_CN.UTF-8', TZ='America/New_York')
server = subprocess.Popen([binary,'-no-open'],env=env,stdout=subprocess.PIPE,text=True,encoding='utf8')
try:
    url = next(line.strip() for line in server.stdout if line.startswith('http://'))
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        page=browser.new_page(locale='en-US',timezone_id='America/New_York',viewport={'width':1280,'height':950})
        page.set_default_timeout(20000)
        failures,requests=[],[]
        page.on('pageerror',lambda e:failures.append(str(e)))
        def mock(route):
            request=route.request
            parts=urlparse(request.url)
            requests.append((parts.path,parts.port))
            assert 'private-note' not in request.url+str(request.post_data)+str(request.headers)
            if parts.hostname=='127.0.0.1':
                if parts.path=='/network':
                    assert parts.port==urlparse(url).port
                    route.fulfill(status=200,json={'ip':'192.0.2.2','location':{'country_code':'CN'}})
                else:
                    route.continue_()
            elif request.url=='https://api.ipquery.io/?format=json':
                assert request.method=='GET' and 'x-prism' not in request.headers
                route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},
                              json={'ip':'192.0.2.1','location':{'country_code':'US'}})
            else:
                failures.append('unexpected remote request')
                route.abort()
        page.route('**/*',mock)
        page.goto(url)
        page.locator('#scan:enabled').wait_for()
        n=page.locator('.entry').count()
        page.locator('#raw').click()
        assert page.locator('#raw').get_attribute('aria-checked')=='true' and page.locator('.entry').count()==n
        page.locator('#raw').click()
        assert page.evaluate("()=>findCountry('美国人')==='US' && findCountry('中国人')==='CN' && findCountry('United States')==='US'")
        assert page.evaluate("()=>timeCheck('UTC+05:45','NP',Date.now())===true")
        assert page.evaluate("()=>timeCheck('UTC+01:00','GB',Date.parse('2025-07-13T08:00Z'))===true")
        assert page.evaluate("()=>evaluateRegion('web',{fields:{},code:'',count:0},'US',Date.now(),false).score===null")
        def start(online):
            page.locator('#self-place').fill('中国人 private-note')
            page.locator('#goal-place').fill('美国')
            if online:
                page.locator('#region-ip').check()
            page.locator('#check-form button[type=submit]').click()
            page.locator('.view-tabs').wait_for()
        page.locator('#compare').click()
        start(False)
        assert all(path!='/network' and port for path,port in requests),requests
        has_formats=page.locator('.group-scores b').nth(3).inner_text()!='—'
        assert page.locator('[data-view=desk] b').inner_text()==('35%' if has_formats else '33%')
        assert page.locator('.place-row').count()==11
        page.locator('[data-limit=no]').click()
        assert page.locator('.place-row:visible').count()==(5 if has_formats else 2)
        page.locator('[data-limit=all]').click()
        page.locator('.cross summary').click()
        assert '中文' in page.locator('.cross').inner_text() and '英语' in page.locator('.cross').inner_text()
        with page.expect_download() as dl:
            page.locator('#save-check').click()
        report=dl.value.path().read_text(encoding='utf-8-sig')
        assert 'private-note' not in report and '浏览器网页' in report and '桌面应用' in report
        assert page.locator('[data-view=web] b').inner_text()=='100%'
        assert '中文' in page.locator('.place-row').first.inner_text()
        page.locator('[data-view=web]').click()
        assert '英语' in page.locator('.place-row').first.inner_text()
        assert page.locator('.place-row').count()==12
        assert page.evaluate("()=>zoneIdentity('US','Eastern Standard Time') && !zoneIdentity('CN','Eastern Standard Time')")
        assert page.evaluate("()=>summarizeChecks([['','',true,'','a'],['','',false,'','b'],['','',false,'','b']]).score===50")
        assert 'zh_CN' not in page.locator('#comparison').inner_text()
        for w in (320,390,720,1280):
            page.set_viewport_size({'width':w,'height':950})
            assert page.evaluate('()=>comparison.scrollWidth<=comparison.clientWidth && document.body.scrollWidth<=innerWidth')
        page.locator('#check-again').click()
        start(True)
        assert page.locator('[data-view=desk] b').inner_text()==('28%' if has_formats else '25%')
        assert page.locator('[data-view=web] b').inner_text()=='100%'
        assert '中国大陆' in page.locator('.place-row').last.inner_text()
        page.locator('[data-view=web]').click()
        assert '美国' in page.locator('.place-row').last.inner_text()
        assert '当地上网' in page.locator('.check-summary').inner_text()
        page.locator('.basis:not(.cross) summary').click()
        assert 'CLDR' in page.locator('.basis:not(.cross)').inner_text()
        assert sum(path=='/network' for path,port in requests)==1
        assert sum(port==None for path,port in requests)==1
        page.locator('#comparison .check-actions [data-end]').click()
        page.locator('#web').click()
        page.locator('#scan:enabled').wait_for()
        web=urlparse(page.url).port
        page.locator('#compare').click()
        start(False)
        assert page.locator('[data-view=web]').get_attribute('aria-pressed')=='true'
        page.locator('#comparison .check-actions [data-end]').click()
        page.wait_for_url(f'http://127.0.0.1:{web}/')
        page.locator('#scan:enabled').wait_for()
        assert page.locator('#web').get_attribute('aria-pressed')=='true'
        assert all(port!=web for path,port in requests if path in ('/scan','/network'))
        assert not failures, failures
        browser.close()
        print('PASS: isolated language, region, time, opt-in IP, result tabs, privacy and browser return')
finally:
    server.terminate()
    server.wait(timeout=6)
