'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const branches=[
 {name:'Набережные Челны',address:'ул. Машиностроительная, 15',phone:'8 (8552) 537-111',email:'avtoilcenter@gmail.com'},
 {name:'Казань',address:'ул. Родины, 8А',phone:'+7 (929) 720-06-94',email:'avtoilcenter-kzn@inbox.ru'}
];
const cats=['Автомасла','Аккумуляторы','Фильтры','Автохимия','Антифризы','Автолампы'];
const shots=[8,135,177,95,201,240];
const byId=id=>products.find(p=>p.id===id);
const image=p=>'<img alt="'+esc(p.name)+'" src="./assets/'+p.id+'.webp" loading="lazy">';
const act=(cmd,label,cls='')=>'<button type="button" class="'+cls+'" data-go="'+cmd+'">'+label+'</button>';
const tel=b=>'tel:'+b.phone.replace(/[^\d+]/g,'').replace(/^8/,'+7');
const url=p=>'https://avtoil.ru'+p.link;
const panel=$('#panel'), query=$('#query'), body=$('#body');
let city=0,saved=[],cart={},limit=12,filter={},mode='home',timeout;
try{
 const s=JSON.parse(localStorage.getItem('avtoil-v1'));
 if(s){city=s.city===1?1:0;saved=s.saved.filter(byId);for(let [id,n] of Object.entries(s.cart))if(byId(id)&&n>0&&n<=999)cart[id]=n;}
}catch{}
function sync(){
 const b=branches[city];
 $$('[data-city]').forEach(x=>x.textContent=b.name);
 $$('[data-phone]').forEach(x=>{x.href=tel(b);x.textContent=b.phone});
 $('#address').textContent=b.address;
 $('#email').textContent=b.email;$('#email').href='mailto:'+b.email;
 $('[data-count]').textContent=Object.values(cart).reduce((a,b)=>a+b,0)||'';
 $('[data-favcount]').textContent=saved.length||'';
 try{localStorage.setItem('avtoil-v1',JSON.stringify({city,saved,cart}))}catch{}
}
function toast(text){const n=$('#notice');n.textContent=text;n.classList.add('visible');clearTimeout(timeout);timeout=setTimeout(()=>n.classList.remove('visible'),2300)}
function show(title,html,wide=false){
 $('#modalTitle').textContent=title;
 panel.classList.toggle('large',wide);body.innerHTML=html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/лукойл/g,'lukoil').replace(/равенол/g,'ravenol').replace(/лавр/g,'lavr').replace(/таиф/g,'taif').replace(/кайнар/g,'kainar').replace(/манн/g,'mann').replace(/авм/g,'awm').replace(/[^a-zа-я0-9]/g,'');
