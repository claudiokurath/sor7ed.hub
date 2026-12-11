from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json
import os
BASE=os.environ.get('TONE_CHECK_BASE','http://127.0.0.1:3182')
result={'read':'This may sound frustrated. You can make the request clearer without giving up your boundary.','versions':[{'style':'Direct','text':'Please check with me before changing the plan.','why':'Makes the boundary clear.'},{'style':'Warm','text':'I’d appreciate a heads-up before our plans change.','why':'Keeps the request calm.'},{'style':'Concise','text':'Please ask before changing our plan.','why':'One clear request.'}]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 context=b.new_context(viewport={'width':1280,'height':960},color_scheme='light');page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));requests=[]
 def success(route):requests.append(json.loads(route.request.post_data));route.fulfill(json={'result':result})
 page.route('**/api/tools/tone-check',success);page.goto(BASE+'/tone-check');expect(page.get_by_role('heading',name='The Tone Check',exact=True)).to_be_visible();assert requests==[]
 page.get_by_role('textbox',name='Your draft',exact=True).fill('Please stop changing the plan without checking with me.');page.get_by_role('button',name='Set a boundary',exact=True).click();page.get_by_label('Sending to',exact=True).select_option('my boss');page.get_by_role('button',name='Check the tone',exact=False).click();expect(page.get_by_text(result['versions'][0]['text'],exact=True)).to_be_visible();assert requests[-1]['goal']=='Set a boundary';assert requests[-1]['recipient']=='my boss';assert page.evaluate('localStorage.length')==0
 page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('blocked')}}})");page.get_by_role('button',name='Copy direct version').click();expect(page.get_by_text('Could not copy automatically.',exact=False)).to_be_visible();assert page.evaluate('getSelection().toString()')==result['versions'][0]['text']
 page.get_by_role('textbox',name='Your draft',exact=True).fill('New draft.');expect(page.get_by_text('These suggestions belong to your previous draft',exact=False)).to_be_visible();expect(page.get_by_role('button',name='Copy direct version')).to_be_disabled()
 page.unroute('**/api/tools/tone-check',success);page.route('**/api/tools/tone-check',lambda r:r.fulfill(status=429,json={'error':'Please try again later.'}));page.get_by_role('button',name='Check the tone',exact=False).click();expect(page.locator('form [role=alert]')).to_contain_text('Please try again later.');expect(page.get_by_role('textbox',name='Your draft',exact=True)).to_have_value('New draft.')
 page.unroute('**/api/tools/tone-check');page.route('**/api/tools/tone-check',lambda r:r.abort());page.get_by_role('button',name='Check the tone',exact=False).click();expect(page.locator('form [role=alert]')).to_contain_text('Could not connect.');expect(page.get_by_role('button',name='Check the tone',exact=False)).to_be_enabled()
 page.unroute('**/api/tools/tone-check');page.route('**/api/tools/tone-check',success);page.get_by_role('button',name='Check the tone',exact=False).click();expect(page.locator('form [role=alert]')).to_have_count(0);expect(page.get_by_role('button',name='Copy direct version')).to_be_enabled()
 page.unroute('**/api/tools/tone-check');held=[];page.route('**/api/tools/tone-check',lambda r:held.append(r));page.get_by_role('textbox',name='Your draft',exact=True).fill('Before editing.');page.get_by_role('button',name='Check the tone',exact=False).click();page.wait_for_timeout(100);assert len(held)==1;page.get_by_role('textbox',name='Your draft',exact=True).fill('Edited while waiting.');held[0].fulfill(json={'result':result});expect(page.locator('form [role=alert]')).to_contain_text('changed during the check');page.unroute('**/api/tools/tone-check');page.route('**/api/tools/tone-check',success)
 page.get_by_role('textbox',name='Your draft',exact=True).fill('');page.get_by_role('button',name='Check the tone',exact=False).click();expect(page.locator('form [role=alert]')).to_contain_text('Paste a message first.')
 page.reload();page.evaluate('window.scrollTo(0,0)');assert page.locator('.sorted-menu-header').count()==0
 for scheme in ['light','dark']:
  page.emulate_media(color_scheme=scheme)
  for width in [320,390,860,1280]:
   page.set_viewport_size({'width':width,'height':960});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(scheme,width)
  page.screenshot(path=f'/workspace/output/tone-check/{scheme}-desktop.png',full_page=True)
 page.set_viewport_size({'width':390,'height':844});page.screenshot(path='/workspace/output/tone-check/mobile.png',full_page=True)
 if Path('/tmp/sor7ed-axe.min.js').exists():
  page.add_script_tag(path='/tmp/sor7ed-axe.min.js');violations=page.evaluate("async()=> (await axe.run(document.querySelector('form').parentElement,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))");print('AXE',json.dumps(violations),flush=True);assert not violations
 assert not errors,errors
 page.goto('http://127.0.0.1:3180/workshop');expect(page.get_by_role('link',name='Try The Tone Check',exact=False)).to_have_attribute('href','https://www.planetsorted.com/tone-check')
 print('PASS no automatic requests/storage, goal and recipient, fresh results, copy fallback, stale-result prevention, rate/network recovery, empty validation, mobile/desktop themes and Workshop link',flush=True)
 b.close()
