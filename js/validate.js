/* Validation report and submit for review */
function rVal(){var k=check(cfg);$('vres').innerHTML='Result: <span class="'+k.res[0]+'" style="color:var(--'+k.res[0]+')">'+k.res[1]+'</span>';$('vest').innerHTML='<small>Estimated price</small><b>'+fmtPrice(calcPrice(cfg,'scratch').total)+'</b>';$('vl').innerHTML=lis(cfg);$('vimg').innerHTML=(ssGet('myop_thumb')?'<img src="'+ssGet('myop_thumb')+'" alt="">':'🧸')}
function submitD(){persist('Submitted');toast('Submitted for admin review');setTimeout(function(){go('dash')},900)}
rVal();
