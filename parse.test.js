import test from 'node:test'
import assert from 'node:assert/strict'

import {parse} from './parse.js'

test('interpreta a lista de exemplo sem transformar avisos em compras',()=>{
 const products=parse('Lista\nOvo (leva de casa)\nPresunto?\nAlmoço\nAproximadamente 4 refeições. Uma extra\nCouve -flor\nCompra feijão lá\nCarnes (encomenda)')
 assert.equal(products.length,5)
 assert.equal(products.filter(x=>x.section==='Almoço').length,3)
 assert.equal(products.at(-1).caption,'Aproximadamente 4 refeições. Uma extra')
 assert.equal(products.at(-1).note,'encomenda')
 assert.equal(products.at(-2).name,'Feijão')
 assert.equal(products.at(-3).name,'Couve-flor')
 assert.equal(products.find(x=>x.name==='Ovo').note,'leva de casa')
 assert.ok(products.some(x=>x.name==='Presunto?'))
})
test('reconhece mensagens, marcadores e quantidades',()=>{
 const products=parse('[11:23, 12/03/2026] Ana: *Lista de compras*\n- 2 kg de banana\n1. CAFÉ\n• Pão')
 assert.deepEqual(products.map(x=>x.name),['2 kg de banana','Café','Pão'])
 assert.deepEqual(products.map(x=>x.cat),['Hortifruti','Mercearia','Padaria'])
})
