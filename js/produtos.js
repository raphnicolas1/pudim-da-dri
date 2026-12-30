/* =====================================================================
   DADOS DA LOJA: este é o único arquivo que você precisa editar no dia a dia.

   - Preço: use ponto nos centavos, ex.: preco: 12.5
     Enquanto estiver null, o site mostra "Consulte o valor".
   - Produto esgotado: acrescente  esgotado: true
   ===================================================================== */
window.LOJA = {
  whatsapp: '5591993860413', // 55 + DDD + número, só dígitos

  produtos: [
    { id: 'tradicional', grupo: 'mini', nome: 'Tradicional', desc: 'O clássico que abraça: leite, cremosidade e muita calda.', preco: 5, img: 'tradicional.webp', w: 609, h: 430, cor: '#f4b73f' },
    { id: 'morango', grupo: 'mini', nome: 'Morango', desc: 'Com pedacinhos da fruta e uma calda bem refrescante.', preco: 8, img: 'morango.webp', w: 784, h: 484, cor: '#f9a79b' },
    { id: 'maracuja', grupo: 'mini', nome: 'Maracujá', desc: 'Refrescante, azedinho na medida, com a polpa por cima.', preco: 8, img: 'maracuja.webp', w: 537, h: 422, cor: '#ffd84a' },
    { id: 'oreo', grupo: 'mini', nome: 'Oreo', desc: 'Cremoso, com pedacinhos de biscoito em cada colherada.', preco: 5, img: 'oreo.webp', w: 721, h: 500, cor: '#dfc09b' },
    { id: 'tapioca', grupo: 'extra', nome: 'Tapioca', desc: 'Macio, refrescante e cheio de sabor.', preco: 5 },

    { id: 'pote-oreo', grupo: 'pote', nome: 'Oreo no pote', desc: 'Camadas de creme com Oreo e chocolate, com um biscoito inteiro no topo.', preco: 10, img: 'pote-oreo.webp', w: 555, h: 515, cor: '#5a2616', claro: true },
    { id: 'pote-maracuja', grupo: 'pote', nome: 'Maracujá no pote', desc: 'A cremosidade do maracujá entre camadas de chocolate.', preco: 10, img: 'pote-maracuja.webp', w: 561, h: 503, cor: '#ffc928' },
    { id: 'pote-prestigio', grupo: 'pote', nome: 'Prestígio no pote', desc: 'Camadas de chocolate e coco, uma dupla que nunca falha.', preco: 10, img: 'pote-prestigio.webp', w: 555, h: 515, cor: '#dc9a60' }
  ],

  // Pudim grande, sob encomenda
  grande: { nome: 'Pudim de 1 kg', preco: 80, sabores: ['Tapioca', 'Tradicional', 'Oreo', 'Maracujá'] }
};
