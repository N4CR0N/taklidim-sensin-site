// Arayüz durumu: kurulum taslakları, oyun, geçici seçimler. Oyun kuralları burada değil, engine/'da.
                                                                              
                                                   
                                                         
                                                   
                                                   
                                                     
                                                                 
import { CLASSIC } from '../data/classic.js';
import { QUICK } from '../data/quick.js';
                                                  
                                          

                                                                                                                                                                                                          
                                                                                                                                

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
    memeLink: '',
    memeTarif: '',
    memeSeen: '',
    qscores: [],
    game: null,
    score: null,
    crit: [null, null, null, null, null],
    kyo: emptyKyo(),
    toneEdit: null,
    toneEditText: '',
    toneLost: 0,
    toneLast: 0,
    toneSent: '',
    guess: null,
    sheet: null,
    wheelFrom: 0,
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
