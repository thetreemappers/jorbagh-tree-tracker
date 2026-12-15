(function(){
  var SURL='https://dcciktuwyjrvkynmxdjn.supabase.co';
  var SKEY='sb_publishable_P7huX1OveJrk5zvTYufakw_KlOmJ8JW';
  try{
    if(!navigator.geolocation)return;
    if(localStorage.getItem('loc_shared')==='1')return;
    var dis=parseInt(localStorage.getItem('loc_dismissed')||'0',10);
    if(dis&&Date.now()-dis<7*24*3600*1000)return;
  }catch(e){return;}

  function start(){
    if(navigator.permissions&&navigator.permissions.query){
      navigator.permissions.query({name:'geolocation'}).then(function(p){
        if(p.state==='denied')return;
        if(p.state==='granted'){
          navigator.geolocation.getCurrentPosition(function(pos){save(pos.coords.latitude,pos.coords.longitude);},function(){},{timeout:15000,maximumAge:600000});
          return;
        }
        setTimeout(show,2500);
      }).catch(function(){setTimeout(show,2500);});
    }else setTimeout(show,2500);
  }

  var css='#ls-card{position:fixed;left:16px;bottom:16px;z-index:99999;max-width:340px;background:#fff;border:1px solid rgba(61,107,74,.18);border-radius:18px;box-shadow:0 12px 40px rgba(26,33,24,.22);padding:18px 18px 16px;font-family:Outfit,sans-serif;color:#1a2118;animation:lsin .35s ease-out}'+
  '@keyframes lsin{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}'+
  '#ls-card .t{font-family:"Cormorant Garamond",serif;font-size:20px;font-weight:700;margin-bottom:4px}'+
  '#ls-card .d{font-size:13px;color:#4a6355;line-height:1.55;margin-bottom:12px}'+
  '#ls-card .b{display:flex;gap:8px}'+
  '#ls-card button{font-family:Outfit,sans-serif;font-size:13.5px;font-weight:600;border-radius:12px;padding:10px 16px;cursor:pointer;border:none}'+
  '#ls-yes{background:#1e3d28;color:#fff;flex:1}#ls-no{background:#efe9da;color:#3d5c30}'+
  '@media(max-width:600px){#ls-card{left:12px;right:12px;bottom:12px;max-width:none}}';

  function show(){
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var c=document.createElement('div');c.id='ls-card';
    c.innerHTML='<div class="t">📍 Put yourself on the Tree Trail</div><div class="d">Share your location and you will appear as a pin on our community map. We only save your city, never your exact position.</div><div class="b"><button id="ls-yes">Enable location</button><button id="ls-no">Not now</button></div>';
    document.body.appendChild(c);
    document.getElementById('ls-no').onclick=function(){try{localStorage.setItem('loc_dismissed',String(Date.now()));}catch(e){}c.remove();};
    document.getElementById('ls-yes').onclick=function(){
      var yes=document.getElementById('ls-yes');yes.textContent='Locating…';
      navigator.geolocation.getCurrentPosition(function(pos){
        save(pos.coords.latitude,pos.coords.longitude).then(function(ok){
          c.innerHTML=ok?'<div class="t">Thank you! 🌱</div><div class="d">You are now on the Tree Trail map.</div><div class="b"><button id="ls-yes" onclick="location.href=\'trail.html\'">See the map</button><button id="ls-no" onclick="document.getElementById(\'ls-card\').remove()">Close</button></div>':'<div class="t">Something went wrong</div><div class="d">We could not save your location. Please try again later.</div><div class="b"><button id="ls-no" onclick="document.getElementById(\'ls-card\').remove()">Close</button></div>';
        });
      },function(){
        try{localStorage.setItem('loc_dismissed',String(Date.now()));}catch(e){}
        c.innerHTML='<div class="t">No problem</div><div class="d">Location access was blocked. You can still explore the map.</div><div class="b"><button id="ls-no" onclick="document.getElementById(\'ls-card\').remove()">Close</button></div>';
      },{timeout:15000,maximumAge:600000});
    };
  }

  async function save(lat,lng){
    try{
      // round to ~11 km so the exact position is never stored
      var rl=Math.round(lat*10)/10,rg=Math.round(lng*10)/10;
      var city='Unknown',country='Unknown';
      try{
        var j=await (await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude='+rl+'&longitude='+rg+'&localityLanguage=en')).json();
        city=j.city||j.locality||j.principalSubdivision||'Unknown';country=j.countryName||'Unknown';
      }catch(e){}
      var key=localStorage.getItem('visitor_key');
      if(!key){key=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);localStorage.setItem('visitor_key',key);}
      var r=await fetch(SURL+'/rest/v1/visitor_locations?on_conflict=visitor_key',{method:'POST',headers:{'apikey':SKEY,'Authorization':'Bearer '+SKEY,'Content-Type':'application/json','Prefer':'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({visitor_key:key,city:city,country:country,latitude:rl,longitude:rg})});
      if(!r.ok)return false;
      localStorage.setItem('loc_shared','1');
      return true;
    }catch(e){return false;}
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
