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
      mode.innerHTML='<a class="upsell" href="index.html#sets"><b>Make it a set</b><span>Add any tee and pay $75 instead of $80</span></a>';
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
      buy.innerHTML=OPEN?'<button type="button" class="btn wide" id="go">'+(st.set?"Order the set · $75":"Order now · $"+it.price)+'</button><p class="small bad" id="need" role="alert"></p>'
        :'<button type="button" class="btn wide off" disabled>Checkout opens soon</button><p class="small"><a href="index.html#list">Get an email when it opens</a></p>';
    }
    buy.addEventListener("click",function(e){
      if(!e.target.closest("#go"))return;
      var miss=!st.size?(tee?"Pick a tee size first.":"Pick a size first."):(st.set&&!st.psize?"Pick a sweatpants size first.":"");
      if(miss){$("need").textContent=miss;return}
      var q="i="+it.slug+"&c="+st.col+"&z="+st.size+(st.set?"&set=1&pc="+st.pcol+"&pz="+st.psize:"");
      location.href="checkout.html?"+q;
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

  function checkout(){
    var q=new URLSearchParams(location.search),it=ITEMS.filter(function(o){return o.slug===q.get("i")})[0];
    var status=q.get("status");
    if(status){
      $("co").hidden=true;
      if(status==="succeeded"){$("done").hidden=false}else{$("fail").hidden=false;q.delete("status");q.delete("payment");$("retry").href="checkout.html?"+q.toString()}
      return;
    }
    var c=q.get("c"),z=q.get("z"),set=q.get("set")==="1"&&it&&it.kind==="tee",pc=q.get("pc"),pz=q.get("pz");
    var ok=it&&it.cols.indexOf(c)>=0&&it.sizes.indexOf(z)>=0&&(!set||(PANTS.cols.indexOf(pc)>=0&&PANTS.sizes.indexOf(pz)>=0));
    if(!ok){location.replace("index.html");return}
    var tee=it.kind==="tee",label=it.name+(tee?" tee":"");
    $("back").href=it.slug+".html"+(set?"?set=1":"");
    $("co-tile").innerHTML='<img alt="" src="'+src(it,it.start,c)+'">'+(set?'<img class="two" alt="" src="'+src(PANTS,"front",pc)+'">':'');
    if(set)$("co-tile").classList.add("pair");
    $("co-name").textContent=set?it.name+" set":label;
    var lines=['<li><span>'+label+'</span><b>'+COL[c][0]+', '+z+'</b></li>'];
    if(set)lines.push('<li><span>Sweatpants</span><b>'+COL[pc][0]+', '+pz+'</b></li>');
    $("co-lines").innerHTML=lines.join("");
    $("co-price").innerHTML=set?'$75 <s>$80</s>':'$'+it.price;
    var meta={item:set?it.name+" set":label,summary:label+": "+COL[c][0]+", "+z+(set?" | Sweatpants: "+COL[pc][0]+", "+pz:"")};
    meta[tee?"tee_size":"pants_size"]=z;meta[tee?"tee_colour":"pants_colour"]=COL[c][0];
    if(set){meta.pants_size=pz;meta.pants_colour=COL[pc][0]}
    function fail(){$("whop-checkout").innerHTML='<p class="small bad">Checkout could not load. Refresh the page, or try another browser.</p>'}
    var tries=0;(function start(){
      if(!window.WhopElements){if(++tries>40)return fail();return setTimeout(start,250)}
      try{
        var back=location.origin+location.pathname+"?"+q.toString();
        var co=window.WhopElements().checkout.create({plan:{id:set?it.setplan:it.plan},metadata:meta,returnUrl:back,
          appearance:{theme:{appearance:"dark",accentColor:"lime"},variables:{"--radius":"4px"}},
          onComplete:function(){$("co").hidden=true;$("done").hidden=false;window.scrollTo(0,0)}});
        $("whop-checkout").innerHTML="";
        co.create("checkout").mount("#whop-checkout");
      }catch(e){console.log("[WQ] checkout error",e&&e.message);fail()}
    })();
  }
  var pg=document.body.dataset.page;
  if(pg==="home")home();else if(pg==="checkout")checkout();else item();
})();
