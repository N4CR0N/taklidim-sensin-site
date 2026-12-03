// Sınır Listesi (kılavuz s.5, s.8, s.22-23, s.38: "her modda geçerli, bir dokunuş uzakta").
// Kılavuzda maddeli bir liste yok; maddeler kılavuzun kendi cümlelerinden kısaltıldı, yenisi eklenmedi.

                           
               
                                       
               
 

/** Başta söylenecek tek cümle (s.5, s.8). */
export const BOUNDARY_ASK = 'Başlamadan herkes kendi sınırını söylesin: “Şu konu olmasın.” Liste oyun boyunca geçerli.';

export const BOUNDARIES                      = [
  { text: 'Herkes Sınır Listesini söyler; örneğin “eski sevgililer konu olmasın”.', page: 's.5, s.8' },
  { text: 'Gerçek sırlarla şaka yok.', page: 's.23' },
  { text: 'Özel hayat, sağlık, din ve siyaset sahnede işlenmez.', page: 's.22, s.23' },
  { text: 'Fiziksel temas yalnızca iki tarafın rızasıyla.', page: 's.23' },
  { text: 'Taklit sevgiyle yapılır, alay için değil.', page: 's.16, s.23' },
  { text: 'Kırmızı Kart ya da “Rahatsız oldum”: sahne hemen biter, sebep sorulmaz, ceza yok.', page: 's.16, s.23' },
];
