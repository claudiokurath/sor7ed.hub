import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { widgetReturnUrl } from "../web/src/lib/widget-return.ts";

const code = readFileSync(new URL("../web/public/widget.js", import.meta.url), "utf8");
function fixture(options = {}) {
  const { mobile = false, blocked = false } = options;
  const crypto = Object.hasOwn(options, "crypto") ? options.crypto : webcrypto;
  class Element {
    children = []; attrs = {}; listeners = {}; style = { setProperty(k, v) { this[k] = v; } }; textContent = "";
    appendChild(el) { this.children.push(el); return el; }
    setAttribute(k, v) { this.attrs[k] = v; }
    getAttribute(k) { return this.attrs[k] ?? null; }
    removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(k, fn) { this.listeners[k] = fn; }
    querySelector(selector) { const key = selector.slice(1, -1); for (const c of this.children) { if (key in c.attrs) return c; const nested = c.querySelector(selector); if (nested) return nested; } return null; }
  }
  const target = new Element();
  const second = new Element(); const reports = [];
  const script = new Element(); script.src = options.scriptUrl ?? "https://www.sor7ed.com/widget.js"; script.nonce = "fixture-nonce"; script.attrs["data-api-key"] = "public-partner-key";
  if(options.label)script.attrs["data-label"]=options.label;
  Object.assign(script.attrs, options.attrs || {});
  const intervals = new Map(), timeouts = new Map(), events = new Map(); let id = 0;
  const assigned = [], opened = [];
  const popup = { closed: false, focus() {} };
  const location = { href: options.url ?? "https://publisher.test/article?chapter=2#section", origin: "https://publisher.test", assign: value => assigned.push(value) };
  const replacements=[];
  const window = { location, history:{state:null,replaceState:(_state,_title,url)=>{replacements.push(url);location.href=url;}}, screen: { width: 1440, height: 900 }, matchMedia: () => ({ matches: mobile }), open: (...args) => { opened.push(args); return blocked ? null : popup; }, addEventListener: (k, fn) => events.set(k, fn), removeEventListener: k => events.delete(k) };
  const document = { currentScript: script, title: "Useful article", visibilityState: options.hidden ? "hidden" : "visible", hasFocus:()=>true, readyState: "complete", head: new Element(), body: new Element(), createElement: () => new Element(), createElementNS: () => new Element(), querySelector: () => null, querySelectorAll: () => options.twoTargets ? [target,second] : [target] };
  vm.runInNewContext(code, { fetch: async (_url,init) => {reports.push(JSON.parse(init.body));return {};}, Date: options.clock ?? Date, navigator:{globalPrivacyControl:options.gpc,doNotTrack:options.dnt}, window, document, crypto, URL, URLSearchParams, Uint8Array, Array, matchMedia: () => ({ matches: true }), setInterval: (fn, ms) => { const k = ++id; intervals.set(k, { fn, ms }); return k; }, clearInterval: k => intervals.delete(k), setTimeout: (fn, ms) => { const k = ++id; timeouts.set(k, { fn, ms }); return k; }, clearTimeout: k => timeouts.delete(k) });
  const root = target.children[0], button = root.children[1];
  return { reports, replacements, root, button, assigned, opened, popup, events, intervals, timeouts, head: document.head, click: () => button.listeners.click() };
}

