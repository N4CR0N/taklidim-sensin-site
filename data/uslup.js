// Üsluplar ve Ters kartlar: 16 üslup, 40 kart, 2026-12-18 Gemini ile yazıldı (her üslup 2-3 kartta; kod ve testler sayıya bağlı değil).
// Ters Üslup: çarkın verdiği üslup ile kartın cümlesi birbirinin tersidir (ağır abi tonuyla hafif cümle gibi).
// Sınırlar (test/uslup.test.ts her kayıt için denetler): üslup adı 2-22 karakter, ton 6-12 kelime, cümle 8-30 kelime;
// ünlem, emoji, köşeli parantez, tırnak ve satır sonu yok; cümlede "gibi oku" ve üslup adı geçmez; kimlikler benzersiz.
// Doğaçlama çarkı da bu üslupları meslek kartlarıyla birlikte kullanır (havuz öğesi: id, ad, ton).

                              
             
                                                           
             
                                                
              
 

                           
             
                                                                       
                
                                                
                
 

export const USLUP_SINIR = { ad: [2, 22], tonKelime: [6, 12], cumleKelime: [8, 30] }         ;

export const MESLEK_USLUPLAR                = [
  { id: 'r01', ad: 'Ağır Abi', ton: 'Kalın sesle, ağır ağır ve mahalle abisi edasıyla konuş.' },
  { id: 'r02', ad: 'Beş Yaşında Çocuk', ton: 'Tiz, neşeli ve her şeye şaşıran küçük bir sesle konuş.' },
  { id: 'r03', ad: 'Dizi Ninesi', ton: 'Yumuşak, şefkatli ve akşam dizilerindeki bilge büyükler gibi içten konuş.' },
  { id: 'r04', ad: 'Haber Spikeri', ton: 'Ciddi, tok ve son dakika bülteni sunar gibi vurgulu konuş.' },
  { id: 'r05', ad: 'Robot', ton: 'Düz, duygusuz ve kelimeleri mekanik aralıklarla bölerek tekdüze sesle konuş.' },
  { id: 'r06', ad: 'Masal Anlatıcısı', ton: 'Büyülü, ezgili ve uyku öncesi hikâye anlatır gibi yumuşak konuş.' },
  { id: 'r07', ad: 'Aşırı Kibar Garson', ton: 'Eğilip bükülen, fazla nazik ve kusursuz servis sunar gibi konuş.' },
  { id: 'r08', ad: 'Spor Koçu', ton: 'Gür, tempolu ve maç öncesi takımını ateşler gibi heyecanla konuş.' },
  { id: 'r09', ad: 'Karadenizli Dayı', ton: 'Hızlı, coşkulu, samimi ve bol el kol hareketiyle şiveli konuş.' },
  { id: 'r10', ad: 'Egeli Teyze', ton: 'Güler yüzlü, acele etmeyen ve sıcak bir yöre ağzıyla konuş.' },
  { id: 'r11', ad: 'Fısıldayan Casus', ton: 'Çok kısık sesle, etrafı kollayarak ve gizli sır verirmiş gibi konuş.' },
  { id: 'r12', ad: 'Belgesel Anlatıcısı', ton: 'Derin, hayranlık dolu ve yaban hayatını anlatır gibi yavaş konuş.' },
  { id: 'r13', ad: 'Bilgiç Profesör', ton: 'Ağırbaşlı, bilimsel ve kürsüden önemli ders verirmiş gibi ciddi konuş.' },
  { id: 'r14', ad: 'Dramatik Oyuncu', ton: 'Abartılı, titrek ve sahnede büyük trajedi oynar gibi coşkulu konuş.' },
  { id: 'r15', ad: 'Pazarcı Esnafı', ton: 'Yüksek enerjili, neşeli ve tezgâh başında müşteri çağırır gibi konuş.' },
  { id: 'r16', ad: 'Uykulu Biri', ton: 'Esneyerek, gözlerini kısarak ve neredeyse uyuyakalacakmış gibi ağır ağır konuş.' },
];

