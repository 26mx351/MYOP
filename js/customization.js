/* Customization start: image upload and start from scratch */
$('up').onchange=function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var k=document.createElement('canvas');k.width=k.height=16;var x=k.getContext('2d');x.drawImage(i,0,0,16,16);var p=x.getImageData(0,0,16,16).data,R=0,G=0,B=0,n=0;for(var j=0;j<p.length;j+=4){if(p[j+3]>100){R+=p[j];G+=p[j+1];B+=p[j+2];n++}}n=n||1;
 var sc=Math.min(1,1024/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(i.width*sc));c.height=Math.max(8,Math.round(i.height*sc));c.getContext('2d').drawImage(i,0,0,c.width,c.height);
 var d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,hasA=false;for(var a=3;a<d.length;a+=4){if(d[a]<250){hasA=true;break}}
 var dataUrl=hasA?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.85);
 var fab='#'+[R,G,B].map(function(v){return('0'+Math.round(v/n).toString(16)).slice(-2)}).join('');
 var upRes=typeof api==='function'?api('POST','/api/uploads',{dataUrl:dataUrl,fileType:hasA?'image/png':'image/jpeg',detectedColour:fab}):{ok:false};
 ssSet('myop_drawing_upload',upRes.ok&&upRes.data.file_url?upRes.data.file_url:dataUrl);
 ssSet('myop_drawing_name',f.name.replace(/\.[^.]+$/,'').slice(0,40));
 cfg=Object.assign({},C0);cfg.fabric=fab;saveCfg();setCur(null);$('upv').innerHTML='<img src="'+r.result+'" alt="">';$('uptxt').innerHTML='Drawing ready for 3D generation! Main colour: <b style="color:'+cfg.fabric+'">'+cfg.fabric+'</b>. Open in studio to view &amp; customise your 3D plushie.';$('upgo').style.display='inline-block'};i.src=r.result};r.readAsDataURL(f)};