for (const options of [{ mobile: true }, { blocked: true }]) {
  const f = fixture(options); f.click();
  assert.equal(f.assigned.length, 1); assert.equal(f.opened.length, options.mobile ? 0 : 1);
  const url = new URL(f.assigned[0]); assert.equal(url.pathname, "/save"); assert.equal(url.searchParams.get("navigation"), "redirect");
  assert.equal(url.searchParams.get("returnTo"), "https://publisher.test/article?chapter=2#section");
  assert.match(url.searchParams.get("flowId"), /^[A-Za-z0-9_-]{16,100}$/); assert.equal(f.intervals.size, 0);
}
const desktop = fixture(); desktop.click(); assert.equal(desktop.assigned.length, 0); assert.equal(desktop.intervals.size, 1);
assert.equal(desktop.head.children[0].nonce, "fixture-nonce");
const flowId = new URL(desktop.opened[0][0]).searchParams.get("flowId");
desktop.events.get("message")({ origin: "https://attacker.test", source: desktop.popup, data: { source: "sor7ed-widget", type: "saved", flowId, deliveryStatus: "accepted" } });
assert.equal(desktop.intervals.size, 1, "untrusted origin cannot confirm a send");
desktop.click(); assert.equal(desktop.opened.length, 1, "second click reuses active popup");
const timeout = [...desktop.timeouts.values()].find(t => t.ms === 600000); assert.ok(timeout); timeout.fn();
assert.equal(desktop.intervals.size, 0); assert.equal(desktop.events.size, 0); assert.equal(desktop.button.getAttribute("aria-busy"), null);
const missing = fixture({ crypto: undefined }); missing.click(); assert.equal(missing.opened.length, 1);
assert.match(new URL(missing.opened[0][0]).searchParams.get("flowId"), /^f-[a-z0-9]+-[a-z0-9]+$/);
const emptyCrypto = fixture({ crypto: {} }); emptyCrypto.click(); assert.equal(emptyCrypto.opened.length, 1);
let clock = Date.now();
const stalled = fixture({ clock: { now: () => clock } }); stalled.click();
clock += 600001;
[...stalled.intervals.values()][0].fn();
assert.equal(stalled.intervals.size, 0); assert.equal(stalled.timeouts.size, 0); assert.equal(stalled.events.size, 0);
assert.equal(stalled.root.getAttribute("data-status"), "timeout");
assert.match(stalled.root.querySelector("[data-s7-live]").textContent, /timed out/);
assert.ok(code.indexOf("color:var(--s7-muted);color:color-mix(") >= 0);
const legacy = fixture({ crypto: { getRandomValues: a => webcrypto.getRandomValues(a) } }); legacy.click(); assert.equal(legacy.opened.length, 1);
assert.equal(widgetReturnUrl("https://publisher.test/article#part", "https://publisher.test"), "https://publisher.test/article#part");
for (const raw of ["javascript:alert(1)", "https://attacker.test/", "https://user:password@publisher.test/", "/relative", "not-a-url"]) assert.equal(widgetReturnUrl(raw, "https://publisher.test"), null);
assert.equal(widgetReturnUrl("https://publisher.test/", "https://publisher.test/path"), null);
console.log("PASS mobile/blocked-popup navigation, stable flow, return-link validation, crypto compatibility, nonce, spoof rejection and ten-minute cleanup");

const observed=fixture({twoTargets:true});
assert.equal(observed.reports.filter(e=>e.event==='widget_impression').length,1);
assert.equal(observed.reports[0].pageUrl,'https://publisher.test/article');
assert.equal(JSON.stringify(observed.reports).includes('Useful article'),false);
observed.click();
const press=observed.reports.find(e=>e.event==='button_press');
const opened=observed.reports.find(e=>e.event==='popup_opened');
assert.equal(press.flowId,opened.flowId);
assert.equal(observed.root.querySelector('[data-s7-lead]').textContent,'Keep in WhatsApp');
const variant=fixture({label:'Keep'});assert.equal(variant.root.querySelector('[data-s7-lead]').textContent,'Keep');
const blockedReport=fixture({blocked:true});blockedReport.click();assert.ok(blockedReport.reports.some(e=>e.event==='popup_blocked_fallback'));
console.log('PASS impression deduplication, private-URL stripping, joined flow events and data-label copy variant');

