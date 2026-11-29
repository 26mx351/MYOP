/* Share page */
function rShare(){var d=db.filter(function(x){return x.id===cur})[0]||{name:cfg.name||'My plushie',cfg:cfg,status:'Draft'};$('simg').innerHTML=img(d);$('sn').textContent=d.name;$('sp').textContent=(d.kind==='drawing'?'Custom drawing plushie':'Personality: '+d.cfg.pers)+' · Est. '+fmtPrice(calcPrice(d).total);$('sm').textContent=d.cfg.msg?'“'+d.cfg.msg+'”':'';$('ss').textContent=d.status}
function copy(){try{navigator.clipboard.writeText(location.href).then(function(){toast('Link copied')},function(){toast('Copy not available here')})}catch(e){toast('Copy not available here')}}
rShare();
