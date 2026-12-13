(function(){
  /* Checkout is open. Set OPEN=false to close the order buttons again. */
  var OPEN=true;
  var SET=/[?&]set=1/.test(location.search);
  var COL={black:["Black","#161616"],white:["White","#F4F3EF"],navy:["Navy","#1F2A44"],grey:["Dark grey","#3A3B3E"]};
  var ITEMS=window.WQ.items,PANTS=ITEMS.filter(function(o){return o.kind==="pants"})[0];
  function src(o,side,c){return o.kind==="pants"?"p/pants-"+c+".webp":side==="front"?"p/tee-front-"+c+".webp":"p/tee-back-"+o.n+"-"+c+".webp"}
  function url(o,set){return o.slug+".html"+(set?"?set=1":"")}
  function swatches(cols){return cols.map(function(c){return '<button type="button" data-c="'+c+'" style="background:'+COL[c][1]+'" aria-label="'+COL[c][0]+'"></button>'}).join("")}
  function press(host,key,val){[].forEach.call(host.querySelectorAll("button"),function(b){b.setAttribute("aria-pressed",b.dataset[key]===val?"true":"false")})}
  function $(id){return document.getElementById(id)}
  /* Cart: a list of {s: item slug, c: colour, z: size, q: quantity}, kept in this browser. */
  var MEM=[];
  function loadCart(){try{var v=JSON.parse(localStorage.getItem("wq_cart")||"[]");return Array.isArray(v)?v:[]}catch(e){return MEM}}
  function saveCart(c){MEM=c;try{localStorage.setItem("wq_cart",JSON.stringify(c))}catch(e){}badge()}
  function addLine(c,slug,col,size){var f=c.filter(function(l){return l.s===slug&&l.c===col&&l.z===size})[0];if(f)f.q=Math.min(f.q+1,9);else if(c.length<20)c.push({s:slug,c:col,z:size,q:1})}
  function badge(){var n=loadCart().reduce(function(a,l){return a+l.q},0),el=$("cartn");if(el)el.textContent=n}
  function bySlug(s){return ITEMS.filter(function(o){return o.slug===s})[0]}
  /* Works out what to charge: every tee paired with a pair of sweatpants becomes a $75 set. */
  function reckon(cart){
    var lines=cart.map(function(l){return {l:l,o:bySlug(l.s)}}).filter(function(x){return x.o&&x.o.cols.indexOf(x.l.c)>=0&&x.o.sizes.indexOf(x.l.z)>=0&&x.l.q>0});
    var tees=[],pants=0,sub=0;
    lines.forEach(function(x){sub+=x.o.price*x.l.q;if(x.o.kind==="tee")for(var i=0;i<x.l.q;i++)tees.push(x.o);else pants+=x.l.q});
    var pairs=Math.min(tees.length,pants),plans={};
    function put(p){plans[p]=(plans[p]||0)+1}
    tees.forEach(function(o,i){put(i<pairs?o.setplan:o.plan)});
    for(var i=pairs;i<pants;i++)put(PANTS.plan);
    return {lines:lines,sub:sub,pairs:pairs,total:sub-5*pairs,tees:tees.length,pants:pants,
      items:Object.keys(plans).map(function(p){return {plan:p,quantity:plans[p]}})};
  }
  function lineName(x){return x.o.name+(x.o.kind==="tee"?" tee":"")}
  function totsHtml(r){return '<div><span>Subtotal</span><b>$'+r.sub+'</b></div>'+(r.pairs?'<div class="save2"><span>Set saving ('+r.pairs+' &times; $5)</span><b>&minus;$'+(5*r.pairs)+'</b></div>':'')+'<div class="grand"><span>Total before tax</span><b>$'+r.total+'</b></div>'}

  function card(o){
    var el=document.createElement("article");el.className="card";
    var col=o.cols[0],two=o.kind==="tee"&&o.n!=="plain";
    el.innerHTML='<a class="tile" href="'+url(o)+'">'+(o.tag?'<span class="tag">'+o.tag+'</span>':'')
      +'<img class="a" width="640" height="640" loading="lazy" alt="">'+(two?'<img class="b" width="640" height="640" loading="lazy" alt="">':'')
      +'<span class="go" aria-hidden="true">View</span></a>'
      +'<div class="meta"><a class="nm" href="'+url(o)+'">'+o.name+'</a><span class="pr">$'+o.price+'</span></div>'
      +'<div class="sw" role="group" aria-label="Colour">'+swatches(o.cols)+'<span class="cn"></span></div>';
    function draw(){
      var a=el.querySelector(".a"),b=el.querySelector(".b");
      a.src=src(o,o.start,col);a.alt=o.name+(o.kind==="tee"?" tee":"")+" in "+COL[col][0].toLowerCase()+" (rendering)";
      if(b)b.src=src(o,"front",col);
      el.querySelector(".cn").textContent=COL[col][0];press(el.querySelector(".sw"),"c",col);
    }
    el.querySelector(".sw").addEventListener("click",function(e){var c=e.target.dataset.c;if(c){col=c;draw()}});
    draw();return el;
  }

  function home(){
    var tg=$("tee-grid"),sg=$("set-grid");
    ITEMS.forEach(function(o){
      if(o.kind!=="tee")return;
      tg.appendChild(card(o));
      var s=document.createElement("a");s.className="set";s.href=url(o,true);
      s.innerHTML='<div class="tile"><span class="tag volt">Save $5</span><img class="st" loading="lazy" width="640" height="640" alt="" src="'+src(o,o.start,"black")+'"><img class="sp" loading="lazy" width="640" height="640" alt="" src="p/pants-black.webp"></div>'
        +'<div class="meta"><span class="nm">'+o.name+' set</span><span class="pr">$75 <s>$80</s></span></div><p class="sub">'+o.name+' tee and sweatpants</p>';
      sg.appendChild(s);
    });
    var pr=document.createElement("a");pr.className="promo";pr.href="#sets";
    pr.innerHTML='<b>Add the sweatpants. <em>$75</em> the set.</b><span>Any tee with the sweatpants, $5 less than buying them apart.</span><i>See the sets</i>';
    tg.appendChild(pr);
    var psw=$("pants-sw"),pc="black";psw.innerHTML=swatches(PANTS.cols)+'<span class="cn"></span>';
    function pd(){$("pants-img").src="p/pants-"+pc+".webp";$("pants-img").alt="Sweatpants in "+COL[pc][0].toLowerCase()+" (rendering)";psw.querySelector(".cn").textContent=COL[pc][0];press(psw,"c",pc)}
    psw.addEventListener("click",function(e){var c=e.target.dataset.c;if(c){pc=c;pd()}});pd();
    var f=$("signup"),msg=$("fmsg");
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var v=$("email").value.trim();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){msg.textContent="That email does not look right. Check it and try again.";msg.className="fmsg bad";$("email").focus();return}
      var b=f.querySelector("button");b.disabled=true;b.textContent="Sending";
      var d=new URLSearchParams();d.append(window.WQ.field,v);
      fetch(window.WQ.form,{method:"POST",mode:"no-cors",body:d}).then(function(){
        f.reset();b.textContent="Done";msg.textContent="You are on the list. We will email you when something new lands.";msg.className="fmsg ok";
      }).catch(function(){
        b.disabled=false;b.textContent="Notify me";msg.textContent="That did not send. Check your connection and try again.";msg.className="fmsg bad";
      });
    });
  }

  function item(){
    var slug=document.body.dataset.slug,it=ITEMS.filter(function(o){return o.slug===slug})[0],tee=it.kind==="tee";
    var st={col:it.cols[0],side:it.start,size:null,set:tee&&SET,pcol:"black",psize:null,view:"item"};
    var big=$("big"),thumbs=$("thumbs"),sw=$("sw"),sizes=$("sizes"),buy=$("buy"),extra=$("extra"),mode=$("mode");
    sw.innerHTML=swatches(it.cols);
    sizes.innerHTML=it.sizes.map(function(z){return '<button type="button" data-z="'+z+'">'+z+'</button>'}).join("");
    if(tee){
      mode.innerHTML='<div class="mode" role="group" aria-label="What to buy"><button type="button" data-m="tee"><b>Tee only</b><span>$30</span></button><button type="button" data-m="set"><b>Set with sweatpants</b><span>$75 <s>$80</s></span></button></div>';
      $("psw").innerHTML=swatches(PANTS.cols);
      $("psizes").innerHTML=PANTS.sizes.map(function(z){return '<button type="button" data-z="'+z+'">'+z+'</button>'}).join("");
      mode.addEventListener("click",function(e){var b=e.target.closest("button");if(b){st.set=b.dataset.m==="set";if(!st.set&&st.view==="pants")st.view="item";draw()}});
      $("psw").addEventListener("click",function(e){var c=e.target.dataset.c;if(c){st.pcol=c;st.view="pants";draw()}});
      $("psizes").addEventListener("click",function(e){var z=e.target.dataset.z;if(z){st.psize=z;draw()}});
    }else{
      mode.innerHTML='<a class="upsell" href="index.html#tees"><b>Make it a set</b><span>Add any tee to your cart and the pair is $75 instead of $80</span></a>';
    }
    function views(){
      var v=tee?(it.start==="front"?[["item","front"],["item","back"]]:[["item","back"],["item","front"]]):[["item","front"]];
      if(st.set)v.push(["pants","front"]);return v;
    }
    function draw(){
      var vs=views();
      thumbs.innerHTML=vs.length>1?vs.map(function(v,i){var s=v[0]==="pants"?src(PANTS,"front",st.pcol):src(it,v[1],st.col);
        return '<button type="button" data-i="'+i+'" aria-label="Show '+(v[0]==="pants"?"the sweatpants":"the "+v[1])+'" aria-pressed="'+((st.view===v[0]&&(v[0]==="pants"||st.side===v[1]))?"true":"false")+'"><img alt="" width="96" height="96" src="'+s+'"></button>'}).join(""):"";
      if(st.view==="pants"){big.src=src(PANTS,"front",st.pcol);big.alt="Sweatpants in "+COL[st.pcol][0].toLowerCase()+" (rendering)"}
      else{big.src=src(it,st.side,st.col);big.alt=it.name+", "+st.side+", in "+COL[st.col][0].toLowerCase()+" (rendering)"}
      press(sw,"c",st.col);press(sizes,"z",st.size);
      $("cn").textContent=COL[st.col][0];$("zn").textContent=st.size||"Pick one";
      $("cost").innerHTML=st.set?'$75 <s>$80</s> <span class="save">Set price</span>':"$"+it.price;
      if(tee){press(mode,"m",st.set?"set":"tee");extra.hidden=!st.set;press($("psw"),"c",st.pcol);press($("psizes"),"z",st.psize);
        $("pcn").textContent=COL[st.pcol][0];$("pzn").textContent=st.psize||"Pick one"}
      var plan=st.set?it.setplan:it.plan;
      buy.innerHTML=OPEN?'<button type="button" class="btn wide" id="go">'+(st.set?"Add the set to cart · $75":"Add to cart · $"+it.price)+'</button><p class="small bad" id="need" role="alert"></p>'
        :'<button type="button" class="btn wide off" disabled>Checkout opens soon</button><p class="small"><a href="index.html#list">Get an email when it opens</a></p>';
    }
    buy.addEventListener("click",function(e){
      if(!e.target.closest("#go"))return;
      var miss=!st.size?(tee?"Pick a tee size first.":"Pick a size first."):(st.set&&!st.psize?"Pick a sweatpants size first.":"");
      if(miss){$("need").textContent=miss;return}
      var c=loadCart();addLine(c,it.slug,st.col,st.size);if(st.set)addLine(c,PANTS.slug,st.pcol,st.psize);saveCart(c);
      location.href="cart.html";
    });
    thumbs.addEventListener("click",function(e){var b=e.target.closest("button");if(b){var v=views()[+b.dataset.i];st.view=v[0];if(v[0]==="item")st.side=v[1];draw()}});
    sw.addEventListener("click",function(e){var c=e.target.dataset.c;if(c){st.col=c;st.view="item";draw()}});
    sizes.addEventListener("click",function(e){var z=e.target.dataset.z;if(z){st.size=z;draw()}});
    draw();
    var g=$("guide");
    $("open-guide").addEventListener("click",function(){if(g.showModal)g.showModal();else g.setAttribute("open","")});
    $("close-guide").addEventListener("click",function(){g.close?g.close():g.removeAttribute("open")});
    g.addEventListener("click",function(e){if(e.target===g&&g.close)g.close()});
    var more=$("more");ITEMS.forEach(function(o){if(o.slug!==slug)more.appendChild(card(o))});
  }

  function linesHtml(r,edit){
    return r.lines.map(function(x,i){
      return '<li><div class="tile ct"><img alt="" src="'+src(x.o,x.o.start,x.l.c)+'"></div><div class="cinfo"><a class="nm" href="'+url(x.o)+'">'+lineName(x)+'</a><span>'+COL[x.l.c][0]+', '+x.l.z+(edit?'':' &times; '+x.l.q)+'</span>'
        +(edit?'<div class="qty" data-i="'+i+'"><button type="button" data-d="-1" aria-label="One fewer">&minus;</button><b>'+x.l.q+'</b><button type="button" data-d="1" aria-label="One more">+</button><button type="button" class="link rm" data-d="0">Remove</button></div>':'')
        +'</div><b class="lp">$'+(x.o.price*x.l.q)+'</b></li>'}).join("");
  }
  function cartPage(){
    function draw(){
      var cart=loadCart(),r=reckon(cart);
      $("cart-empty").hidden=r.lines.length>0;$("cart-full").hidden=r.lines.length===0;
      if(!r.lines.length)return;
      $("clines").innerHTML=linesHtml(r,true);$("tots").innerHTML=totsHtml(r);
      $("hint").textContent=r.tees>r.pants?"Add sweatpants and each tee and pants pair drops to $75.":(r.pants>r.tees?"Add a tee and each tee and pants pair drops to $75.":"");
    }
    $("clines").addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;
      var r=reckon(loadCart()),x=r.lines[+b.closest(".qty").dataset.i];if(!x)return;
      var d=+b.dataset.d;x.l.q=d===0?0:Math.max(0,Math.min(9,x.l.q+d));
      saveCart(r.lines.map(function(y){return y.l}).filter(function(l){return l.q>0}));draw();
    });
    draw();
  }
  function checkout(){
    var q=new URLSearchParams(location.search),status=q.get("status");
    if(status){
      $("co").hidden=true;
      if(status==="succeeded"){saveCart([]);$("done").hidden=false}else{$("fail").hidden=false}
      return;
    }
    var r=reckon(loadCart());
    if(!r.lines.length){location.replace("cart.html");return}
    $("clines").innerHTML=linesHtml(r,false);$("tots").innerHTML=totsHtml(r);
    var meta={lines:String(r.lines.length)};
    r.lines.forEach(function(x,i){meta["line_"+(i<9?"0":"")+(i+1)]=lineName(x)+" | "+COL[x.l.c][0]+" | "+x.l.z+" | x"+x.l.q});
    var F=["name","a1","a2","city","state","zip","country"];
    function val(k){return $("s-"+k).value.replace(/\s+/g," ").trim()}
    try{var old=JSON.parse(sessionStorage.getItem("wq_ship")||"null");if(old)F.forEach(function(k){if(old[k])$("s-"+k).value=old[k]})}catch(e){}
    var ship=null;
    function fail(){$("whop-checkout").innerHTML='<p class="small bad">Checkout could not load. Refresh the page, or try another browser.</p>'}
    var DONE=false;
    /* Keep the buyer on this site's thank-you screen instead of being sent to a Whop page after ordering. */
    if(window.navigation&&navigation.addEventListener)navigation.addEventListener("navigate",function(e){
      try{
        var u=new URL(e.destination.url);if(u.origin===location.origin||!e.cancelable)return;
        if(DONE)e.preventDefault();
      }catch(x){}
    });
    function finish(){DONE=true;saveCart([]);try{sessionStorage.removeItem("wq_ship")}catch(e){}$("co").hidden=true;$("done").hidden=false;$("whop-checkout").innerHTML="";window.scrollTo(0,0)}
    function pay(){
      var tries=0;(function start(){
        if(!window.WhopElements){if(++tries>40)return fail();return setTimeout(start,250)}
        try{
          var co=window.WhopElements().checkout.create({items:r.items,metadata:meta,returnUrl:location.origin+location.pathname,
            appearance:{theme:{appearance:"dark",accentColor:"lime"},variables:{"--radius":"4px"},classes:{"whop-EmailSignIn":{display:"none"}}},
            onComplete:finish});
          $("whop-checkout").innerHTML="";
          co.create("checkout",{defaultValues:{shippingAddress:{name:ship.name,line1:ship.a1,line2:ship.a2,city:ship.city,state:ship.state,postal_code:ship.zip,country:ship.country}}}).mount("#whop-checkout");
        }catch(e){console.log("[WQ] checkout error",e&&e.message);fail()}
      })();
    }
    $("ship").addEventListener("submit",function(e){
      e.preventDefault();
      var s={};F.forEach(function(k){s[k]=val(k)});
      if(!s.name||!s.a1||!s.city||!s.state||!s.zip||!s.country){$("shiperr").hidden=false;return}
      try{sessionStorage.setItem("wq_ship",JSON.stringify(s))}catch(e2){}
      meta.ship_name=s.name;meta.ship_address=s.a1+(s.a2?", "+s.a2:"");meta.ship_city=s.city;meta.ship_state=s.state;meta.ship_zip=s.zip;var cn=$("s-country").selectedOptions[0].textContent;meta.ship_country=cn;ship=s;
      $("shiptxt").textContent=s.name+", "+meta.ship_address+", "+s.city+", "+s.state+" "+s.zip+", "+cn;
      $("ship").hidden=true;$("paystep").hidden=false;pay();
    });
    $("shipedit").addEventListener("click",function(){location.reload()});
  }
  var pg=document.body.dataset.page;
  badge();
  if(pg==="home")home();else if(pg==="checkout")checkout();else if(pg==="cart")cartPage();else item();
})();
