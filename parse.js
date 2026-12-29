export const categories = [
 ['Hortifruti','leaf','banana🍌 maçã🍎 uva🍇 mamão🍈 manga🥭 tomate🍅 pimentão🫑 batata🥔 inhame🫚 abóbora🎃 chuchu🥒 pepino🥒 cenoura🥕 repolho🥬 brócolis🥦 couve🥦 cebola🧅 alho🧄 limão🍋 laranja🍊 morango🍓 abacate🥑 melancia🍉 alface🥬 pera🍐 milho🌽 kiwi🥝 abacaxi🍍 verduras🥬 frutas🍎 melão🍈'],
 ['Padaria','croissant','pão🍞 pães🥖 bolo🍰 torrada🍞 croissant🥐'],
 ['Frios e laticínios','milk','queijo🧀 presunto🥪 manteiga🧈 leite🥛 iogurte🥛 requeijão🥛 ovo🥚 mussarela🧀 muçarela🧀 margarina🧈'],
 ['Mercearia','package','café☕ aveia🥣 molho🥫 arroz🍚 macarrão🍝 feijão🫘 açúcar🍚 sal🧂 farinha🌾 óleo🫗 azeite🫒 biscoito🍪 chocolate🍫 cereal🥣'],
 ['Carnes e peixes','beef','frango🍗 carne🥩 peixe🐟 salsicha🌭 linguiça🥩 bacon🥓'],
 ['Bebidas','cup-soda','água💧 suco🧃 cerveja🍺 refrigerante🥤 vinho🍷'],
 ['Limpeza e higiene','spray-can','sabão🧼 detergente🧴 sabonete🧼 papel🧻 shampoo🧴 amaciante🧴'],
 ['Outros','shopping-bag','']
]
export const key = s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
const foods = categories.flatMap(([cat,,words])=>words.split(' ').filter(Boolean).map(w=>{
 const [,name,icon]=w.match(/^(\p{L}+)(.*)$/u)
 return [key(name),cat,icon]
}))
export function food(name){
 const text=key(name)
 if(text.includes('batata palha'))return ['Mercearia','🍟']
 if(text.includes('cachorro quente'))return ['Padaria','🥖']
 for(const word of text.split(/[^a-z]+/)){
 const found=foods.find(([n])=>word===n||word===n+'s')
 if(found)return found.slice(1)
 }
 return ['Outros','🛍️']
}
export function parse(raw){
 let section='',caption=''
 const out=[]
 const lines=raw.trim().replace(/^["“]|["”]$/g,'').split(/\r?\n|;/).map(s=>s.trim().replace(/^\[[\d/:, .]+\]\s*[^:]+:\s*/,'').replace(/^(?:[-•–☐☑✅✔️*]+\s*|\d+[.)]\s+)/u,'').replace(/[*_]+$/,'').trim()).filter(Boolean)
 lines.forEach((line,i)=>{
 if(/^(lista( de (compras|mercado|supermercado))?|compras|supermercado|mercado):?$/.test(key(line))){section=caption='';return}
 if(line.endsWith(':')||/refeic/.test(key(lines[i+1]||''))&&/^\p{L}+$/u.test(line)){
 section=line.replace(/:$/,'');caption='';return
 }
 if(section&&/refeic/.test(key(line))){caption=line;return}
 let note=''
 let name=line.replace(/^compr(ar|a)\s+/i,'').replace(/\s+lá$/i,'').replace(/couve\s*-?\s*flor/i,'couve-flor').replace(/\(([^)]+)\)/g,(_,s)=>{note+=s+' ';return ''}).trim()
 if(!name)name=line
 if(name===name.toUpperCase())name=name.toLowerCase()
 name=name[0].toUpperCase()+name.slice(1)
 out.push({name,note:note.trim(),section,caption,cat:food(name)[0],done:false})
 })
 return out
}