function matches(p,q=filter.q||''){
 const text=normalize([p.orig,p.art,p.code,cats[p.cat],p.sae,oilType(p)].join(' '));
 return q.trim().split(/\s+/).every(t=>text.includes(normalize(t)));
}
const oilType=p=>p.cat!==0?'':p.name.includes('SHIFT')?'Трансмиссионные':'Моторные';
function favBtn(p){
 const yes=saved.includes(p.id);return '<button class="heart" data-go="fav:'+p.id+'" aria-label="'+(yes?'Убрать из избранного':'В избранное')+'" aria-pressed="'+yes+'">'+icon('heart')+'</button>';
}
const buyBtn=p=>act((cart[p.id]?'cart':'add:'+p.id),cart[p.id]?icon('check')+'В корзине':icon('cart')+'В корзину','btn buy'+(cart[p.id]?' added':''));
function product(p){
 return '<article>'+favBtn(p)+act('view:'+p.id,image(p),'product-img')+'<small>Арт. '+esc(p.art)+'</small>'+act('view:'+p.id,esc(p.name),'product-name')+'<div class="bottom">'+buyBtn(p)+'</div></article>'
}
function options(key,placeholder,items,chosen=filter[key]){
 return '<select aria-label="'+placeholder+'" data-filter="'+key+'"><option value="">'+placeholder+'</option>'+[...new Set(items.filter(Boolean))].sort().map(v=>'<option '+(chosen===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
}
function render(){
 sync();
 const home=mode==='home',favs=mode==='favs';
 $('#home').hidden=!home;$('.crumb').hidden=home;
 $('#heading').textContent=favs?'Избранное':filter.q?'Результаты поиска':home?'Товары в каталоге':cats[filter.cat]||'Все товары';
 const base=products.filter(p=>(!favs||saved.includes(p.id))&&(filter.cat==null||p.cat===filter.cat)&&matches(p));
 const results=base.filter(p=>(!filter.brand||p.brand===filter.brand)&&(!filter.size||p.size===filter.size)&&(!filter.sae||p.sae===filter.sae)&&(!filter.type||oilType(p)===filter.type));
 const list=key=>base.map(p=>p[key]);
 $('#filters').innerHTML=favs?'':(filter.cat==null?options('category','Категория',cats.filter((_,i)=>base.some(p=>p.cat===i))):'')+
 (filter.cat===0?options('type','Тип масла',base.map(oilType)):'')+
 options('brand','Бренд',list('brand'))+
 (list('sae').some(Boolean)?options('sae','Вязкость SAE',list('sae')):'')+
 (list('size').some(v=>v&&!v.includes('Ah'))?options('size','Фасовка',list('size').filter(v=>!v.includes('Ah'))):'')+
 (Object.keys(filter).length?act('all','Сбросить '+icon('close'),'reset'):'');
 $('#results').innerHTML=results.length?results.slice(0,limit).map(product).join(''):'<div class="empty"><h3>'+(favs?'Здесь пока нет товаров':'Ничего не нашли')+'</h3><p>'+(favs?'Нажмите на сердце рядом с товаром, чтобы сохранить его.':'Попробуйте другой запрос или проверьте полный каталог поставщика.')+'</p>'+act('all','Все товары','btn')+(!favs?'<a class="link" href="https://avtoil.ru/search/?find='+encodeURIComponent(filter.q||'')+'" target="_blank" rel="noopener">Искать на avtoil.ru ↗</a>':'')+'</div>';
 $('#more').innerHTML=results.length>limit?act('more','Показать ещё '+icon('down'),'outline')+'<span>'+limit+' из '+results.length+'</span>':'';
}
function remember(push=false){
 const snapshot={mode,filter,limit,y:scrollY};
 try{history[push?'pushState':'replaceState'](snapshot,'',location.pathname+location.search+(mode==='home'?'':'#'+mode))}catch{}
}
function navigate(next='all',state={}){
 hideSuggestions();remember();
 panel.close();mode=next;filter=state;query.value=filter.q||'';limit=12;render();window.scrollTo({top:0,behavior:'instant'});remember(true)
}
function detail(p){

 const family=products.filter(x=>x.name.replace(/\d+ л$/,'')===p.name.replace(/\d+ л$/,'')).sort((a,b)=>parseInt(a.size)-parseInt(b.size));
 const sizes=family.length>1?'<div class="vol">'+family.map(x=>act('view:'+x.id,x.size,x.id===p.id?'chosen':'')).join('')+'</div>':'';
 show(cats[p.cat],'<div class="detail"><div class="bigpic">'+image(p)+favBtn(p)+'</div><div><h3>'+esc(p.name)+'</h3>'+sizes+
 '<dl>'+[['Артикул',p.art],['Код производителя',p.code],['Бренд',p.brand],['Вязкость SAE',p.sae],['Упаковка',p.orig.match(/\((\d+) в уп\)/)?.[1]&&p.orig.match(/\((\d+) в уп\)/)[1]+' шт.']].filter(v=>v[1]).map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl><p>Стоимость и наличие уточнит менеджер по вашему запросу.</p>'+buyBtn(p)+'<a href="'+esc(url(p))+'" target="_blank" rel="noopener" class="link">Карточка на avtoil.ru '+icon('up')+'</a></div></div>',true)
}
function draft(){
 return ['Здравствуйте! Прошу уточнить цены и наличие.','Филиал — '+branches[city].name,'',...Object.entries(cart).map(([id,n])=>byId(id).orig+' (арт. '+byId(id).art+') — '+n+' шт.'),'','Подскажите, когда можно забрать заказ?'].join('\n')
}
function basket(){
 const b=branches[city],rows=Object.entries(cart);
 if(!rows.length)return show('Корзина','<div class="empty"><p>В корзине пока нет товаров</p>'+act('all','Перейти в каталог','btn')+'</div>');
 show('Корзина','<div class="basket">'+rows.map(([id,n])=>'<div class="row">'+image(byId(id))+'<div><strong>'+esc(byId(id).name)+'</strong><small>Арт. '+byId(id).art+'</small><div class="quantity"><button aria-label="Уменьшить" data-go="less:'+id+'">'+icon('minus')+'</button>'+n+'<button aria-label="Увеличить" data-go="plus:'+id+'">'+icon('plus')+'</button></div></div><button aria-label="Удалить" data-go="del:'+id+'">'+icon('close')+'</button></div>').join('')+'</div>'+
 '<label class="branch">Филиал<select id="branch">'+branches.map((x,i)=>'<option value="'+i+'" '+(i===city?'selected':'')+'>'+x.name+'</option>').join('')+'</select></label><p>'+b.address+' · '+b.phone+'</p><p>Откроется черновик письма на '+b.email+'. Отправьте его, чтобы уточнить цены и наличие.</p>'+
 '<a class="btn full" href="mailto:'+b.email+'?subject='+encodeURIComponent('Запрос цен и наличия')+'&body='+encodeURIComponent(draft())+'">Запросить цены '+icon('arrow')+'</a>'+act('copy','Скопировать заявку','full outline')+'<textarea hidden readonly aria-label="Текст заявки"></textarea>')
}
function picker(){
 const oils=products.filter(x=>oilType(x)==='Моторные');
 show('Подбор моторного масла','<p>Выберите параметры из руководства к автомобилю. Сверьте допуски производителя в карточке товара перед заказом.</p><div class="picks">'+['sae','brand','size'].map((k,i)=>options(k,['Вязкость SAE','Бренд','Фасовка'][i],oils.map(x=>x[k]),'')).join('')+'</div>'+act('apply','Показать масла','btn full'));
 function count(){const n=oils.filter(o=>$$('.picks select').every(s=>!s.value||s.value===o[s.dataset.filter])).length;const btn=$('[data-go="apply"]');btn.disabled=!n;btn.textContent=n?'Показать масла ('+n+')':'Нет совпадений'}
 $('.picks').onchange=count;count()
}
function run(action){
 hideSuggestions();
 const [op,id]=action.split(':'),p=byId(id);
 switch(op){
 case 'close':panel.close();break;
 case 'findAll':$('#searchbar').requestSubmit();break;
 case 'home':case 'all':case 'favs':navigate(op);break;
 case 'cat':navigate('all',{cat:+id});break;
 case 'more':limit+=12;render();remember();break;
 case 'menu':show('Каталог товаров','<div class="menu-list">'+cats.map((v,i)=>act('cat:'+i,v+icon('arrow'))).join('')+act('all','Все товары '+icon('arrow'))+act('pick','Подбор масла '+icon('oil'))+'</div><div class="aux">'+act('about','О компании')+act('contacts','Контакты')+'<a href="https://avtoil-roznica.ru/" target="_blank" rel="noopener">Розница ↗</a></div>');break;
 case 'pick':picker();break;
 case 'apply':navigate('all',{cat:0,type:'Моторные',...Object.fromEntries($$('.picks select').filter(s=>s.value).map(s=>[s.dataset.filter,s.value]))});break;
 case 'city':show('Выберите город','<div class="menu-list">'+branches.map((b,i)=>act('switch:'+i,b.name+(i===city?icon('check'):''))).join('')+'</div>');break;
 case 'switch':city=Number(id);sync();panel.close();break;
 case 'contacts':show('Контакты',branches.map(b=>'<section class="branch-info"><h3>'+b.name+'</h3><p>'+b.address+'<br>Пн–Пт, 08:00–17:00</p><a href="'+tel(b)+'">'+b.phone+'</a><a href="mailto:'+b.email+'">'+b.email+'</a><a href="https://yandex.ru/maps/?rtt=auto&rtext=~'+encodeURIComponent(b.name+', '+b.address)+'" target="_blank" rel="noopener">Маршрут '+icon('up')+'</a></section>').join(''));break;
 case 'about':show('Автойл-Центр','<p>С 2002 года компания поставляет автомобильные товары оптом и в розницу в Татарстане. Филиалы работают в Набережных Челнах и Казани.</p><p>В этом прототипе представлена часть ассортимента. Актуальные условия заказа доступны на основном сайте.</p>'+act('contacts','Контакты филиалов','btn')+'<a href="https://avtoil.ru/" class="link" target="_blank" rel="noopener">Перейти на avtoil.ru ↗</a>');break;
 case 'fel':detail(products.find(p=>p.i===1));break;
 case 'view':detail(p);break;
 case 'fav':saved=saved.includes(id)?saved.filter(v=>v!==id):[...saved,id];render();if(panel.open)detail(p);break;
 case 'cart':basket();break;
 case 'add':cart[id]=1;render();if(panel.open)detail(p);else toast('Добавлено в корзину');break;
 case 'del':case 'plus':case 'less':cart[id]=op==='del'?0:Math.min(999,cart[id]+(op==='plus'?1:-1));if(!cart[id])delete cart[id];render();basket();break;
 case 'copy':{const field=$('textarea');field.value=draft();navigator.clipboard?.writeText(field.value).then(()=>$('[data-go="copy"]').textContent='Заявка скопирована').catch(()=>{field.hidden=false;field.select()});if(!navigator.clipboard){field.hidden=false;field.select()}break;}
 }
}
const suggestions=$('#suggestions');
function hideSuggestions(){suggestions.hidden=true;query.setAttribute('aria-expanded','false')}
function suggest(){
 const q=query.value.trim();if(!q)return hideSuggestions();
 const hits=products.filter(p=>matches(p,q));
 suggestions.innerHTML=hits.slice(0,4).map(p=>act('view:'+p.id,image(p)+'<span>'+esc(p.name)+'<small>Арт. '+esc(p.art)+'</small></span>','suggestion')).join('')+
 act('findAll',hits.length?'Показать все ('+hits.length+') '+icon('arrow'):'Нет совпадений. Проверить полный каталог '+icon('arrow'),'link');
 suggestions.hidden=false;query.setAttribute('aria-expanded','true');
}
const compact=matchMedia('(max-width:980px)');
function placeholder(){query.placeholder=compact.matches?'Название, артикул, OEM':'Поиск по названию, артикулу или OEM'}
compact.addEventListener('change',placeholder);placeholder();
query.oninput=suggest;
query.onclick=suggest;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#searchbar'))hideSuggestions()});
document.addEventListener('focusin',e=>{if(!e.target.closest('#searchbar'))hideSuggestions()});
$('#searchbar').addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!suggestions.hidden){e.preventDefault();hideSuggestions();query.focus()}
 if(!suggestions.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();const rows=[query,...$('#suggestions button')];
  rows[(rows.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:rows.length-1))%rows.length].focus()
 }
});
$('.tiles').innerHTML=cats.map((c,i)=>act('cat:'+i,'<span>'+c+'</span>'+image(products.find(p=>p.i===shots[i]))+icon('up'),'tile t'+i)).join('');
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a)run(a.dataset.go)});
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX>r.right||e.clientX<r.left)panel.close()}};
$('#searchbar').onsubmit=e=>{e.preventDefault();hideSuggestions();const q=query.value.trim();query.blur();navigate('all',q?{q}:{})};
query.onsearch=()=>{if(!query.value&&filter.q)navigate()};
$('#filters').onchange=e=>{const k=e.target.dataset.filter,v=e.target.value;
 if(k==='category'){const next={...filter};if(v)next.cat=cats.indexOf(v);else delete next.cat;navigate('all',next);return}
 if(v)filter[k]=v;else delete filter[k];limit=12;render();remember();$('#catalog').scrollIntoView()
};
body.addEventListener('change',e=>{if(e.target.id==='branch'){city=+e.target.value;sync();basket()}});
function restore(state){
 hideSuggestions();panel.close();
 mode=state?.mode||'home';filter=state?.filter||{};limit=state?.limit||12;
 query.value=filter.q||'';render();scrollTo(0,state?.y||0)
}
history.scrollRestoration='manual';
addEventListener('popstate',e=>restore(e.state));
restore(history.state);remember();
