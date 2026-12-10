from playwright.sync_api import sync_playwright,expect
import json,re
import os
BASE=os.environ.get('ERROR_PLANET_BASE', 'http://127.0.0.1:3182')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 ctx=browser.new_context();page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 session={'step':'predict','cursor':1,'records':[{'task':'memory','round':1,'prediction':2,'result':3,'detail':None}],'started':True}
 page.add_init_script('localStorage.setItem("spg.session.v1",'+json.dumps(json.dumps(session))+')')
 page.goto(BASE+'/self-perception-gap');expect(page.get_by_text('Round 2 of 2',exact=True)).to_be_visible();page.get_by_role('button',name=re.compile('Back$')).click();expect(page.locator('[data-screen-label^="Reveal"]')).to_be_visible();assert page.evaluate('JSON.parse(localStorage.getItem("spg.session.v1")).cursor')==0
 page.get_by_role('button',name=re.compile('Predict again')).click();expect(page.get_by_text('Round 2 of 2',exact=True)).to_be_visible();print('PASS second-round Back returns to first reveal and forward resumes second round')
 page.evaluate("() => { Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')} }");page.get_by_role('button',name='0 of 8',exact=True).click();page.get_by_role('button',name=re.compile('Lock in')).click();expect(page.locator('p[role=alert]')).to_contain_text('could not be saved');assert not errors,errors;print('PASS quiz persistence failure remains visible')
 browser.close()
