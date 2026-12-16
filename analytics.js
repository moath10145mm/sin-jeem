/* Sin Jeem 24.1 — optional, consent-first analytics. No game persistence. */
(() => {
 'use strict';
 const cfg=window.SJ_ANALYTICS_CONFIG||{}, id=String(cfg.measurementId||'').trim();
 const configured=/^G-[A-Z0-9]+$/.test(id)&&/^https?:$/.test(location.protocol);
 const key='sinjeem_analytics_consent_v1';
 let choice=null,loaded=false,active=false,viewSent=false,epoch=0;
 const games=new WeakMap(), aids=new Set(['double','extra','protect','challenge','freeze','change','hint','time']);
 try{const v=localStorage.getItem(key);if(v==='yes'||v==='no')choice=v;}catch{}
 const ads={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 function send(name,params={}){
   if(!active)return false;
   try{window.gtag('event',name,{...params,game_version:'24.1.0',send_to:id});return true;}catch{return false;}
 }
 function enable(){
   if(!configured||choice!=='yes')return;
   window['ga-disable-'+id]=false;
   if(!loaded){
     window.dataLayer=window.dataLayer||[];
     window.gtag=function(){window.dataLayer.push(arguments);};
     window.gtag('consent','default',{...ads,analytics_storage:'denied'});
     window.gtag('consent','update',{...ads,analytics_storage:'granted'});
     window.gtag('js',new Date());
     window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_title:'Sin Jeem',page_referrer:'',cookie_prefix:'sj'});
     const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
     script.onerror=()=>{active=false;};document.head.append(script);loaded=true;
   }else{window.gtag('consent','update',{...ads,analytics_storage:'granted'});}
   active=true;
   if(!viewSent&&send('page_view'))viewSent=true;
 }
 function disable(){
   active=false;epoch++;
   if(configured)window['ga-disable-'+id]=true;
   if(loaded)try{window.gtag('consent','update',{...ads,analytics_storage:'denied'});}catch{}
   // Remove our prefixed analytics cookies where the current origin permits it.
   try{for(const part of document.cookie.split(';')){const name=part.trim().split('=')[0];if(!name.startsWith('sj_'))continue;for(const path of ['/',location.pathname,location.pathname.replace(/[^/]*$/,'')]){document.cookie=name+'=; Max-Age=0; path='+path;document.cookie=name+'=; Max-Age=0; path='+path+'; domain='+location.hostname;}}}catch{}
 }
 function refresh(){const p=document.getElementById('sjAnalyticsPanel'), t=document.getElementById('sjAnalyticsStatus'), yes=document.getElementById('sjAnalyticsYes'),no=document.getElementById('sjAnalyticsNo');if(!p)return;p.hidden=!configured;t.textContent=choice==='yes'?'تمت الموافقة على الإحصائيات الاختيارية.':choice==='no'?'الإحصائيات متوقفة.':'هل تسمح بإحصائيات الاستخدام الاختيارية؟';yes.disabled=choice==='yes';no.disabled=choice==='no';}
 function choose(v){choice=v;try{localStorage.setItem(key,v);}catch{}if(v==='yes')enable();else disable();refresh();}
 function matchStart(g){if(!active||!g||games.has(g))return;const m={start:performance.now(),ended:false,epoch};games.set(g,m);send('sj_match_start',{timer_seconds:Number(g.time)||0});for(const c of g.categories)send('sj_category_selected',{quiz_category:c.cat});for(const team of g.aidPicks)for(const aid of team)if(aids.has(aid))send('sj_aid_selected',{power_up:aid});}
 function matchActive(g){const m=games.get(g);return active&&m&&!m.ended&&m.epoch===epoch;}
 function aidUsed(g,aid){if(matchActive(g)&&aids.has(aid))send('sj_aid_used',{power_up:aid});}
 function questionResult(g,category,level,winner){if(matchActive(g)&&[1,2,3].includes(level))send('sj_question_result',{quiz_category:category,difficulty_points:String(level*200),question_outcome:winner===null?'unanswered':'correct',correct_count:winner===null?0:1});}
 function matchEnd(g,reason){const m=games.get(g);if(!m||m.ended)return;m.ended=true;if(!active||m.epoch!==epoch)return;const settled=g.matchStats.length,total=g.categories.reduce((n,c)=>n+c.slots.length,0);send('sj_match_end',{match_status:reason==='replaced'?'replaced':settled===total?'completed':'ended_early',match_seconds:Math.max(0,Math.round((performance.now()-m.start)/1000)),settled_questions:settled});}
 // Fail open: analytics must never interfere with quiz actions.
 function safe(fn){return (...args)=>{try{fn(...args);}catch{}};}
 window.SJAnalytics=Object.freeze({matchStart:safe(matchStart),aidUsed:safe(aidUsed),questionResult:safe(questionResult),matchEnd:safe(matchEnd)});
 document.addEventListener('DOMContentLoaded',()=>{if(!configured)return;document.getElementById('sjAnalyticsYes')?.addEventListener('click',()=>choose('yes'));document.getElementById('sjAnalyticsNo')?.addEventListener('click',()=>choose('no'));refresh();if(choice==='yes')enable();else disable();});
})();
