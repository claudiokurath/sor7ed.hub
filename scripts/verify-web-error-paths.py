from playwright.sync_api import sync_playwright,expect
import json
import os
BASE=os.environ.get('ERROR_WEB_BASE', 'http://127.0.0.1:3180')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 ctx=browser.new_context(viewport={'width':1280,'height':900});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/s/fixture1/continue',lambda r:r.fulfill(response=r.fetch(headers={**r.request.headers,'origin':BASE,'host':'127.0.0.1:3180'})))
 page.goto(BASE+'/s/fixture1');page.get_by_role('button',name='Continue to').click();page.wait_for_url('http://127.0.0.1:3181/destination**');assert 'q=one%20two&x=1#section' in page.url
 print('PASS Continue reaches destination with global form-action self retained')
 page.goto(BASE+'/button/make');expect(page.get_by_title('Button preview')).to_be_visible();page.get_by_role('radio',name='Pill',exact=True).focus();page.keyboard.press('ArrowRight');expect(page.get_by_role('radio',name='Outline',exact=True)).to_have_attribute('aria-checked','true')
 page.evaluate("Object.defineProperty(navigator, 'clipboard', {value:{writeText:async()=>{throw Error('blocked')}}})")
 page.get_by_role('button',name='Copy code',exact=True).click();expect(page.locator('p[role=alert]')).to_contain_text('Could not copy')
 frame=page.frame_locator('iframe[title="Button preview"]');frame.locator('.s7-widget').wait_for();page.frames[1].evaluate('window.open=()=>null');frame.get_by_role('button').click();page.wait_for_url(BASE+'/save/demo**');print('PASS builder popup fallback, clipboard feedback and radio keyboard')
 page.add_init_script("localStorage.setItem('sor7ed-household-v1','{malformed')")
 page.goto(BASE+'/household');expect(page.locator('div[role=alert]').filter(has_text='left untouched')).to_contain_text('left untouched');assert page.evaluate("localStorage.getItem('sor7ed-household-v1')")=='{malformed';assert page.get_by_role('button',name='Retry save').count()==0;page.wait_for_timeout(250);assert page.evaluate("localStorage.getItem('sor7ed-household-v1')")=='{malformed';print('PASS household corrupt data preserved')
 ctx.add_cookies([{'name':'sor7ed_session','value':'synthetic','url':BASE}]);page.goto(BASE+'/dashboard');page.get_by_role('button',name='Revoke',exact=True).click();expect(page.get_by_text('invite@example.org',exact=True)).to_be_visible();expect(page.get_by_text('Synthetic deletion failure')).to_be_visible()
 page.on('dialog',lambda d:d.accept());page.get_by_role('button',name='Remove',exact=True).last.click();expect(page.get_by_text('other@example.org',exact=True)).to_be_visible();print('PASS team HTTP failure preserves rows')
 page.route('**/api/partner/members/other',lambda r:r.abort());page.get_by_role('button',name='Remove',exact=True).last.click();expect(page.get_by_text('other@example.org',exact=True)).to_be_visible();expect(page.get_by_text('Failed to fetch',exact=True)).to_be_visible();print('PASS team network failure preserves rows')
 page.goto(BASE+'/account');expect(page.get_by_role('button',name='Retry loading account')).to_be_visible();page.get_by_role('button',name='Retry loading account').click();expect(page.get_by_role('button',name='Retry loading account')).to_be_visible();print('PASS account retry')
 page.route('**/api/auth/me',lambda r:r.abort());page.goto(BASE+'/dashboard/invite/fixture-token');expect(page.get_by_role('button',name='Try again',exact=True)).to_be_visible();print('PASS invite network failure reaches retry')
 assert not errors,errors
 browser.close()
