(function(){
  /* Checkout is closed to the public. Opening any page with #preview at the end of the address turns the buttons on for testing, and the links carry it to the other pages. */
  var OPEN=location.hash==="#preview";
  var COL={black:["Black","#161616"],white:["White","#F7F7F5"],navy:["Navy","#1F2A44"],grey:["Dark grey","#3A3B3E"]};
  var it=window.ITEM,tee=it.kind==="tee";
  var st={col:it.cols[0],side:it.start,size:null};
  function src(o,side,c){return o.kind==="pants"?"img/pants-"+c+".webp":side==="front"?"img/tee-front-"+c+".webp":"img/tee-back-"+o.n+"-"+c+".webp"}
  var big=document.getElementById("big"),thumbs=document.getElementById("thumbs"),sw=document.getElementById("sw"),sizes=document.getElementById("sizes"),buy=document.getElementById("buy");
  var sides=tee?(it.start==="front"?["front","back"]:["back","front"]):[];
  thumbs.innerHTML=sides.map(function(s){return '<button type="button" data-s="'+s+'" aria-label="Show the '+s+'"><img alt="" width="84" height="84"></button>'}).join("");
  sw.innerHTML=it.cols.map(function(c){return '<button type="button" data-c="'+c+'" style="background:'+COL[c][1]+'" aria-label="'+COL[c][0]+'"></button>'}).join("");
  sizes.innerHTML=it.sizes.map(function(z){return '<button type="button" data-z="'+z+'">'+z+'</button>'}).join("");
  buy.innerHTML=OPEN?'<a class="buy live" href="https://whop.com/checkout/'+it.plan+'" target="_blank" rel="noopener">Order now</a><p class="note">You confirm your size and colour at checkout.</p>'
    :'<button type="button" class="buy" disabled>Checkout opens at launch</button>';
  function press(host,key,val){[].forEach.call(host.querySelectorAll("button"),function(b){b.setAttribute("aria-pressed",b.dataset[key]===val?"true":"false")})}
  function draw(){
    big.src=src(it,st.side,st.col);
    big.alt=it.name+", "+st.side+", in "+COL[st.col][0].toLowerCase()+" (mockup)";
    [].forEach.call(thumbs.querySelectorAll("button"),function(b){b.firstChild.src=src(it,b.dataset.s,st.col)});
    press(thumbs,"s",st.side);press(sw,"c",st.col);press(sizes,"z",st.size);
    document.getElementById("cn").textContent=COL[st.col][0];
    document.getElementById("zn").textContent=st.size||"pick one";
  }
  thumbs.addEventListener("click",function(e){var b=e.target.closest("button");if(b){st.side=b.dataset.s;draw()}});
  sw.addEventListener("click",function(e){var c=e.target.dataset.c;if(c){st.col=c;draw()}});
  sizes.addEventListener("click",function(e){var z=e.target.dataset.z;if(z){st.size=z;draw()}});
  draw();
  document.getElementById("more").innerHTML=window.ALL.filter(function(o){return o.slug!==it.slug}).map(function(o){
    return '<a class="card" href="'+o.slug+'.html"><div class="pic"><img loading="lazy" width="360" height="360" alt="'+o.name+' (mockup)" src="'+src(o,o.start,"black")+'"></div><div class="nm"><span>'+o.name+'</span><span>$'+o.price+'</span></div></a>'}).join("");
  if(OPEN)[].forEach.call(document.querySelectorAll('a[href$=".html"],a[href^="index.html"]'),function(a){
    var h=a.getAttribute("href");a.setAttribute("href",h.indexOf("#")<0?h+"#preview":h)});
})();
