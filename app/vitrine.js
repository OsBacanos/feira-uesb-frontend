export const showcase = {
  editions: [],
  categories: [
    { id: 'alimentos', name: 'Alimentos', active: true },
    { id: 'hortifruti', name: 'Hortifruti', active: true },
    { id: 'artesanato', name: 'Artesanato', active: true }
  ],
  stalls: [
    { id: 'colher', category: 'alimentos', name: 'Da Colher', description: 'Conservas e doces em pequenos lotes.', status: 'aprovada' },
    { id: 'quintal', category: 'hortifruti', name: 'Quintal do Sudoeste', description: 'Frutas e hortaliças da estação.', status: 'aprovada' },
    { id: 'fibras', category: 'artesanato', name: 'Fibras da Terra', description: 'Peças trançadas e utilitários feitos à mão.', status: 'aprovada' }
  ],
  products: [
    { id: 'geleia', stall: 'colher', category: 'alimentos', name: 'Geleia de maracujá', description: 'Pote de 220 g', price: 18, active: true, imageTile: 'geleia' },
    { id: 'limao', stall: 'quintal', category: 'hortifruti', name: 'Limão-taiti', description: 'Porção de 500 g', price: 5, active: true, imageTile: 'limao' },
    { id: 'cesto', stall: 'fibras', category: 'artesanato', name: 'Cesto de palha', description: 'Trançado à mão', price: 35, active: true, imageTile: 'cesto' },
    { id: 'doce', stall: 'colher', category: 'alimentos', name: 'Doce de leite', description: 'Pote de 200 g', price: 16, active: true, imageTile: 'doce' }
  ]
};
