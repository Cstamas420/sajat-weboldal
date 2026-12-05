(function(){
  "use strict";
  document.documentElement.classList.add("js");
  var y=document.getElementById("year"); if(y) y.textContent=new Date().getFullYear();

  // Mobilmenü
  var burger=document.getElementById("burgerBtn"), menu=document.getElementById("mobileMenu");
  function setMenu(open){ menu.hidden=!open; burger.setAttribute("aria-expanded",String(open)); burger.setAttribute("aria-label",open?"Menü bezárása":"Menü megnyitása"); }
  if(burger&&menu){
    burger.addEventListener("click",function(){ setMenu(menu.hidden); });
    menu.querySelectorAll("a").forEach(function(a){ a.addEventListener("click",function(){ setMenu(false); }); });
    document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!menu.hidden){ setMenu(false); burger.focus(); } });
    window.addEventListener("resize",function(){ if(window.innerWidth>920) setMenu(false); });
  }

  // Megjelenés görgetéskor
  var els=document.querySelectorAll(".reveal");
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("visible"); io.unobserve(e.target); } }); },{threshold:.12,rootMargin:"0px 0px -40px 0px"});
    els.forEach(function(el){ io.observe(el); });
  } else els.forEach(function(el){ el.classList.add("visible"); });

  // Aktív menüpont + mobil CTA elrejtése az űrlapnál
  var links=document.querySelectorAll(".navlinks a");
  var mcta=document.querySelector(".mobile-cta"), quote=document.getElementById("ajanlat");
  if("IntersectionObserver" in window){
    var so=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ links.forEach(function(l){ l.classList.toggle("active", l.getAttribute("href")==="#"+e.target.id); }); } }); },{rootMargin:"-45% 0px -50% 0px"});
    ["szolgaltatasok","hogyan","kiknek","kapcsolat"].forEach(function(id){ var s=document.getElementById(id); if(s) so.observe(s); });
    if(mcta&&quote){ new IntersectionObserver(function(es){ mcta.classList.toggle("hide", es[0].isIntersecting); }).observe(quote); }
  }

  // Ajánlatkérő űrlap (Formspree)
  var form=document.getElementById("ajanlatForm"); if(!form) return;
  var statusEl=document.getElementById("formStatus"), btn=document.getElementById("submitBtn");
  var EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MSG={nev:"Kérjük, add meg a neved.",ceg:"Kérjük, add meg a cég nevét.",email:"Kérjük, add meg az e-mail-címed.",cel:"Kérjük, válaszd ki a kampány célját.",hely:"Kérjük, add meg a tervezett helyszínt vagy területet.",ido:"Kérjük, add meg a tervezett időzítést.",adatkezeles:"Az ajánlatkéréshez el kell fogadnod az adatkezelési tájékoztatót."};
  function setErr(el,msg){ var e=document.getElementById(el.id+"-err"); el.setAttribute("aria-invalid",msg?"true":"false"); if(e) e.textContent=msg||""; }
  function check(el){
    var v=el.type==="checkbox"?el.checked:el.value.trim();
    if(el.required&&!v){ setErr(el,MSG[el.id]); return false; }
    if(el.id==="email"&&!EMAIL_RE.test(v)){ setErr(el,"Kérjük, érvényes e-mail-címet adj meg (pl. nev@ceg.hu)."); return false; }
    if(el.id==="telefon"&&v&&!/^[+0-9 ()\/-]{6,30}$/.test(v)){ setErr(el,"Kérjük, érvényes telefonszámot adj meg, vagy hagyd üresen."); return false; }
    setErr(el,""); return true;
  }
  var fields=form.querySelectorAll("#nev,#ceg,#email,#telefon,#cel,#hely,#ido,#adatkezeles");
  fields.forEach(function(el){
    el.addEventListener("blur",function(){ if(el.getAttribute("aria-invalid")!==null) check(el); });
    el.addEventListener("input",function(){ if(el.getAttribute("aria-invalid")==="true") check(el); });
    el.addEventListener("change",function(){ if(el.getAttribute("aria-invalid")==="true") check(el); });
  });
  function setStatus(t,cls,html){ statusEl.className="form-status"+(cls?" "+cls:""); if(html) statusEl.innerHTML=t; else statusEl.textContent=t; }
  var FAIL='Nem sikerült elküldeni az üzenetet. Kérjük, próbáld újra, vagy írj közvetlenül: <a href="mailto:csetetamas22@gmail.com">csetetamas22@gmail.com</a>';
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var ok=true, first=null;
    fields.forEach(function(el){ if(!check(el)){ ok=false; if(!first) first=el; } });
    if(!ok){ setStatus("Kérjük, javítsd a megjelölt mezőket.","error"); first.focus(); return; }
    btn.disabled=true; btn.textContent="Küldés…"; setStatus("");
    fetch(form.action,{method:"POST",headers:{"Accept":"application/json"},body:new FormData(form)})
      .then(function(r){
        if(r.ok){ setStatus("Köszönjük, megkaptuk az ajánlatkérésed! Hamarosan jelentkezünk a megadott e-mail-címen.","success"); form.reset(); fields.forEach(function(el){ el.removeAttribute("aria-invalid"); }); }
        else setStatus(FAIL,"error",true);
      })
      .catch(function(){ setStatus(FAIL,"error",true); })
      .then(function(){ btn.disabled=false; btn.textContent="Ajánlatot kérek"; });
  });
})();
