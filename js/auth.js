/* Login / sign up against the MYOP API (MongoDB). Admin accounts are created on the server only. */
var mode='in';
function authMode(m){var a=$('role').value==='a';mode=a?'in':m;$('nmw').style.display=mode==='up'?'block':'none';$('atitle').textContent=mode==='up'?'Create your account':'Welcome back';$('go').textContent=mode==='up'?'Create account':'Continue';
 $('sw').style.display=a?'none':'block';$('sw').innerHTML=mode==='up'?'Have an account? <a href="#" onclick="authMode(\'in\');return false">Log in</a>':'New here? <a href="#" onclick="authMode(\'up\');return false">Create an account</a>'}
function login(){var e=$('em').value.trim(),p=$('pw').value,adm=$('role').value==='a',er=$('aerr');er.textContent='';
 if(!e||!p||(mode==='up'&&$('nm').value.trim().length<2)){er.textContent=mode==='up'?'Enter your name, email and a password.':'Enter your email and password.';return}
 var r=adm?api('POST','/api/admin/login',{email:e,password:p}):mode==='up'?api('POST','/api/auth/register',{name:$('nm').value,email:e,password:p}):api('POST','/api/auth/login',{email:e,password:p});
 if(!r.ok){er.textContent=r.data.error||'Could not sign in';return}
 user=r.data.user;user.admin=user.role==='admin';WS=api('GET','/api/session').data.workspace||{};go(user.admin?'admin':'home')}
$('role').onchange=function(){authMode(mode)};['em','pw','nm'].forEach(function(i){$(i).onkeydown=function(e){if(e.key==='Enter')login()}});authMode('in');
