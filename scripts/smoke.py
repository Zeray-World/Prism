"""End-to-end test. The only external request is intercepted with a synthetic address."""
import json
import os
from pathlib import Path
import subprocess
import sys
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
binary = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'dist'/'Prism'
process = subprocess.Popen([binary,'-no-open'],stdout=subprocess.PIPE,text=True,encoding='utf-8')
try:
    url = next(line.strip() for line in process.stdout if line.startswith('http://'))
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        page = browser.new_page(locale='zh-CN',timezone_id='Asia/Shanghai')
        page.set_default_timeout(10000)
        errors, requests = [], []
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('request',lambda req:requests.append(urlparse(req.url)))
        def mock(route):
            if urlparse(route.request.url).hostname == '127.0.0.1':
                route.continue_()
            elif route.request.url == 'https://api.ipquery.io/?format=json':
                route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={
                    'ip':'192.0.2.31', 'location':{'country_code':'CN'},
                    'isp':{'isp':'Test ISP','asn':'AS64496','org':'<b>Test</b>'},
                    'risk':{'is_proxy':False,'is_vpn':True,'risk_score':1}})
            else:
                route.abort()
        page.route('**/*',mock)
        def idle():
            page.locator('#scan:enabled').wait_for()
            assert page.locator('#status').text_content()=='检测完成'
        page.goto(url)
        idle()
        assert '#' not in page.url
        assert page.locator('.entry').count()>20
        page.locator('summary').first.click()
        page.locator('#query').fill('主机名')
        assert page.locator('.entry').count()==1
        assert '••' in page.locator('.value').inner_text()
        page.locator('#mask').click()
        assert '••' not in page.locator('.value').inner_text()
        page.locator('#mask').click()
        page.locator('#query').fill('')
        page.locator('#filter').select_option('a')
        assert page.locator('.entry').count()==page.locator('.entry .state.a').count()>0
        page.locator('#filter').select_option('all')
        with page.expect_download() as download:
            page.locator('#export').click()
            page.locator('#accept').click()
        report=json.loads(download.value.path().read_text())
        assert report['masked'] and all(i['value']=='[已隐藏]' for g in report['groups'] for i in g['items'] if i.get('private'))
        desk_port=urlparse(url).port
        page.locator('#web').click()
        idle()
        assert urlparse(page.url).port != desk_port
        assert page.locator('.entry').count()>=75
        page.locator('#scan').click()
        idle()
        assert not any(q.path=='/scan' and q.port!=desk_port for q in requests)
        assert sum(q.path=='/scan' for q in requests)==1
        page.locator('#network .netbtn').click()
        page.locator('#cancel').click()
        assert all(q.hostname=='127.0.0.1' for q in requests)
        page.locator('#network .netbtn').click()
        page.locator('#accept').click()
        page.locator('#modal[open]').wait_for()
        assert '公网环境分析' in page.locator('#modalTitle').inner_text()
        assert '192.0.2.31' not in page.locator('#dialogBody').inner_text()
        assert '<b>Test</b>' in page.locator('#dialogBody').inner_text()
        page.locator('[data-dismiss]').click()
        page.locator('#analyze').click()
        assert '未单独列出' in page.locator('#platform h1').inner_text()
        page.locator('.service').nth(1).click()
        assert '仅限 Workspace' in page.locator('#platform h1').inner_text()
        page.locator('.service').nth(2).click()
        assert '未单独列出' in page.locator('#platform h1').inner_text()
        assert page.evaluate("()=>matchRegion('claude','US')[0].includes('已列出')")
        assert page.evaluate("()=>matchRegion('chatgpt','UA')[0].includes('例外')")
        assert page.evaluate("()=>ipType({flags:{},isp:'Telecom',org:'ISP'}).type==='类型未确定'")
        for width in [320,390,768,1280]:
            page.set_viewport_size({'width':width,'height':800})
            assert page.evaluate('()=>document.body.scrollWidth<=innerWidth'),width
        page.locator('#desk').click()
        idle()
        assert '尚未比对' in page.locator('#platform h1').inner_text()
        assert urlparse(page.url).port==desk_port
        page.locator('#overview').click()
        for width in [320,390,768,1280]:
            page.set_viewport_size({'width':width,'height':800})
            assert page.evaluate('()=>document.body.scrollWidth<=innerWidth'),width
        assert len([x for x in requests if x.hostname!='127.0.0.1'])==1
        assert not errors,errors
        browser.close()
        print('PASS: mode separation, export, permissions, opt-in lookup, policy routes, responsive layout')
finally:
    process.terminate()
    process.wait(timeout=6)
