/* 합격온 — PC 스크린샷 (📸) · modern-screenshot(MIT, vendor/) 로컬 사용, 외부 전송 없음 */
(function(){
const st=document.createElement('style');
st.textContent=`#hgShot{display:none;position:fixed;right:22px;bottom:22px;z-index:150;width:46px;height:46px;border-radius:50%;border:1px solid #e5dbff;background:#fff;box-shadow:0 6px 18px rgba(90,70,160,.18);font-size:21px;cursor:pointer;transition:transform .15s}
#hgShot:hover{transform:scale(1.08) rotate(-6deg)}#hgShot:disabled{opacity:.5;cursor:wait}
@media (min-width:900px){#hgShot{display:block}}
#hgShotDlg{position:fixed;inset:0;z-index:170;background:rgba(36,40,74,.35);display:flex;align-items:center;justify-content:center}
#hgShotDlg .bx{background:#fff;border-radius:20px;padding:16px;max-width:min(720px,92vw);box-shadow:0 14px 40px rgba(0,0,0,.25);text-align:center}
#hgShotDlg img{max-width:100%;max-height:60vh;border-radius:12px;border:1px solid #eee6ff;display:block;margin:0 auto 12px}
#hgShotDlg b{display:block;margin-bottom:10px;color:#24284A}
#hgShotDlg button{margin:0 4px;padding:9px 16px;border-radius:999px;border:1px solid #d9ccff;background:#f6f1ff;font-weight:700;cursor:pointer;font-size:14px}
#hgShotDlg button.pri{background:#6c5ce7;color:#fff;border-color:#6c5ce7}`;
document.head.appendChild(st);
function toast(t){let e=document.getElementById('hgToast');if(!e){e=document.createElement('div');e.id='hgToast';e.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:180;background:#24284A;color:#fff;padding:10px 18px;border-radius:999px;font-weight:700;font-size:14px;box-shadow:0 8px 20px rgba(0,0,0,.2);transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(e)}e.textContent=t;e.style.opacity=1;e.style.zIndex=180;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,2200)}
let lib=null;
function load(){if(window.modernScreenshot)return Promise.resolve();if(lib)return lib;lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/modern-screenshot.min.js';s.onload=ok;s.onerror=()=>{lib=null;no(new Error('load'))};document.head.appendChild(s)});return lib}
const pad=n=>String(n).padStart(2,'0');
function fname(){const d=new Date();return `합격온_${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.png`}
async function shoot(){
  const b=document.getElementById('hgShot');if(b.disabled)return;b.disabled=true;
  try{
    await load();
    const W=innerWidth,H=innerHeight,y=Math.round(scrollY),marks=[];
    /* 고정(fixed)·스티키 요소를 지금 보이는 위치 그대로 담기 위해 위치를 기록 */
    for(const e of document.body.querySelectorAll('*')){const ps=getComputedStyle(e).position;
      if(ps==='fixed'){const r=e.getBoundingClientRect();if(r.width&&r.height&&r.bottom>0&&r.top<H){e.setAttribute('data-hgfx',[r.left,r.top+y,r.width,r.height].map(Math.round).join(','));marks.push(e)}continue}
      if(ps!=='sticky')continue;const cur=e.getBoundingClientRect().top;const o=e.style.position;e.style.position='static';const nat=e.getBoundingClientRect().top;e.style.position=o;const d=Math.round(cur-nat);if(d){e.setAttribute('data-hgsh',d);marks.push(e)}}
    let blob;
    try{
      blob=await modernScreenshot.domToBlob(document.documentElement,{width:W,height:H,scale:Math.min(window.devicePixelRatio||1,2),type:'image/png',font:false,timeout:15000,
        filter:n=>!(n.id&&(n.id=='hgShot'||n.id=='hgToast'||n.id=='hgShotDlg')),
        onCloneNode:r=>{r.style.transform=`translateY(${-y}px)`;r.style.height=(H+y)+'px';r.style.overflow='hidden';
          r.querySelectorAll('[data-hgsh]').forEach(e=>{e.style.position='relative';e.style.top=e.getAttribute('data-hgsh')+'px';e.style.zIndex='50'});
          r.querySelectorAll('[data-hgfx]').forEach(e=>{const[a,b,c,d]=e.getAttribute('data-hgfx').split(',');Object.assign(e.style,{position:'absolute',left:a+'px',top:b+'px',width:c+'px',height:d+'px',right:'auto',bottom:'auto',margin:'0',transform:'none',translate:'none',boxSizing:'border-box'})})}});
    }finally{marks.forEach(e=>{e.removeAttribute('data-hgsh');e.removeAttribute('data-hgfx')})}
    if(!blob)throw new Error('empty');
    show(blob,URL.createObjectURL(blob));
  }catch(e){console.warn('shot',e);toast('앗, 캡처에 실패했어요 😢 다시 해볼까요?')}
  finally{b.disabled=false}
}
function show(blob,url){
  const name=fname();const can=!!(navigator.clipboard&&window.ClipboardItem&&window.isSecureContext);
  const d=document.createElement('div');d.id='hgShotDlg';
  d.innerHTML=`<div class="bx"><b>📸 찰칵! 캡처했어요</b><img alt="캡처 미리보기" src="${url}"><div><button class="pri" data-a="dl">💾 PNG 저장</button>${can?'<button data-a="cp">📋 복사</button>':''}<button data-a="x">닫기</button></div></div>`;
  const close=()=>{d.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);document.removeEventListener('keydown',esc)};const esc=e=>{if(e.key=='Escape')close()};document.addEventListener('keydown',esc);
  d.addEventListener('click',async e=>{const a=e.target.dataset&&e.target.dataset.a;if(e.target===d||a=='x')return close();
    if(a=='dl'){const o=URL.createObjectURL(blob),l=document.createElement('a');l.href=o;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(o),4000);toast('💾 '+name+' 저장했어요!');close()}
    if(a=='cp'){try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);toast('📋 복사 완료! 붙여넣기 해봐요 ✨');close()}catch(err){toast('복사가 안 되는 브라우저예요 — PNG 저장을 써주세요 🙏')}}
  });
  document.body.appendChild(d);window.__hgShotLast={name,size:blob.size,url};
}
function init(){if(document.getElementById('hgShot'))return;const b=document.createElement('button');b.id='hgShot';b.type='button';b.title='화면 캡처 (Alt+Shift+S)';b.setAttribute('aria-label','화면 캡처');b.textContent='📸';b.onclick=shoot;document.body.appendChild(b)}
document.addEventListener('keydown',e=>{if(e.altKey&&e.shiftKey&&!e.ctrlKey&&!e.metaKey&&(e.code=='KeyS')&&innerWidth>=900){e.preventDefault();shoot()}});
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.HGShot={shoot};
})();
