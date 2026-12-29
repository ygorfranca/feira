import '@fontsource-variable/dm-sans/index.css'
import './style.css'
import {createIcons, ShoppingBasket, Share2, Ellipsis, Plus, ClipboardList, ArrowDownUp, ChevronDown, Leaf, Croissant, Milk, Package, Beef, CupSoda, SprayCan, ShoppingBag, User, Check, X, Search, Trash2, Copy, ListRestart} from 'lucide'
import {categories,parse,food,key} from './parse'
import sample from './sample.txt?raw'
const icons=()=>createIcons({icons:{ShoppingBasket,Share2,Ellipsis,Plus,ClipboardList,ArrowDownUp,ChevronDown,Leaf,Croissant,Milk,Package,Beef,CupSoda,SprayCan,ShoppingBag,User,Check,X,Search,Trash2,Copy,ListRestart}})
const $=s=>document.querySelector(s), dialog=$('dialog'), modal=$('#modal')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=s=>`<i data-lucide="${s}"></i>`
let items=JSON.parse(localStorage.getItem('feira')||'null')??parse(sample)
let tab=0,order=0,closed=new Set(),timer
const modes=['Categorias','Ordem da lista','Ordem alfabética']
function toast(msg){
 clearTimeout(timer);$('aside').textContent=msg;$('aside').hidden=false
 timer=setTimeout(()=>$('aside').hidden=true,2600)
}
const query=$('#query')
const searchClosed=new Set()
function search(){
 searchClosed.clear()
 const top=$('#add').getBoundingClientRect().bottom
 if(top<0) window.scrollBy(0,top)
 renderList()
}
query.oninput=search
$('#clear-query').onclick=()=>{
 query.value=''
 search()
 query.focus()
}
function render(){
 localStorage.setItem('feira',JSON.stringify(items))
 const count=items.filter(x=>x.done).length
 $('#counter').innerHTML=`<b>${count} de ${items.length}</b> itens comprados`
 $('progress').max=items.length||1;$('progress').value=count
 Array.from($('#tabs').children).forEach((b,i)=>{b.setAttribute('aria-pressed',tab===i);b.onclick=()=>{tab=i;render()}})
 $('#sort span').textContent=modes[order];$('#sort').ariaLabel='Organizar por '+modes[order]
 renderList()
}
function renderList(){
 const term=key(query.value)
 const collapsed=term?searchClosed:closed
 const visible=items.filter(x=>(!tab||x.done===(tab===2)) && (!term||key(x.name).includes(term)))
 $('#clear-query').hidden=!query.value
 $('#matches').textContent=term?visible.length+(visible.length===1?' item':' itens'):''
 const groups=order?[['Itens','shopping-basket']]:[...categories,...Array.from(new Set(items.map(x=>x.section).filter(Boolean)),s=>[s,'user'])]
 if(order===2)visible.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))
 $('#list').innerHTML=groups.map(([title,symbol],g)=>{
 const rows=visible.filter(x=>order||(symbol==='user'?x.section===title:!x.section&&x.cat===title))
 if(!rows.length)return ''
 const caption=rows[0].caption
 return `<article><button class="heading" data-group="${g}" aria-expanded="${!collapsed.has(title)}">${icon(symbol)}${esc(title)} <small>${rows.length}</small>${icon('chevron-down')}</button>
 ${collapsed.has(title)?'':(!order&&caption?'<p>'+esc(caption)+'</p>':'')+rows.map(x=>{
 const note=[order&&x.section,order&&x.caption,x.note].filter(Boolean).join(' · ')
 return `<div class="row" data-id="${items.indexOf(x)}"><button class="item" aria-pressed="${x.done}"><span class="circle">${x.done?icon('check'):''}</span><span class="emoji" aria-hidden="true">${food(x.name)[1]}</span><span>${esc(x.name)}${note?'<em>'+esc(note)+'</em>':''}</span></button><button aria-label="Editar ${esc(x.name)}">${icon('ellipsis')}</button></div>`
 }).join('')}</article>`
 }).join('')||`<p class="empty">${term?'Nenhum item encontrado neste filtro.':!items.length?'Adicione um item ou cole sua lista.':tab===1?'Tudo comprado!':'Nenhum item comprado ainda.'}</p>`
 icons()
 $('#list').onclick=e=>{
 const group=e.target.closest('[data-group]')
 if(group){const k=groups[group.dataset.group][0];collapsed.has(k)?collapsed.delete(k):collapsed.add(k);render();return}
 const row=e.target.closest('.row')
 if(!row)return
 const x=items[row.dataset.id]
 if(e.target.closest('.item')){x.done=!x.done;render()}else edit(x)
 }
}
function popup(title,html,submit){
 modal.innerHTML=`<div class="top"><h2>${title}</h2><button type="button" aria-label="Fechar">${icon('x')}</button></div>${html}`
 $('.top button').onclick=()=>dialog.close()
 modal.onsubmit=e=>{e.preventDefault();submit?.()}
 icons();if(!dialog.open)dialog.showModal()
}
function save(next=items){items=next;dialog.close();render()}
function edit(x){
 popup('Editar item',`<label>Produto<input required id="name" value="${esc(x.name)}"></label><label>Observação<input id="note" value="${esc(x.note)}"></label><label>Categoria<select id="cat">${categories.map(([c])=>`<option ${c===x.cat?'selected':''}>${c}</option>`).join('')}</select></label><label>Seção opcional<input id="section" value="${esc(x.section)}"></label><footer><button type="button" class="red" id="remove">Excluir</button><button class="green">Salvar</button></footer>`,()=>{
 const name=$('#name').value.trim(),section=$('#section').value.trim()
 if(!name)return
 Object.assign(x,{name,section,caption:section?items.find(y=>y.section===section)?.caption||'':'',note:$('#note').value.trim(),cat:$('#cat').value})
 save()
 })
 $('#remove').onclick=()=>save(items.filter(i=>i!==x))
}
function add(arr,replace=false){
 const next=replace?[]:[...items]
 const start=next.length
 for(const x of arr)if(!next.some(y=>key(y.name)===key(x.name)&&key(y.section)===key(x.section)&&key(y.note)===key(x.note)))next.push(x)
 query.value='';tab=0;closed.clear();save(next)
 const n=next.length-start
 toast(replace?'Lista atualizada':n===0?'Já está na lista':n===1?'Item adicionado':n+' itens adicionados')
}
$('#add').onsubmit=e=>{
 e.preventDefault();const name=$('#product').value.trim()
 if(!name)return
 add(parse(name).length?parse(name):[{name,note:'',cat:food(name)[0],section:'',caption:'',done:false}])
 $('#product').value='';$('#product').focus()
}
function paste(value=''){
 popup('Colar lista',`<label>Cole a mensagem do WhatsApp ou de outro aplicativo, com um item por linha.<textarea autofocus required placeholder="Café&#10;Pão&#10;Banana">${esc(value)}</textarea></label><div id="preview"></div><label class="choice"><input type="checkbox" id="replace"> Substituir minha lista atual</label><button id="import" class="green">Adicionar à lista</button>`,()=>{
 const arr=parse($('textarea').value)
 if(!arr.length)return
 if($('#replace').checked&&items.length&&!confirm('Substituir todos os itens da lista atual?'))return
 add(arr,$('#replace').checked)
 })
 const update=()=>{
 const arr=parse($('textarea').value)
 $('#import').disabled=!arr.length
 $('#preview').innerHTML=arr.length?`<b>${arr.length} ${arr.length===1?'item':'itens'}</b>`+arr.map((x,i)=>(x.section&&x.section!==arr[i-1]?.section?'<h4>'+esc(x.section+' · '+x.caption)+'</h4>':'')+'<div>'+esc(x.name+(x.note?' — '+x.note:''))+'</div>').join(''):''
 }
 $('textarea').oninput=update;$('#replace').onchange=e=>$('#import').textContent=e.target.checked?'Substituir lista':'Adicionar à lista';update()
}
$('#paste').onclick=()=>paste()
$('#product').onpaste=e=>{const s=e.clipboardData.getData('text');if(s.trim().includes('\n')){e.preventDefault();paste(s)}}
$('#sort').onclick=()=>{
 popup('Organizar por',modes.map((s,i)=>`<button type="button" class="option">${s}${order===i?icon('check'):''}</button>`).join(''))
 document.querySelectorAll('.option').forEach((b,i)=>b.onclick=()=>{order=i;closed.clear();searchClosed.clear();dialog.close();render()})
}
$('#more').onclick=()=>{
 popup('Opções da lista',`<button id="reset">${icon('list-restart')}Desmarcar todos</button><button id="clear">${icon('trash-2')}Remover comprados</button><button class="red" id="all">${icon('trash-2')}Limpar lista</button>`)
 $('#reset').onclick=()=>{tab=0;items.forEach(x=>x.done=false);save()}
 $('#clear').onclick=()=>{if(confirm('Remover os itens comprados?'))save(items.filter(x=>!x.done))}
 $('#all').onclick=()=>{if(confirm('Excluir todos os itens?'))save([])}
}
$('#share').onclick=async()=>{
 const text=['Lista de compras',...items.flatMap((x,i)=>[...(x.section!== (items[i-1]?.section||'')?['',x.section?x.section+':':'Lista',x.caption].filter(Boolean):[]),(x.done?'✅ ':'• ')+x.name+(x.note?' ('+x.note+')':'')])].join('\n')
 if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
 popup('Compartilhar lista',`<textarea readonly>${esc(text)}</textarea><button class="green">${icon('copy')}Copiar lista</button>`,async()=>{
 $('textarea').select()
 try{await navigator.clipboard.writeText(text)}catch{if(!document.execCommand('copy'))return toast('Copie o texto selecionado')}
 dialog.close();toast('Lista copiada')
 })
}
render()

// A atualização aguarda uma ação para preservar o texto em edição.
import {registerSW} from 'virtual:pwa-register'
const applyUpdate = registerSW({
  onNeedRefresh(){
    const button=document.createElement('button')
    button.className='green update'
    button.textContent='Nova versão disponível · Atualizar'
    button.onclick=()=>applyUpdate(true)
    document.body.append(button)
  },
  onRegisteredSW(url,registration){
    if(!registration)return
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden && navigator.onLine) registration.update().catch(()=>{})
    })
  }
})
