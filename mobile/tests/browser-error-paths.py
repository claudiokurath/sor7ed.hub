from playwright.sync_api import sync_playwright,expect
import json
import os
BASE=os.environ.get('ERROR_MOBILE_BASE', 'http://127.0.0.1:3184')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 ctx=browser.new_context(viewport={'width':390,'height':844});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE+'/local');page.wait_for_timeout(1500);assert 'ON DEVICE' in page.locator('body').inner_text().upper();print('PASS uploaded mobile smoke test adapted to current export')
 page.goto(BASE+'/add-link');page.get_by_test_id('link-url').fill('not a url');page.get_by_test_id('save-link-submit').click();expect(page.get_by_text('Enter a valid website address.',exact=True)).to_be_visible()
 page.get_by_test_id('link-url').fill('https://example.org/saved');page.evaluate("() => { Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')} }");page.get_by_test_id('save-link-submit').click();expect(page.get_by_text('This link was not saved. Please try again.',exact=True)).to_be_visible();assert '/add-link' in page.url;assert page.evaluate("localStorage.getItem('sor7ed-mobile-library-v1')") is None;print('PASS mobile failed save stays on form without false success')
 page.reload();page.get_by_test_id('link-url').fill('https://example.org/saved');page.get_by_test_id('save-link-submit').click();page.wait_for_url('**/local');expect(page.get_by_text('example.org',exact=True)).to_be_visible();print('PASS successful save returns to On device')
 ctx2=browser.new_context(viewport={'width':390,'height':844});ctx2.add_init_script("localStorage.setItem('sor7ed-mobile-library-v1','{broken')");q=ctx2.new_page();q.goto(BASE+'/local');expect(q.get_by_role('alert')).to_contain_text('left untouched');q.goto(BASE+'/add-link');q.get_by_test_id('link-url').fill('https://example.org/new');q.get_by_test_id('save-link-submit').click();expect(q.get_by_text('This link was not saved. Please try again.',exact=True)).to_be_visible();assert q.evaluate("localStorage.getItem('sor7ed-mobile-library-v1')")=='{broken';print('PASS mobile corrupt library preserved through attempted save')
 page.goto(BASE+'/backups');page.get_by_test_id('backup-import-text').wait_for();page.get_by_test_id('backup-import-text').fill(json.dumps({'version':1,'links':[{'id':'broken'}]}));page.get_by_test_id('preview-restore').click();expect(page.get_by_text('One or more saved links are invalid.',exact=True)).to_be_visible();print('PASS backup preview validates complete records')
 assert all('Minified React error #418' in e for e in errors),errors;print('NOTE pre-existing React hydration warning reproduced on baseline export')
 browser.close()
