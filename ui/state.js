// Arayüz durumu: kurulum taslakları, oyun, geçici seçimler. Oyun kuralları burada değil, engine/'da.
                                                                                                                                      
                                                   
                                                         
                                                   
                                                   
                                                     
                                                   
                                                       
import { carkVarsayilan } from './carkstore.js?v=5194ec1e';
                                                
                                                   
                                                     
                                                         
                                                                   
import { SURPRIZ_ACIKLAMA, SURPRIZ_BY_ID } from '../data/surpriz.js?v=5194ec1e';
import { varsayilanSesKurulum } from '../ses/oyun.js?v=5194ec1e';
                                                 
                                                                 
import { CLASSIC } from '../data/classic.js?v=5194ec1e';
import { QUICK } from '../data/quick.js?v=5194ec1e';
                                                  
                                          

                                                                                                                                                                                                                                                                                                                                         
                                                                                                                                         

/** Online oyunda bu telefonun durumu. `room` sunucudan gelen (süzülmüş) son durumdur. */
                           
                        
                    
                                                           
                       
                                                                                             
                         
                     
                                                                                                                                 
                           
                  
                    
                
                                                                      
                    
 

/** Kendin Yaz Oynat yazma formu (yalnız bu telefonda; senaryo gönderilene kadar). */
                          
                                                             
              
                
                    
                  
                     
                     
                                                                                                                   
                 
                     
 

/** Tek Cümle compose ekranında açık düzenleme kutusu. */
                                                                           

                     
             
                  
                                                                       
                 
                    
                  
                  
                    
                  
                      
                                                                                                         
                  
                                                                        
                 
                   
                    
                        
                  
                                                                     
                           
                                                                               
                     
                                                                                              
                   
                    
                                                                                                                              
                   
                                                                                                                                         
                                                                                                   
                                
                    
                       
                       
                                                                                               
                             
                                                                                                                   
                       
                                                                   
                          
               
                     
                                                                                                
                        
                       
                                                                                             
                   
                   
                                                         
                   
                       
               
                    
                  
                    
                                                                                                                           
                  
                 
                  
                     
                       
                     
                                     
                          
                                       
 

export const CLASSIC_BY_ID                              = Object.fromEntries(CLASSIC.map((c) => [c.id, c]));
export const QUICK_BY_ID                            = Object.fromEntries(QUICK.map((c) => [c.id, c]));

export function defaultTeamSetup()            {
  return {
    teams: [
      { name: 'Takım A', players: ['', ''] },
      { name: 'Takım B', players: ['', ''] },
    ],
    settings: { roleSelect: 'wheel', levelMode: 'ladder', length: 'fast', freeTurns: 3, timing: 'timed', scoring: 'free', writing: 'card', format: 'team' },
  };
}

export const emptyKyo = (key = '')          => ({ key, title: '', situation: '', roles: ['', '', '', '', '', ''], rolesOpen: false, savedOpen: false });

export function defaultToneSetup()            {
  return { names: ['', ''], settings: { toneCount: 5, rounds: 2, toneSec: null, secretVote: true } };
}

export function defaultMemeSetup()            {
  return { names: ['', ''], settings: { rounds: 1, source: 'surprise', secretVote: true } };
}

export function defaultEmojiSetup()             {
  return { names: ['', ''], settings: { durationSec: 60, rounds: 2 } };
}

                              
                     
                 
              
                   
                
               
                   
                   
                    
              
 

/** Kart alanlarını forma çevirir (İLK CÜMLE isteğe bağlı: formda boş dize). */
export const formKart = (k              )                                                                        => ({ sen: k.sen, karsinda: k.karsinda, durum: k.durum, amac: k.amac, ilkCumle: k.ilkCumle ?? '' });

export function defaultSurprizForm(rounds = 2)              {
  const s = SURPRIZ_BY_ID.evlilik;
  return { sablon: s.id, baslik: s.baslik, ...formKart(s.kart), aciklama: SURPRIZ_ACIKLAMA, oyuncuIdx: 0, tur: rounds };
}

export function defaultAcilSetup()            {
  return { names: ['', ''], settings: { kartlar: 'karisik', rounds: 2 } };
}

export function defaultMeslekSetup()              {
  return { names: ['', ''], settings: { rounds: 2, hiz: 'normal' } };
}

export function defaultMimikSetup()             {
  return { names: ['', '', ''], settings: { rounds: 2, hiz: 'normal' } };
}

export function defaultAkimSetup()            {
  return { names: ['', '', ''], settings: { akim: 'karisik', rounds: 2 } };
}

export function defaultTiyatroSetup()               {
  return { names: ['', '', ''], settings: { scenes: 3 } };
}

export function defaultQuickSetup()             {
  return { relation: 'arkadas', imitation: true, durationSec: 30, names: ['', ''], parentIndex: 0 };
}

export function initialUI()     {
  return {
    view: 'menu',
    team: defaultTeamSetup(),
    solo: ['', '', ''],
    quick: defaultQuickSetup(),
    tone: defaultToneSetup(),
    meme: defaultMemeSetup(),
    emoji: defaultEmojiSetup(),
    acil: defaultAcilSetup(),
    meslek: defaultMeslekSetup(),
    cark: carkVarsayilan(),
    carkAd: '',
    carkHata: '',
    mimik: defaultMimikSetup(),
    tiyatro: defaultTiyatroSetup(),
    akim: defaultAkimSetup(),
    surprizForm: defaultSurprizForm(),
    sesKur: varsayilanSesKurulum(),
    memeLink: '',
    memeTarif: '',
    memeSeen: '',
    fold: {},
    memePickQ: '',
    memePickLang: 'all',
    memePickMore: 1,
    qscores: [],
    game: null,
    score: null,
    crit: [null, null, null, null, null],
    kyo: emptyKyo(),
    toneEdit: null,
    toneEditMode: false,
    toneEditText: '',
    toneLost: 0,
    toneLast: 0,
    toneSent: '',
    guess: null,
    sheet: null,
    wheelFrom: 0,
    msWheel: '',
    wheelTo: 0,
    spinUntil: 0,
    prepAt: 0,
    warned: false,
    twistOpen: false,
    error: null,
    hideNames: false,
    goldenPick: {},
    online: null,
    form: { name: '', code: '' },
  };
}
