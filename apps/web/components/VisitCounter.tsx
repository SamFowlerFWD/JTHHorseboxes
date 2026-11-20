import { VISIT_COUNTER } from '@/lib/visit-counter'

/**
 * Loads Cloudflare Web Analytics, and only where lib/visit-counter.ts says it
 * may run.
 *
 * The check has to happen in the browser. Most pages are built once and the
 * same HTML is served on jthltd.co.uk, jthltd.ie and the previews, so the
 * server cannot know which host a page will be read on.
 *
 * The tag it adds matches the one Cloudflare hands out (a module script with
 * a data-cf-beacon attribute). middleware.ts allows the two Cloudflare hosts
 * in the Content-Security-Policy; without that the browser blocks it.
 */
const LOADER = `(function(){
if(location.hostname!=='${VISIT_COUNTER.host}')return;
if(/(?:^|; )region=IE(?:;|$)/.test(document.cookie))return;
if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
try{if(localStorage.getItem('${VISIT_COUNTER.optOutKey}')==='1')return}catch(e){}
var s=document.createElement('script');
s.type='module';
s.src='https://static.cloudflareinsights.com/beacon.min.js';
s.setAttribute('data-cf-beacon','{"token":"${VISIT_COUNTER.token}"}');
document.head.appendChild(s);
})();`

export default function VisitCounter() {
  return <script dangerouslySetInnerHTML={{ __html: LOADER }} />
}
