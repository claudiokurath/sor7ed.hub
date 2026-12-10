"use client";
import { useState } from 'react';
const API=process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';
export function ReturnTrackingPanel({initialEnabled}:{initialEnabled:boolean}) {
  const [enabled,setEnabled]=useState(initialEnabled),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function change(next:boolean) {
    setBusy(true);setError('');
    try {
      const response=await fetch(`${API}/api/partner/return-tracking`,{method:'PUT',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled:next})});
      const body=await response.json();
      if(!response.ok)throw Error(body.error ?? 'Could not update return tracking.');
      setEnabled(body.enabled);
    } catch(e) {setError(e instanceof Error?e.message:'Could not update return tracking.');}
    finally {setBusy(false);}
  }
  return <section style={{marginBottom:32}}><h2>Optional return measurement</h2>
    <p>Off by default. When enabled, new partner WhatsApp cards include an opaque reference valid for seven days. Keep the current SOR7ED widget on the saved page. A return is reported only after a visible, focused page receives a real interaction.</p>
    <p>No redirect, visitor cookie, phone number or account ID is added to the link. Reports contain the reference and page origin/path, without query strings. Do Not Track and Global Privacy Control suppress reports. Counts cover instrumented pages from the last 30 days and are not a complete return-visit rate.</p>
    <label><input type="checkbox" checked={enabled} disabled={busy} onChange={event=>void change(event.target.checked)} /> Enable return measurement for my verified website</label>
    <p>Disclose this measurement to your visitors and obtain consent where required. Disabling it stops issuing and accepting references. Already sent links still open your website.</p>
    {busy?<p role="status">Saving preference…</p>:null}{error?<p role="alert">{error}</p>:null}
  </section>;
}