const pill=fixture();
assert.equal(pill.root.getAttribute('data-style'),'pill');
assert.equal(pill.root.querySelector('[data-s7-trail]').textContent,'','pill has no prompt unless data-sub is set');
const mark=fixture({attrs:{'data-style':'mark'}});
assert.equal(mark.root.querySelector('[data-s7-trail]').textContent,'tap the mark');
const custom=fixture({attrs:{'data-style':'outline','data-size':'lg','data-shape':'square','data-color':'#25D366','data-bg':'rgb(10, 10, 10)','data-text':'white','data-sub':'to WhatsApp'}});
assert.equal(custom.root.getAttribute('data-style'),'outline');
assert.equal(custom.root.style['--s7-accent'],'#25D366'); assert.equal(custom.root.style['--s7-h'],'68px');
assert.equal(custom.root.style['--s7-radius'],'15px'); assert.equal(custom.root.style['--s7-bg'],'rgb(10, 10, 10)');
assert.equal(custom.root.querySelector('[data-s7-trail]').textContent,'to WhatsApp');
const hostile=fixture({attrs:{'data-style':'<b>','data-size':'xxl','data-color':'red;background:url(https://x.test)','data-bg':'url(x)'}});
assert.equal(hostile.root.getAttribute('data-style'),'pill'); assert.equal(hostile.root.style['--s7-h'],'56px');
assert.equal(hostile.root.style['--s7-accent'],'#FFBA2E'); assert.equal(hostile.root.style['--s7-bg'],undefined);
console.log('PASS publisher styles: pill default, mark prompt, custom size/shape/colours/sub-line, unsafe values ignored');

// A third-party publisher may still load the documented historical apex URL.
// The save popup and its completion message use the canonical www origin.
for (const scriptUrl of ["https://sor7ed.com/widget.js", "https://www.sor7ed.com/widget.js"]) {
  const f = fixture({ scriptUrl, attrs: { "data-demo": "true", "data-sub": "to WhatsApp" } });
  assert.equal(f.button.getAttribute("aria-label"), null, "native accessible name includes both visible labels");
  f.click();
  const popupUrl = new URL(f.opened[0][0]);
  assert.equal(popupUrl.origin, "https://www.sor7ed.com");
  assert.equal(popupUrl.searchParams.get("openerOrigin"), "https://publisher.test");
  const data = { source: "sor7ed-widget", type: "saved", demo: true, deliveryStatus: "accepted", flowId: popupUrl.searchParams.get("flowId") };
  const handler = f.events.get("message");
  for (const event of [
    { origin: "https://attacker.test", source: f.popup, data },
    { origin: "https://www.sor7ed.com", source: {}, data },
    { origin: "https://www.sor7ed.com", source: f.popup, data: { ...data, flowId: "wrong-flow" } },
    { origin: "https://www.sor7ed.com", source: f.popup, data: { ...data, demo: false } },
  ]) { handler(event); assert.equal(f.root.getAttribute("data-status"), "open"); }
  handler({ origin: "https://www.sor7ed.com", source: f.popup, data });
  assert.equal(f.root.getAttribute("data-status"), "accepted");
}
console.log("PASS apex/canonical third-party embeds accept only matching popup, origin, flow and demo completion");

const returnUrl='https://publisher.test/article?chapter=2&__s7r='+'a'.repeat(48)+'#section';
const returned=fixture({url:returnUrl});
const returnReports=()=>returned.reports.filter(r=>r.token);
assert.equal(returnReports().length,0,'passive page loads do not report returns');
assert.equal(returned.replacements[0],'https://publisher.test/article?chapter=2#section','remove only the reference token');
returned.events.get('pointerdown')({type:'pointerdown',isTrusted:false});
assert.equal(returnReports().length,0,'scripted events do not count');
returned.events.get('pointerdown')({type:'pointerdown',isTrusted:true});
assert.equal(returnReports().length,1);
assert.equal(returnReports()[0].pageUrl,'https://publisher.test/article');
assert.equal(returned.events.has('pointerdown'),false,'one report per reference and widget');
for(const options of [{gpc:true},{dnt:'1'},{attrs:{'data-demo':'true'}}]) {
 const f=fixture({...options,url:returnUrl});
 assert.equal(f.events.has('pointerdown'),false,'privacy preferences and demos never report returns');
}
const hiddenReturn=fixture({url:returnUrl,hidden:true});
hiddenReturn.events.get('pointerdown')({type:'pointerdown',isTrusted:true});
assert.equal(hiddenReturn.reports.some(r=>r.token),false,'hidden pages never count');
console.log('PASS optional return reports: no passive/synthetic/hidden loads, one trusted interaction, token removal and privacy preferences');
