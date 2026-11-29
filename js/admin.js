/* Admin: review queue and decisions */
var selA=null;
function rAdmin(){$('aq').innerHTML=db.filter(function(d){return d.status!=='Draft'}).map(function(d){var k=check(d.cfg);return'<tr><td>'+d.name+'</td><td>'+d.owner+'</td><td style="color:var(--'+k.res[0]+')">'+k.res[1]+'</td><td><b>'+fmtPrice(calcPrice(d).total)+'</b></td><td><span class="st '+d.status.split(' ')[0]+'">'+d.status+'</span></td><td><button class="btn sm" onclick="review('+d.id+')">Review</button></td></tr>'}).join('')||'<tr><td colspan="6" class="sub">Nothing submitted yet.</td></tr>'}
function review(id){selA=id;var d=db.filter(function(x){return x.id===id})[0];$('rv').style.display='block';$('rt').textContent=d.name+' by '+d.owner;$('rpr').innerHTML='<small>Estimated price</small><b>'+fmtPrice(calcPrice(d).total)+'</b>';$('rimg').innerHTML=img(d);$('rf').innerHTML=lis(d.cfg);$('rc').value=d.note||''}
function decide(s){var d=db.filter(function(x){return x.id===selA})[0];d.status=s;d.note=$('rc').value;save();rAdmin();toast(s)}
rAdmin();