export const TERS_KARTLAR             = [
  { id: 'u01', uslup: 'r01', cumle: 'Pembe kurdeleli peluş tavşanıma sarılmadan asla uyuyamam. Geceleri ona ninni söylerken kendim de pamuk gibi yumuşarım.' },
  { id: 'u02', uslup: 'r02', cumle: 'Bu mahallede elmalı süt dağıtımı benden sorulur. Benim onaylamadığım pipeti kimse kutuya takamaz.' },
  { id: 'u03', uslup: 'r04', cumle: 'Evden çıkarken çorabımın topuğu ayakkabımın içinde kıvrıldı. Tam yirmi dakika boyunca bu dev krizi çözmeye çalıştım.' },
  { id: 'u04', uslup: 'r05', cumle: 'Eski fotoğraf albümümü karıştırırken birden duygusallaştım. O güzel anıları hatırlayınca gözyaşlarıma hâkim olamadım.' },
  { id: 'u05', uslup: 'r07', cumle: 'Yırtık eşofmanımı giyip koltuğa yayıldım, elimdeki cips kırıntılarını da hiç üşenmeden pijamamın üstüne siliverdim.' },
  { id: 'u06', uslup: 'r08', cumle: 'Bugün sadece kumandaya uzanmak için kolumu kaldırdım. O kadar yoruldum ki kendime iki saatlik dinlenme molası verdim.' },
  { id: 'u07', uslup: 'r09', cumle: 'Hiçbir yere acelem yok, akşama kadar tek bir kelime bile fazla söylemeden sadece tavanı izlemeyi planlıyorum.' },
  { id: 'u08', uslup: 'r12', cumle: 'Salona girerken kapı koluna hırkamın cebi takıldı, dengemi kaybedip terliklerimin üstüne oturuverdim.' },
  { id: 'u09', uslup: 'r16', cumle: 'Sabah dörtte kalkıp evi baştan aşağı süpürdüm. Şimdi de yerimde duramayıp ip atlamaya başlıyorum.' },
  { id: 'u10', uslup: 'r03', cumle: 'Sabaha kadar kulaklığımı takıp yüksek tempolu elektronik müzik dinledim, şimdi kaykayımı kapıp rampadan atlamaya gidiyorum.' },
  { id: 'u11', uslup: 'r06', cumle: 'Öğle arasından beri fotokopi makinesinin başında bekliyorum. Kâğıt sıkıştığı için kırk sayfalık dosyayı tek tek ayıklıyorum.' },
  { id: 'u12', uslup: 'r10', cumle: 'Her gün güneş doğmadan kronometreyle uyanırım. Kahvaltımı tam dört dakikada bitirip günlük görev listemi sırayla uygularım.' },
  { id: 'u13', uslup: 'r11', cumle: 'Herkesin içinde açıkça söylüyorum, dolabımda tam üç tane aynı renkten düz beyaz tişört var ve hepsini sırayla giyiyorum.' },
  { id: 'u14', uslup: 'r13', cumle: 'Bence bütün bulutlar gökyüzüne kaçmış dev pamuk şekerlerdir, yağmuru da onların erimesi diye açıklıyorum.' },
  { id: 'u15', uslup: 'r14', cumle: 'Markete uğrayıp iki kilo patatesle bir paket tuz aldım. Kasada da sıra olmadığı için üç dakikada çıktım.' },
  { id: 'u16', uslup: 'r15', cumle: 'Ben sadece loş ışıklı galerilerde sessizce gezerim, bir tablonun karşısında üç saat boyunca tek kelime etmeden düşünürüm.' },
  { id: 'u17', uslup: 'r01', cumle: 'Güne başlarken fırfırlı önlüğümü takıp menekşelerimle sohbet ederim. Minik bir uğur böceği görünce de sevincimden zıplarım.' },
  { id: 'u18', uslup: 'r02', cumle: 'Girdiğim her ortamda sözümü geçiririm. Akşam saat dokuzdan önce beni yatağa gönderecek babayiğit tanımam.' },
  { id: 'u19', uslup: 'r04', cumle: 'Çayımı karıştırırken bisküvim bardağın dibine düştü. Şu an elimde kaşıkla kurtarma operasyonu yürütüyorum.' },
  { id: 'u20', uslup: 'r05', cumle: 'Sevdiğim çizgi filmin final sahnesinde o kadar duygulandım ki, mendil kutusunu bitirene kadar içli içli ağladım.' },
  { id: 'u21', uslup: 'r07', cumle: 'Tabak kirletmeye üşendiğim için soğumuş makarnayı tencerenin içinden ayakta kaşıkladım, sosunu da ekmekle sıyırdım.' },
  { id: 'u22', uslup: 'r08', cumle: 'Yürüyüşe çıkmak için ayakkabılarımı giydim ama kapıdan adım atar atmaz vazgeçtim. Koltuğa dönüp dördüncü böreğimi yedim.' },
  { id: 'u23', uslup: 'r09', cumle: 'Dünyanın en yavaş yürüyen insanı benim, bir odadan diğerine geçerken bile üç kere mola verip derin nefes alırım.' },
  { id: 'u24', uslup: 'r12', cumle: 'Kavanozun kapağını açabilmek için yirmi dakika uğraştım, sonunda lastik eldiven giymeme rağmen yine açamadım.' },
  { id: 'u25', uslup: 'r16', cumle: 'İçimdeki enerji resmen taşıyor, durmaksızın dağa tırmanıp ardından üç mahalle boyunca koşasım var.' },
  { id: 'u26', uslup: 'r03', cumle: 'Bilgisayarımın ekran kartını kendim güncelledim, artık çevrimiçi yarış oyunlarında rakiplerime toz yutturmaya hazırım.' },
  { id: 'u27', uslup: 'r06', cumle: 'Yanmış çelik tencereyi tel süngerle kırk dakika ovaladım, sonra da mutfak giderindeki birikintiyi temizledim.' },
  { id: 'u28', uslup: 'r10', cumle: 'Masamdaki tüm kalemleri boylarına göre milimetrik dizerim, biri bile yarım santim kayarsa bütün günü baştan planlarım.' },
  { id: 'u29', uslup: 'r11', cumle: 'Çekinmeden itiraf edeyim, kahvaltıda her zaman sade beyaz peynir ve domates yerim, üstüne de açık çay içerim.' },
  { id: 'u30', uslup: 'r13', cumle: 'Eğer karpuza parmağımla üç kez vurup kulağımı dayarsam, içinden bana kesinlikle olgunluk derecesini fısıldadığına inanıyorum.' },
  { id: 'u31', uslup: 'r14', cumle: 'Dün akşam ütülediğim gömlekleri askıya astım, yarın sabah hangisini giyeceğime henüz karar vermedim ama hepsi ütülü duruyor.' },
  { id: 'u32', uslup: 'r15', cumle: 'İnce porselen fincanımda yudumladığım beyaz çayımı dinlendirirken, odada yalnızca hafif bir keman tınısı duymak isterim.' },
  { id: 'u33', uslup: 'r01', cumle: 'Günlüğümün kenarlarına hep simli yıldızlar ve gökkuşakları çizerim, pastel renkli çıkartmalarım bitince çok üzülürüm.' },
  { id: 'u34', uslup: 'r02', cumle: 'Benim sözüm senettir, tabağıma brokoli koyan olursa kaşığımı masaya bırakır ve mutfağı terk ederim.' },
  { id: 'u35', uslup: 'r04', cumle: 'Mutfaktaki çekmeceyi açtım ama makası bulamadım, oysa dün tam olarak nereye koyduğumu bildiğime emindim.' },
  { id: 'u36', uslup: 'r05', cumle: 'Akşam günbatımını izlerken yüreğim taşacak gibi oldu, doğanın bu şefkatli kucağında resmen şiir yazasım geldi.' },
  { id: 'u37', uslup: 'r07', cumle: 'Gece yarısı buzdolabının kapağını açıp dikildim, bulduğum tüm turşuları parmaklarımla kavanozdan çıkarıp ağzıma attım.' },
  { id: 'u38', uslup: 'r08', cumle: 'Merdivenleri çıkmak gözümde büyüyünce giriş katta beklemeye karar verdim, benim için en iyi hareket hiç kımıldamamak.' },
  { id: 'u39', uslup: 'r12', cumle: 'Boğazlı kazağımı kafamdan çıkarmaya çalışırken kollarım düğümlendi. Tam yedi dakika boyunca odanın ortasında körlemesine döndüm.' },
  { id: 'u40', uslup: 'r16', cumle: 'Gözlerim fal taşı gibi açık, bu gece hiç ara vermeden bütün dolapların içini düzenleyip pencereleri sileceğim.' },
];

export const MESLEK_USLUP_BY_ID                              = Object.fromEntries(MESLEK_USLUPLAR.map((u) => [u.id, u]));
export const TERS_BY_ID                           = Object.fromEntries(TERS_KARTLAR.map((k) => [k.id, k]));
