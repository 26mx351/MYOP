/* Drawing requests: animated status box (customer) + dashboard and admin extras. */
(function(){
if(window.__FS&&window.__FS['css/drawing.css']){var l=document.createElement('style');l.textContent=window.__FS['css/drawing.css'];document.head.appendChild(l)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(t){return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}
window.escH=esc;
window.statusBox=function(d){var v=d.verify||{},h;
 if(v.state==='pending')h=['p','⏳','<b>Design not yet verified</b><br>Our team is checking that your drawing can be made into a plushie. This page updates when we decide.'];
 else if(v.state==='approved')h=['a','✅','<b>Verified and approved</b><br>Estimated delivery: <b>'+fmt(v.eta)+'</b>'+(v.days?' (about '+v.days+' days from approval)':'')];
 else if(v.state==='rejected')h=['r','💬','<b>Not approved</b><br>Reason: '+esc(v.reason||'No reason given')+'<br><small>You can edit the design and submit it again.</small>'];
 else h=['d','✏️','<b>Draft</b><br>Submit it for verification when you are happy with the 3D model.'];
 return'<div class="sbx '+h[0]+'" role="status"><span class="ic" aria-hidden="true">'+h[1]+'</span><div>'+h[2]+'</div></div>'};
var tag=function(d){var s=(d.verify||{}).state;return s==='pending'?'Not verified':s==='approved'?'Approved':s==='rejected'?'Rejected':'Draft'};
/* customer dashboard: swap the status chip of drawing designs for the animated box */
if(document.getElementById('dl')){$$('#dl .card').forEach(function(c){var b=c.querySelector('button[onclick^="open_("]');if(!b)return;
 var id=+b.getAttribute('onclick').match(/\d+/)[0],d=db.filter(function(x){return x.id===id})[0];if(!d||d.kind!=='drawing')return;
 var st=c.querySelector('.st');if(st)st.outerHTML=statusBox(d);c.querySelector('h3').insertAdjacentHTML('beforeend','<span class="dbadge">Drawing → 3D</span>');
 b.setAttribute('onclick','setCur('+id+');go(\'studio\')')})}
/* admin: separate review queue for drawing requests */
if(document.getElementById('aq')){
 var o=window.rAdmin;window.rAdmin=function(){o();$$('#aq tr').forEach(function(tr){var b=tr.querySelector('button[onclick^="review("]');if(!b)return;var id=+b.getAttribute('onclick').match(/\d+/)[0],d=db.filter(function(x){return x.id===id})[0];if(d&&d.kind==='drawing')tr.remove()})};
 var sec=$('admin'),q=document.createElement('div');q.className='card';q.style.marginTop='16px';
 q.innerHTML='<h3>Drawing requests</h3><p class="sub">Customer drawings turned into 3D plushies. Approve with a delivery estimate, or reject with a reason.</p><table><thead><tr><th>Design</th><th>By</th><th>Sent</th><th>Price</th><th>Status</th><th></th></tr></thead><tbody id="dqb"></tbody></table>';
 var pv=document.createElement('div');pv.className='card';pv.style.cssText='display:none;margin-top:16px';sec.appendChild(q);sec.appendChild(pv);
 var sel=null,list=function(){return db.filter(function(d){return d.kind==='drawing'&&d.verify&&d.verify.state&&d.verify.state!=='draft'})};
 function rows(){$('dqb').innerHTML=list().map(function(d){return'<tr><td>'+esc(d.name)+'</td><td>'+esc(d.owner)+'</td><td>'+(d.verify.at?fmt(d.verify.at):'')+'</td><td><b>'+fmtPrice(calcPrice(d,'drawing').total)+'</b></td><td><span class="dbadge">'+tag(d)+'</span></td><td><button class="btn sm" onclick="drReview('+d.id+')">Review</button></td></tr>'}).join('')||'<tr><td colspan="6" class="sub">No drawing requests yet.</td></tr>'}
 function notes(a){a=a||{};var n=[];n.push(a.cover<.08?['bad','The drawing is very small in the frame; ask for a closer picture.']:['ok','Drawing fills '+Math.round(a.cover*100)+'% of the picture.']);
  n.push(a.colours>40?['warn','Many colours ('+a.colours+'): needs printed fabric or multi-colour embroidery.']:['ok','Colour count is manageable ('+a.colours+').']);
  n.push(a.thin>.35?['warn','Many thin parts: they may not hold stuffing; they could be thickened.']:['ok','Shape is thick enough to stuff.']);
  return n.map(function(x){return'<li><b class="'+x[0]+'">'+(x[0]==='ok'?'✓':x[0]==='warn'?'!':'✕')+'</b> '+x[1]+'</li>'}).join('')}
 window.drReview=function(id){sel=id;var d=db.filter(function(x){return x.id===id})[0],p=d.drawing.params||{};pv.style.display='block';
  pv.innerHTML='<h3>'+esc(d.name)+' by '+esc(d.owner)+'</h3><div class="est"><small>Estimated price</small><b>'+fmtPrice(calcPrice(d,'drawing').total)+'</b></div><div class="dimgs"><div><small>Customer drawing</small><br><img src="'+d.drawing.src+'" alt="Drawing"></div><div><small>3D result</small><br><img src="'+(d.thumb||'')+'" alt="3D preview"></div></div>'+
  '<ul class="ck">'+notes(d.drawing.analysis)+'<li><b class="ok">•</b> '+p.size+' cm, '+esc(p.fab)+' fabric'+((p.acc||[]).length?', with '+esc(p.acc.join(', ')):'')+'</li></ul>'+
  '<label>Estimated delivery (days after approval)</label><input id="ddays" type="number" min="1" max="180" value="'+(d.verify.days||21)+'"><label>Rejection reason (needed to reject)</label><textarea id="drs" rows="2" style="width:100%">'+esc(d.verify.reason||'')+'</textarea><p>'+statusBox(d)+'<button class="btn p" onclick="drDecide(1)">Approve</button> <button class="btn" onclick="drDecide(0)">Reject</button> <button class="btn" onclick="var x=db.filter(function(z){return z.id==='+d.id+'})[0];if(x)showReceipt(x,\'drawing\')">View receipt</button></p>';pv.scrollIntoView({behavior:'smooth'})};
 window.drDecide=function(ok){var d=db.filter(function(x){return x.id===sel})[0];if(!d)return;
  if(ok){var n=Math.max(1,Math.min(180,+$('ddays').value||21));d.verify={state:'approved',days:n,eta:Date.now()+n*864e5,at:d.verify.at,decided:Date.now()};d.status='Approved'}
  else{var r=$('drs').value.trim();if(r.length<5){toast('Please give a reason (at least 5 characters)');return}d.verify={state:'rejected',reason:r,at:d.verify.at,decided:Date.now()};d.status='Rejected'}
  save();rows();drReview(sel);toast(ok?'Approved':'Rejected')};
 window.rAdmin();rows()}
})();
