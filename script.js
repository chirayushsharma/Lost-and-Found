// Campus Lost & Found: demo data, matching logic, handlers and page rendering.

const CATS=['ID Card','Electronics','Bottle','Bag','Keys','Books','Clothing','Other'];
const TODAY='2026-12-09';
let U,I,M,C,N,me,view,fl,filt,seq;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
const usr=id=>U.find(u=>u.id===id);
const itm=id=>I.find(i=>i.id===id);
function reset(){
 U=[{id:1,n:'Rahul Sharma',cid:'S1001',r:'user'},{id:2,n:'Priya Das',cid:'S1002',r:'user'},{id:3,n:'Staff Office',cid:'STAFF001',r:'staff'}];
 I=[];M=[];C=[];N=[];seq=1;me=1;fl='';filt={};view={p:'home'};
 add(1,'lost','Bottle','Blue water bottle','Blue bottle with a sticker on the lid','Library','2026-12-07','','Open');
 add(2,'found','Electronics','Casio calculator','Scientific calculator found on a desk','Block B','2026-12-06','Initials A.K. scratched on the back','Received at Office');
 add(1,'lost','Electronics','Black calculator','Black scientific calculator','Block B','2026-12-05','','Open');
 add(2,'found','Bottle','Blue bottle','Blue bottle found near the shelves','Library','2026-12-08','Dent at the bottom and a cricket bat sticker on the lid','Reported');
 render();
}
function add(rep,type,cat,title,desc,loc,date,hidden,status){const i={id:seq++,rep,type,cat,title,desc,loc,date,hidden,status};I.push(i);runMatch(i.id);return i}
function notify(uid,msg){N.unshift({uid,msg,read:false})}
const words=t=>new Set((String(t||'').toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>2));
function score(l,f){
 let s=l.cat===f.cat?40:0;
 const a=words(l.title+' '+l.desc),b=words(f.title+' '+f.desc),u=new Set([...a,...b]);
 if(u.size)s+=Math.round(30*[...a].filter(w=>b.has(w)).length/u.size);
 const d=Math.round((new Date(f.date)-new Date(l.date))/864e5);
 s+=d>=0&&d<=7?15:(d>7&&d<=30?7:0);
 const x=l.loc.toLowerCase().trim(),y=f.loc.toLowerCase().trim();
 if(x&&y)s+=x===y?15:(x.includes(y)||y.includes(x)?7:0);
 return s;
}
function runMatch(id){
 const it=itm(id);
 if(it.type==='found'&&!['Received at Office','Claim Submitted'].includes(it.status))return;
 const others=it.type==='found'?I.filter(o=>o.type==='lost'&&['Open','Matched'].includes(o.status)):I.filter(o=>o.type==='found'&&['Received at Office','Claim Submitted'].includes(o.status));
 others.forEach(o=>{
  const l=it.type==='lost'?it:o,f=it.type==='lost'?o:it,s=score(l,f);
  if(s>=50&&!M.some(m=>m.l===l.id&&m.f===f.id)){
   M.push({l:l.id,f:f.id,s});if(l.status==='Open')l.status='Matched';
   notify(l.rep,'Possible match ('+s+'/100) for your lost item “'+l.title+'”. See found listing #'+f.id+'.');
  }
 });
}
function go(p,a){view={p,a};render();window.scrollTo(0,0)}
function who(v){me=+v;view={p:usr(me).r==='staff'?'staff':'home'};render()}
function unread(){return N.filter(n=>n.uid===me&&!n.read).length}
const fd=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const ref=i=>'LF-'+String(i.id).padStart(4,'0');
const SC={'Open':'','Reported':'','Matched':'b','Received at Office':'b','Claim Submitted':'a','Approved':'o','Returned':'d','Closed':'d'};
const st=s=>`<span class="st ${SC[s]}"><i></i>${s}</span>`;
const ty=t=>`<span class="ty ${t}">${t==='lost'?'Lost':'Found'}</span>`;
const row=i=>`<a class="rw" onclick="go('item',${i.id})"><div class="ti"><b>${esc(i.title)}</b><small>${ref(i)}</small></div><div>${ty(i.type)}</div><div>${esc(i.cat)}</div><div>${esc(i.loc||'—')}</div><div>${fd(i.date)}</div><div>${st(i.status)}</div></a>`;
const HEAD='<div class="rw hd"><div>Item</div><div>Type</div><div>Category</div><div>Location</div><div>Date</div><div>Status</div></div>';
const tbl=(hs,rs,empty)=>rs.length?`<div class="scroll"><table><tr>${hs.map(x=>`<th>${x}</th>`).join('')}</tr>${rs.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`:`<p class="m">${empty}</p>`;
const lk=i=>`<a href="javascript:void 0" onclick="go('item',${i.id})">${esc(i.title)}</a> <span class="m">${ref(i)}</span>`;
function nav(){
 const u=usr(me),p=view.p,on=x=>p===x?' on':'',n=unread(),rp=t=>p==='report'&&view.a===t?' on':'';
 let h=`<a class="${on('home')}" onclick="go('home')">Browse items</a>`;
 if(u.r==='user')h+=`<a class="${rp('lost')}" onclick="go('report','lost')">Report lost</a><a class="${rp('found')}" onclick="go('report','found')">Report found</a><a class="${on('my')}" onclick="go('my')">My activity</a>`;
 else h+=`<a class="${on('staff')}" onclick="go('staff')">Staff dashboard</a>`;
 h+=`<a class="${on('notes')}" onclick="go('notes')">Notifications${n?` <span class="cnt">${n}</span>`:''}</a>`;
 $('nav').innerHTML=h;
 $('util').innerHTML=`<label>Demo: view as <select onchange="who(this.value)">${U.map(x=>`<option value="${x.id}"${x.id===me?' selected':''}>${esc(x.n)}${x.r==='staff'?' (staff)':''}</option>`).join('')}</select></label><a onclick="reset()">Reset demo</a>`;
}
function render(){
 nav();const u=usr(me),v=view;let h='';
 if(fl){h+=`<div class="flash">${esc(fl)}</div>`;fl=''}
 if(v.p==='home'){
  const f=filt,n=fn=>I.filter(fn).length,opt=(x,l)=>`<option value="${x}"${f.type===x?' selected':''}>${l}</option>`;
  const list=I.filter(i=>['Open','Matched','Received at Office','Claim Submitted'].includes(i.status)).filter(i=>(!f.q||(i.title+' '+i.desc).toLowerCase().includes(f.q.toLowerCase()))&&(!f.cat||i.cat===f.cat)&&(!f.type||i.type===f.type)&&(!f.loc||i.loc.toLowerCase().includes(f.loc.toLowerCase()))&&(!f.d1||i.date>=f.d1)&&(!f.d2||i.date<=f.d2)).reverse();
  h+=`<section class="intro"><h1>Lost &amp; Found</h1><p>Report something you have lost or found on campus. Found items are held at the Staff Office and returned once ownership has been verified.</p>${u.r==='user'?`<button class="btn" onclick="go('report','lost')">Report a lost item</button><button class="btn o" onclick="go('report','found')">Report a found item</button>`:`<button class="btn" onclick="go('staff')">Go to staff dashboard</button>`}</section>
  <section class="steps"><div><span>Step 1</span><h3>Report</h3><p>Describe what you lost or found. If you found something, note one detail only the owner would know, and leave the item at the Staff Office.</p></div><div><span>Step 2</span><h3>Match</h3><p>The portal compares reports and notifies owners when a found item looks like theirs.</p></div><div><span>Step 3</span><h3>Claim and collect</h3><p>Describe the item in your own words. Staff check your answer, then hand it over against your college ID.</p></div></section>
  <div class="figs"><div><b>${n(i=>i.type==='lost'&&['Open','Matched'].includes(i.status))}</b>Open lost reports</div><div><b>${n(i=>i.type==='found'&&['Received at Office','Claim Submitted'].includes(i.status))}</b>Items at the office</div><div><b>${n(i=>i.status==='Returned')}</b>Returned to owners</div></div>
  <h2>Browse listings</h2>
  <div class="filters"><div class="field"><label for="fq">Keyword</label><input id="fq" value="${esc(f.q)}"></div><div class="field"><label for="fc">Category</label><select id="fc"><option value="">All</option>${CATS.map(c=>`<option${f.cat===c?' selected':''}>${c}</option>`).join('')}</select></div><div class="field"><label for="ft">Type</label><select id="ft">${opt('','Lost and found')}${opt('lost','Lost')}${opt('found','Found')}</select></div><div class="field"><label for="fl">Location</label><input id="fl" value="${esc(f.loc)}"></div><div class="field"><label for="fd1">From</label><input type="date" id="fd1" value="${esc(f.d1)}"></div><div class="field"><label for="fd2">To</label><input type="date" id="fd2" value="${esc(f.d2)}"></div><button class="btn" onclick="search()">Search</button></div>
  <div>${list.length?HEAD+list.map(row).join(''):'<p class="empty">No items match your search.</p>'}</div>`;
 }
 else if(v.p==='report'){
  const t=v.a;
  h+=`<h1>Report a ${t} item</h1><p class="lead">${t==='lost'?'Tell us what you lost and where you last saw it. We will notify you if a matching item is handed in.':'Describe the item for the public listing, then leave it at the Staff Office. It is listed once staff confirm receipt.'}</p><div class="form">
  <div class="field"><label for="rt">Title</label><input id="rt" placeholder="e.g. Blue water bottle"></div>
  <div class="field"><label for="rc">Category</label><select id="rc">${CATS.map(c=>`<option>${c}</option>`).join('')}</select></div>
  <div class="field"><label for="rd">Description</label><textarea id="rd" rows="3"></textarea><div class="help">Shown publicly. Do not include personal contact details.</div></div>
  <div class="two2"><div class="field"><label for="rl">${t==='lost'?'Last seen at':'Found at'}</label><input id="rl"></div><div class="field"><label for="rdt">Date</label><input type="date" id="rdt" value="${TODAY}"></div></div>
  ${t==='found'?`<div class="field"><label for="rh">Hidden verification detail</label><textarea id="rh" rows="2"></textarea><div class="help">Never shown publicly. Staff use it to check the real owner, for example a sticker, scratch or something written inside.</div></div>`:''}
  <button class="btn" onclick="submitReport('${t}')">Submit report</button><button class="btn o" onclick="go('home')">Cancel</button></div>`;
 }
 else if(v.p==='item'){
  const i=itm(v.a),staff=u.r==='staff',own=i.rep===me;
  if(!(i.type==='lost'||['Received at Office','Claim Submitted','Approved','Returned'].includes(i.status)||staff||own)){h+='<p>This item is not available.</p>'}
  else{
   const steps=i.type==='found'?['Reported','Received at Office','Claim Submitted','Approved','Returned']:['Open','Matched','Closed'],cur=steps.indexOf(i.status);
   let ms=[];
   if(i.type==='lost'&&(own||staff))ms=M.filter(m=>m.l===i.id).map(m=>({o:itm(m.f),s:m.s})).filter(x=>['Received at Office','Claim Submitted'].includes(x.o.status));
   if(i.type==='found'&&staff)ms=M.filter(m=>m.f===i.id).map(m=>({o:itm(m.l),s:m.s}));
   h+=`<a class="back" onclick="go('home')">&larr; Back to listings</a><div class="two"><div><h1>${esc(i.title)}</h1><p>${ty(i.type)} &nbsp; ${st(i.status)}</p><p>${esc(i.desc)||'<span class="m">No description given.</span>'}</p>
   <dl><dt>Reference</dt><dd>${ref(i)}</dd><dt>Category</dt><dd>${esc(i.cat)}</dd><dt>${i.type==='lost'?'Last seen at':'Found at'}</dt><dd>${esc(i.loc||'—')}</dd><dt>Date</dt><dd>${fd(i.date)}</dd></dl>`;
   if(i.type==='found'&&i.status==='Reported')h+='<div class="flash">Please leave this item at the Staff Office. It will be listed publicly once staff confirm they have received it.</div>';
   if((staff||own)&&i.hidden)h+=`<div class="note"><h3>Hidden verification detail${staff?' · staff only':' · visible to you and staff'}</h3><p>${esc(i.hidden)}</p></div>`;
   if(ms.length)h+=`<h3>Possible matches</h3>`+ms.map(x=>`<p>${lk(x.o)} <span class="m">· match score ${x.s}/100</span></p>`).join('');
   if(i.type==='found'&&i.status==='Received at Office'&&!own&&!staff)h+=`<h2>Is this yours?</h2><div class="form"><div class="field"><label for="cd">Describe the item</label><textarea id="cd" rows="3"></textarea><div class="help">Mention details that are not in the public listing. Staff will check them.</div></div><button class="btn" onclick="claim(${i.id})">Submit claim</button></div>`;
   else if(i.type==='found'&&i.status==='Claim Submitted')h+='<p class="m">A claim on this item is under review by staff.</p>';
   h+=`</div><aside><h3>Progress</h3><ol class="tl">${steps.map((s,k)=>`<li class="${k<cur?'done':k===cur?'cur':''}">${s}</li>`).join('')}</ol></aside></div>`;
  }
 }
 else if(v.p==='my'){
  const mine=I.filter(i=>i.rep===me).reverse();
  h+=`<h1>My activity</h1><h2>My reports</h2>${mine.length?HEAD+mine.map(row).join(''):'<p class="m">You have not reported anything yet.</p>'}<h2>My claims</h2>`+tbl(['Item','Status','Staff remarks'],C.filter(c=>c.by===me).reverse().map(c=>[lk(itm(c.item)),st(c.status==='Pending'?'Claim Submitted':c.status),esc(c.rem)||'—']),'You have not made any claims.');
 }
 else if(v.p==='notes'){
  const mine=N.filter(n=>n.uid===me);
  h+=`<h1>Notifications</h1>${mine.map(n=>`<div class="nt${n.read?'':' un'}">${esc(n.msg)}</div>`).join('')||'<p class="m">No notifications.</p>'}`;
  mine.forEach(n=>n.read=true);nav();
 }
 else if(v.p==='staff'){
  const dep=I.filter(i=>i.type==='found'&&i.status==='Reported'),cl=C.filter(c=>c.status==='Pending'),ap=C.filter(c=>c.status==='Approved'&&itm(c.item).status==='Approved');
  h+=`<h1>Staff dashboard</h1><div class="figs"><div><b>${dep.length}</b>Awaiting deposit</div><div><b>${cl.length}</b>Claims to review</div><div><b>${ap.length}</b>Awaiting handover</div><div><b>${I.length}</b>Total listings</div></div>
  <h2>Found items awaiting deposit</h2>`+tbl(['Item','Category','Reported by','Date found',''],dep.map(i=>[lk(i),esc(i.cat),esc(usr(i.rep).n),fd(i.date),`<button class="btn sm" onclick="receive(${i.id})">Mark received</button>`]),'No items are waiting.')
  +`<h2>Claims to review</h2>`+tbl(['Item','Claimant',''],cl.map(c=>[lk(itm(c.item)),esc(usr(c.by).n),`<button class="btn sm" onclick="go('review',${c.id})">Review</button>`]),'No claims are waiting.')
  +`<h2>Approved, awaiting handover</h2><p class="m">Check the claimant’s college ID before handing over the item.</p>`+tbl(['Item','Claimant',''],ap.map(c=>[lk(itm(c.item)),esc(usr(c.by).n)+' ('+esc(usr(c.by).cid)+')',`<button class="btn sm" onclick="handover(${c.item})">Mark returned</button>`]),'Nothing to hand over.')
  +`<h2>All listings</h2>`+tbl(['Item','Type','Status',''],I.slice().reverse().map(i=>[lk(i),ty(i.type),st(i.status),`<button class="btn sm d" onclick="del(${i.id})">Remove</button>`]),'No listings.')
  +`<h2>Users</h2>`+tbl(['College ID','Name','Role'],U.map(x=>[x.cid,esc(x.n),x.r]),'');
 }
 else if(v.p==='review'){
  const c=C.find(x=>x.id===v.a),i=itm(c.item),cu=usr(c.by);
  h+=`<a class="back" onclick="go('staff')">&larr; Back to dashboard</a><h1>Review claim</h1><p class="lead">Compare the claimant’s description with the detail recorded by the finder, and with the physical item at the office.</p>
  <p><b>${lk(i)}</b> · ${esc(i.cat)} · ${esc(i.loc)} · ${fd(i.date)}</p>
  <div class="cmp"><div class="note"><h3>Recorded by finder (hidden)</h3><p>${esc(i.hidden)}</p></div><div class="note"><h3>Claimant’s description · ${esc(cu.n)} (${esc(cu.cid)})</h3><p>${esc(c.desc)}</p></div></div>`;
  h+=c.status==='Pending'?`<div class="form"><div class="field"><label for="rm">Remarks</label><textarea id="rm" rows="2"></textarea><div class="help">Required if you reject the claim. The claimant will see them.</div></div><button class="btn" onclick="decide(${c.id},'approve')">Approve claim</button><button class="btn d" onclick="decide(${c.id},'reject')">Reject claim</button></div>`:`<p>Decision: <b>${c.status}</b>. ${esc(c.rem)}</p>`;
 }
 $('app').innerHTML=h;
}
function search(){filt={q:$('fq').value.trim(),cat:$('fc').value,type:$('ft').value,loc:$('fl').value.trim(),d1:$('fd1').value,d2:$('fd2').value};render()}
function submitReport(t){
 const title=$('rt').value.trim(),hid=t==='found'?$('rh').value.trim():'',d=$('rdt').value;
 if(!title||!d){fl='Title and a valid date are required.';return render()}
 if(t==='found'&&!hid){fl='Enter a hidden verification detail. It is shown only to staff.';return render()}
 const i=add(me,t,$('rc').value,title,$('rd').value.trim(),$('rl').value.trim(),d,hid,t==='lost'?'Open':'Reported');
 fl=t==='lost'?'Lost report saved.':'Found report saved. Please deposit the item at the staff office.';
 go('item',i.id);
}
function claim(id){
 const d=$('cd').value.trim();
 if(d.length<10){fl='Describe the item in more detail (at least 10 characters).';return render()}
 C.push({id:seq++,item:id,by:me,desc:d,status:'Pending',rem:''});itm(id).status='Claim Submitted';
 notify(3,'New claim on “'+itm(id).title+'” awaiting review.');fl='Claim submitted. Staff will review it.';go('my');
}
function receive(id){const i=itm(id);i.status='Received at Office';notify(i.rep,'Thank you! Your found item “'+i.title+'” was received at the office.');runMatch(id);fl='Marked as received. It is now public and claimable.';render()}
function decide(cid,dec){
 const c=C.find(x=>x.id===cid),rem=$('rm').value.trim(),i=itm(c.item);
 if(dec==='reject'&&!rem){fl='Add remarks when rejecting a claim.';return render()}
 c.status=dec==='approve'?'Approved':'Rejected';c.rem=rem;i.status=dec==='approve'?'Approved':'Received at Office';
 notify(c.by,dec==='approve'?'Your claim on “'+i.title+'” was approved. Visit the office with your college ID.':'Your claim on “'+i.title+'” was rejected. Remarks: '+rem);
 fl='Decision saved.';go('staff');
}
function handover(id){
 const i=itm(id),c=C.filter(x=>x.item===id&&x.status==='Approved').pop();
 i.status='Returned';M.filter(m=>m.f===id).forEach(m=>{const l=itm(m.l);if(l.rep===c.by)l.status='Closed'});
 notify(c.by,'“'+i.title+'” has been marked as returned to you.');notify(i.rep,'The item you found, “'+i.title+'”, was returned to its owner. Thank you!');
 fl='Item marked as returned.';render();
}
function del(id){I=I.filter(i=>i.id!==id);M=M.filter(m=>m.l!==id&&m.f!==id);C=C.filter(c=>c.item!==id);fl='Listing removed.';render()}
reset();
