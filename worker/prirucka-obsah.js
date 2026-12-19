// Prodejní příručka pro instruktory EDU DECH – výchozí obsah.
// Vydává ho jen Worker a jen s heslem instruktora (INSTRUKTOR_HESLO), ve statických souborech webu není.
// Všechna tvrzení vycházejí z textu metodiky; v poli o je uvedena kapitola, kde je to napsané.
// Tón (Maty 2026-12-18): mluvíme k instruktorovi jako kolega, ne jako učebnice. Má to pochopit a říct po svém.
// Formát textu x: odstavce oddělené prázdným řádkem, řádky začínající „- “ jsou odrážky, **tučně**.
// Typy oddílů: skoly (přehled škol ze sdílené tabulky SKOLY_TABULKA), karty (rozklikávací), kroky (číslované),
// slib (Říkej / Nikdy neříkej), kviz (Trénink před schůzkou). ID položek neměnit: váže se na ně, co instruktoři upravili.

export const SEKCE = [
  {
    id: 'skoly', typ: 'skoly', ic: 'pin', n: 'Školy', s: 'Kdo kterou školu má a jak to dopadlo',
    lead: 'Tady jsou všechny přihlášené školy podle krajů. Když tě nějaká láká, klikni na Zamluvit si školu. Autorka metodiky žádost schválí, ať nejedeme za stejným ředitelem dva. A po každém jednání zaklikni, jak to dopadlo.',
    items: [],
  },
  {
    id: 'prodej', typ: 'karty', ic: 'gift', n: 'Co škole prodáváme', s: 'Licence, školení a ty',
    lead: 'Škola od nás nedostane jen „nějakou metodiku“. Dostane tři věci najednou a jedna z nich jsi ty.',
    pole: ['Co', 'Jak to vysvětlit', 'Opora'],
    items: [
      { id: 'p1', t: 'Licence', x: 'Učitelé dostanou aplikaci **EDU DECH**, kde mají všechno pohromadě: celou metodiku, kapitoly pro 17 předmětů, metodické karty, databázi cvičení, pracovní listy a Průvodce, kterého se můžou na cokoli zeptat. Jede to v mobilu i na počítači.\n\nŘediteli to klidně řekni takhle: „Vaši učitelé nemusí nic vymýšlet, otevřou aplikaci a mají hotovou aktivitu do své hodiny.“', o: 'kap. 4.6' },
      { id: 'p2', t: 'Školení učitelů', x: 'Na úvodním školení učitelům ukážeš, o co v metodice jde, jak na to bezpečně, jak si vybrat cvičení a kde končí jejich role. Potom je v tom nenecháš a jsi tu pro ně dál.\n\n**Pomůcky na školení:** vezmi s sebou oximetr, ať učitelé vidí, co se při dýchání děje. Hodí se i interaktivní soubor desek od Rosti nebo tvoje vlastní materiály.\n\n**Cena:** 2 000 Kč za hodinu.', o: 'kap. 4.8' },
      { id: 'p3', t: 'Ty jako instruktor a garant', x: 'Tohle je naše největší výhoda. Jsi certifikovaný instruktor Buteyko a Oxygen Advantage, takže můžeš vést i cvičení označená **ODBORNÉ VEDENÍ**, na která učitel sám nesmí. Škole pomáháš to rozjet a jsi u toho tak dlouho, jak potřebuje.\n\n**Cena:** 2 000 Kč za hodinu.', o: 'kap. 8.10' },
      { id: 'p4', t: 'Proč to dává smysl dohromady', x: 'Učitel má jednoduché a bezpečné aktivity na každý den a to náročnější zůstává v rukou odborníka, tedy u tebe. Škola tak nic neriskuje a může využít celou metodiku.\n\nV metodice se tomu říká „společný jazyk“ mezi instruktorem a učitelem. Pěkná věta, klidně ji použij.', o: 'Úvod, Komu je metodika určena' },
    ],
  },
  {
    id: 'prinosy', typ: 'karty', ic: 'school', n: 'Co to přinese', s: 'Škole, učitelům, dětem, rodičům',
    lead: 'Každého zajímá něco jiného. Ředitel chce klid a systém, učitel jednoduchost, rodič bezpečí. Mluv vždycky o tom, co zajímá toho, kdo sedí naproti.',
    pole: ['Komu', 'Co z toho má', 'Opora'],
    items: [
      { id: 'q1', t: 'Úvod na každou schůzku (30 vteřin)', x: 'Třeba takhle: „Učíme děti dýchat. Zní to zvláštně, ale většina dětí dýchá pusou, rychle a povrchně. **EDU DECH** je učí dýchat nosem, v klidu a bránicí, a hlavně si dechem pomoct, když se potřebují soustředit nebo uklidnit.\n\nJsou to krátké aktivity na dvě až pět minut, dělají se většinou přímo v lavici a nic si nemusíte připravovat. Učitelé mají hotové karty ke svému předmětu a já jsem tu jako instruktor, který ručí za to, že je to bezpečné.“', o: '' },
      { id: 'b1', t: 'Škole a řediteli', x: '- **Sedí to s RVP (Rámcový vzdělávací program) a ŠVP (školní vzdělávací program).** Hlavně s oblastí Člověk, zdraví a bezpečí, na prvním stupni s Člověkem a jeho světem, a s průřezovým tématem Péče o sebe a druhé.\n- **Nic si nemusí připravovat ani přestavovat.** Vejde se to do běžné hodiny, ranního kruhu, družiny nebo prevence.\n- **Je to systém pro celou školu**, ne koníček jednoho učitele. Víme, co dělá vedení, koordinátor, učitelé i rodiče.\n- **Učitelé se dál vzdělávají**: školení a podpora jsou v ceně.\n- **Bezpečnost je vyřešená**: dobrovolnost, ohled na zdraví, jasné hranice, ochrana údajů.\n- **Mají garanta.** Tebe.\n- **Je to vyzkoušené** ve školách, hlavně na Slovensku na ZŠ Skýcov s univerzitou v Nitře.\n- **Můžou se zapojit do výzkumu**, kde budeme sledovat nemocnost, kontrolní pauzu, kapacitu plic, alergie a spánek. Dobrovolně, je to nabídka navíc.', o: 'kap. 10, 4.10, 4.8, 8, 6.10' },
      { id: 'b2', t: 'Učitelům', x: '- Mají hotové karty ke svému předmětu a ročníku, i s pracovními listy.\n- Aktivity na dvě až pět minut se hodí na začátek hodiny, mezi dvě činnosti, po přestávce nebo před písemkou.\n- Aplikace je v mobilu a Průvodce jim odpoví, když něco neví.\n- Vědí přesně, co smí dělat sami a co nechat na tobě.\n- Můžou sledovat, jak se děti zlepšují. Nejde o žádné zdravotní měření.', o: 'kap. 10, 6' },
      { id: 'b3', t: 'Dětem', x: '- Pochopí, jak vlastně dýchají, a naučí se dýchat nosem, v klidu a bránicí.\n- Umí si dechem pomoct, když se učí, sportují, odpočívají nebo jsou nervózní.\n- Učí se hrou, dobrovolně a bez soutěžení.\n- Samy si zapisují, jak jim to jde.\n- A hlavně si to nesou domů a do života.\n- Ve škole na Slovensku, kde to děláme nejdéle, jsme viděli, že děti míň stonaly a v hodinách byly trpělivější. Je to naše zkušenost, ne slib.', o: 'kap. 3, 5, 6.7, 6.8, 2.8' },
      { id: 'b4', t: 'Rodičům', x: '- Jejich dítě je v bezpečí: nic není povinné, bere se ohled na zdraví a škola nic neléčí ani nediagnostikuje.\n- Škola jim všechno ukáže, třeba na setkání nebo otevřené hodině.\n- Co se dítě naučí ve škole, můžou dělat spolu doma.\n- Je to vyzkoušené ve školách, hlavně na Slovensku, kde jsme viděli, že děti míň stonaly a byly v hodinách trpělivější.\n- Když se škola zapojí do našeho výzkumu, budeme sledovat i nemocnost, alergie a kvalitu spánku. Jen se souhlasem rodičů.\n- Údaje o dětech jsou chráněné.', o: 'Úvod, kap. 4.9, 4.10, 8.8' },
    ],
  },
  {
    id: 'dukazy', typ: 'karty', ic: 'chart', n: 'Praxe', s: 'Kde to už běží a co jsme viděli',
    lead: 'EDU DECH není nápad od stolu. Už běží ve školách, hlavně na Slovensku na ZŠ Skýcov, kde jsme ho i testovali s Univerzitou Konštantína Filozofa v Nitře. Tady máš, co jsme tam viděli, a jak o tom mluvit poctivě.',
    pole: ['Co', 'Co vyšlo a jak to říct', 'Opora'],
    items: [
      { id: 'd5', t: 'Co jsme ve škole pozorovali', x: 'Ve škole, kde to děti dělají pravidelně, jsme viděli, že **méně stonaly** a v hodinách byly **trpělivější**.\n\n**Jak to říct:** „Ve škole na Slovensku, kde to praktikujeme nejdéle, jsme viděli, že děti míň stonaly a v hodinách vydržely víc v klidu.“ Říkej to jako naši zkušenost, ne jako slib. Slíbit, že to tak bude i u nich, nemůžeme.', o: 'zkušenost autorky z praxe' },
      { id: 'd6', t: 'Škola se může zapojit do výzkumu', x: 'Když se škola zapojí, může se **dobrovolně** připojit i k našemu projektu, ve kterém budeme sledovat, co se u dětí mění:\n\n- jak často jsou nemocné,\n- kontrolní pauzu (KP, jak dlouho dítě po klidném výdechu vydrží bez nádechu),\n- objem hrudníku a kapacitu plic,\n- alergie před začátkem a po nějaké době praxe,\n- kvalitu spánku.\n\n**Jak to říct:** „Můžete se k tomu přidat, ale nemusíte. Je to nabídka navíc.“ Měří se jen se souhlasem rodičů.', o: 'projekt autorky, kap. 8.8' },
      { id: 'd1', t: 'Diplomová práce Fojtíková (2025), 2.–4. třída', x: 'Ve čtvrté třídě se kontrolní pauza prodloužila v průměru z 10,57 na 14,16 sekundy a pohybový dechový test (MBT, počítají se kroky se zádrží dechu) stoupl z 35,57 na 48,29 kroku. To je statisticky významné. Ve druhé a třetí třídě výsledky kolísaly.\n\n**Jak to říct:** „Výsledky jsou povzbudivé a ukazují, že pravidelná práce s dechem má smysl.“', o: 'kap. 6.10.2' },
      { id: 'd2', t: 'Diplomová práce Cícer (2025), 16 dětí z 5. a 6. třídy', x: 'Za sedm měsíců se v šesté třídě kontrolní pauza zlepšila u 9 dětí z 11 a pohybový dechový test (MBT) u 8 z 11. Za celou skupinu to statisticky významné nebylo.\n\n**Jak to říct:** „U většiny dětí to šlo dobrým směrem a ukázalo se, že se to ve škole dá dělat dlouhodobě.“', o: 'kap. 6.10.3' },
      { id: 'd3', t: 'Spirometrie (měření plic), 53 dětí od 3. do 9. třídy', x: 'Ve školním roce 2025/2026 se udělalo 404 platných měření. Průměrné hodnoty se statisticky významně posunuly: kolik vzduchu dítě vydechne, kolik za první sekundu, jak silně vydechne, kapacita plic, kontrolní pauza i pohybový dechový test.\n\n**Jak to říct:** „Je to povzbudivý signál.“ A dodej, že nebyla kontrolní skupina, takže nevíme, kolik udělala metodika a kolik třeba to, že děti rostou, roční období nebo že se měření naučily.', o: 'kap. 6.10.4' },
    ],
  },
  {
    id: 'slib', typ: 'slib', ic: 'shield', n: 'Co říct a co neříct', s: 'Jak mluvit a kde je hranice',
    lead: 'Vlevo je, co klidně říkej, vpravo, co nikdy. Učíme dýchat, neléčíme. Jeden přehnaný slib a škola nám přestane věřit. Když nevíš, klidně řekni „to zjistím“ a zeptej se autorky.',
    pole: ['Říkej', 'Nikdy neříkej', 'Opora'],
    items: [
      { id: 's1', t: 'Děti se naučí rozumět svému dechu a pracovat s ním.', x: 'Děti budou zdravější, míň nemocné nebo se zbaví astmatu či alergie.', o: 'kap. 4.12' },
      { id: 's2', t: 'Děti dostanou bezpečnou příležitost naučit se něco na celý život.', x: 'Zlepší se jim známky, pozornost nebo výsledky v testech.', o: 'kap. 4.12, 3.2' },
      { id: 's3', t: 'Výzkumy naznačují, že to může pomoct, třeba s emocemi a sebeovládáním. Zaručené to není.', x: 'Je vědecky dokázané, že to funguje u každého dítěte.', o: 'kap. 4.12' },
      { id: 's4', t: 'Ve škole, kde to děláme nejdéle, jsme viděli, že děti míň stonaly. U vás to můžeme společně sledovat.', x: 'U vás budou děti určitě míň nemocné.', o: 'kap. 6.10' },
      { id: 's5', t: 'Učitel vede běžné aktivity, to náročnější vedu já.', x: 'Zvládne to každý učitel i bez školení.', o: 'kap. 8.10' },
      { id: 's6', t: 'Když má dítě zdravotní potíže, škola doporučí rodičům odborníka.', x: 'Já nebo učitel poznáme, co dítěti je.', o: 'Úvod, kap. 8.4' },
    ],
  },
  {
    id: 'schuzka', typ: 'kroky', ic: 'hand', n: 'Schůzka s ředitelem', s: 'Krok za krokem',
    lead: 'Ze schůzky neodcházej jen s dobrým pocitem. Odcházej s domluveným dalším krokem. Počítej asi s půlhodinou.',
    pole: ['Krok', 'Co udělat', 'Opora'],
    items: [
      { id: 'k1', t: 'Nejdřív se ptej', x: 'Co je teď ve škole nejtěžší? Neklid ve třídách, stres před písemkami, málo pohybu, pohoda dětí, prevence? Podle odpovědi poznáš, o čem mluvit.', o: '' },
      { id: 'k2', t: 'Řekni krátký úvod', x: 'Najdeš ho na začátku oddílu Co to přinese. Navaž na to, co ti ředitel právě řekl.', o: '' },
      { id: 'k3', t: 'Ať si to zkusí', x: 'Udělej s ním jednu krátkou aktivitu, kterou smí vést i učitel, třeba B2 Dýchání nosem. Dvě minuty zážitku řeknou víc než deset minut povídání.', o: 'Databáze, B2' },
      { id: 'k4', t: 'Ukaž aplikaci', x: 'Otevři předmět, který učí jeho učitelé, a ukaž jednu kartu.', o: '' },
      { id: 'k5', t: 'Řekni, co škola dostane', x: 'Licenci, školení a tebe jako garanta. Zmiň bezpečnost a to, co smí učitel a co ty.', o: '' },
      { id: 'k7', t: 'Domluvte další krok', x: 'Ukázka na poradě, setkání s rodiči, zkouška v jedné třídě nebo nabídka s cenou. A rovnou si napiš datum.', o: '' },
      { id: 'k8', t: 'Druhý den pošli shrnutí', x: 'Doporučujeme poslat řediteli krátký e-mail: jak setkání proběhlo, na čem jste se domluvili, kdo co slíbil a kdo má co doplnit nebo připravit. (Z obchodního hlediska to funguje jako závazek na obou stranách a zároveň jako připomínka.)', o: '' },
    ],
  },
  {
    id: 'namitky', typ: 'karty', ic: 'chat', n: 'Námitky', s: 'Co odpovědět, když…', hledat: true, skupiny: true,
    lead: 'Námitka není ne. Je to otázka, na kterou ředitel potřebuje slyšet odpověď. Nejdřív ji zopakuj po svém, ať ví, že jsi ho slyšel(a). Pak odpověz krátce a klidně. Odpovědi tu jsou jako věty, ale říkej je vlastními slovy.',
    pole: ['Námitka', 'Co odpovědět', 'Opora (kapitola)'],
    items: [
      { id: 'n5', g: 'Učitelé', t: 'Učitelé mají svých starostí dost.', x: '„To je pravda a nechceme jim nic přidávat. Proto dostanou všechno hotové: karty ke svému předmětu, pracovní listy a mě. Nemusí nic vymýšlet ani chystat. A když se něco nedaří, jsem tu já.“\n\n**Tip:** Řekni, že první hodiny klidně odvedeš s nimi ve třídě.', o: 'kap. 4.6, 4.8' },
      { id: 'n1', g: 'Učitelé', t: 'Nemají čas nic připravovat.', x: '„Nic připravovat nemusí. Otevřou v aplikaci kartu ke svému předmětu a ročníku a mají hotový postup na dvě až pět minut. Většina aktivit se dělá v lavici nebo ve třídě a materiály jsou v metodice. Pomůcky a hry si časem můžou vymyslet sami nebo se mnou.“', o: 'kap. 10' },
      { id: 'n13', g: 'Učitelé', t: 'Učitelé to téma neznají a neumí ho.', x: '„Nemusí být odborníci. Od toho jsme tu my, instruktoři. Na školení jim všechno ukážu a vyzkoušíme si to. Běžné aktivity zvládne každý učitel a ty náročnější vedu já.“', o: 'kap. 4.8, 8.10' },
      { id: 'n14', g: 'Učitelé', t: 'Nevím, jakou si mám udělat přípravu.', x: '„Všechno je v metodice: co dělat, jak dlouho, na co dát pozor a co říct dětem. Pracovní listy průběžně doplňujeme. Metodika je živá a roste s tím, jak ji školy používají.“', o: 'kap. 4.6' },
      { id: 'n15', g: 'Učitelé', t: 'Co když něco zapomenu nebo nebudu vědět, k čemu to je?', x: '„Nezůstanete v tom sami. Jednou měsíčně pořádáme online workshop pro všechny zapojené školy. Sdílíme tam zkušenosti a nápady a můžete se zeptat na cokoli. A v aplikaci je Průvodce, který odpoví hned.“', o: 'nabídka autorky' },
      { id: 'n16', g: 'Učitelé', t: 'Jak poznám, že to má nějaký posun?', x: '„V metodice jsou jednoduché způsoby, jak pokrok sledovat, třeba kontrolní pauza nebo sebehodnocení dětí. Nejde o zdravotní měření, jen o to vidět, že se něco děje. Na měsíčním workshopu si výsledky můžeme projít spolu.“', o: 'kap. 6' },
      { id: 'n17', g: 'Učitelé', t: 'Učitelé jsou k tomu skeptičtí.', x: '„To je v pořádku. Nejlepší je, když si to sami zkusí. Můžu přijít na poradu a udělat s nimi dvě minuty dýchání. Většinou pak sami řeknou, že je to zklidnilo.“', o: '' },
      { id: 'n10', g: 'Učitelé', t: 'Co když odejde učitel, který to dělá?', x: '„Nestojí to na jednom člověku. Zavádí se to pro celou školu, s koordinátorem a plánem, a karty jsou v aplikaci pro každého učitele.“', o: 'kap. 4.10, 4.13' },

      { id: 'n4', g: 'Rodiče', t: 'Rodiče nebudou souhlasit.', x: '„Je to dobrovolné. Nemusíte hned pracovat s celou třídou, stačí ty děti, jejichž rodiče souhlasí. Ze zkušenosti víme, že se další brzy přidají, protože vidí, že děti míň stonají a jsou líp naladěné.“\n\n**Tip:** Nabídni, že rodičům metodiku představíš na setkání nebo otevřené hodině.', o: 'kap. 4.9' },
      { id: 'n18', g: 'Rodiče', t: 'Jak to rodičům vysvětlíme?', x: '„Rád(a) to udělám za vás, třeba na třídních schůzkách. Řeknu jim, co se děti učí, že je to bezpečné a dobrovolné a že to můžou zkoušet i doma.“', o: 'kap. 4.9' },
      { id: 'n19', g: 'Rodiče', t: 'Co když se rodič bojí o zdraví dítěte?', x: '„Nic se nedělá násilím. Dítě může kdykoli přestat, bere se ohled na jeho zdraví a nic neléčíme ani nediagnostikujeme. Když má dítě zdravotní potíže, škola doporučí rodičům odborníka.“', o: 'Úvod, kap. 8.4' },

      { id: 'n20', g: 'Děti a věk', t: 'Nemá smysl začínat v 8. nebo 9. třídě.', x: '„Naopak. Právě starší děti to využijí hned: dech jim pomůže zvládnout stres před přijímačkami, později před maturitou nebo před důležitým výkonem. Naučí se to, když to nejvíc potřebují.“', o: '' },
      { id: 'n21', g: 'Děti a věk', t: 'Proč začínat už s malými dětmi?', x: '„Čím dřív se začne, tím dřív se nové návyky ukotví. Malé děti se učí hrou a rychle. Co se naučí v první třídě, mají na celý život.“', o: '' },
      { id: 'n9', g: 'Děti a věk', t: 'Máme děti s astmatem nebo jiným omezením.', x: '„Každé dítě se zapojí, jak může. Učitel ani já nic neposuzujeme. Když má dítě potíže, škola doporučí rodičům odborníka.“', o: 'kap. 4.7, 8.4' },
      { id: 'n22', g: 'Děti a věk', t: 'Děti se budou smát a nebudou spolupracovat.', x: '„Na začátku se to stává a je to v pořádku. Aktivity jsou krátké a hravé a nikoho nenutíme. Děti, které se zapojí, většinou strhnou ostatní.“', o: 'kap. 5' },
      { id: 'n23', g: 'Děti a věk', t: 'Ve třídě bude zmatek a hluk.', x: '„Je to spíš naopak. Většina aktivit je klidná a dělá se v lavici. Učitelé je používají právě ve chvíli, kdy potřebují třídu zklidnit, třeba po přestávce.“', o: 'kap. 10' },

      { id: 'n2', g: 'Smysl a bezpečnost', t: 'To je věc doktorů, ne školy.', x: '„Neléčíme a nic nediagnostikujeme. Učíme děti, jak fungují, a to je úkol školy. Navazuje to přímo na oblast Rámcového vzdělávacího programu Člověk, zdraví a bezpečí.“', o: 'Úvod, kap. 10' },
      { id: 'n3', g: 'Smysl a bezpečnost', t: 'Je to bezpečné? Co když se dítěti udělá špatně?', x: '„Bezpečnost je na prvním místě. Nic není povinné, dítě může kdykoli přestat a bere se ohled na jeho zdraví. Náročnější cvičení vedu jen já.“', o: 'kap. 5.3, 8' },
      { id: 'n7', g: 'Smysl a bezpečnost', t: 'Je to prokázané?', x: '„Běží to ve školách, hlavně na Slovensku, kde jsme to testovali s univerzitou v Nitře. Viděli jsme, že děti míň stonaly a byly v hodinách trpělivější. Zázraky neslibujeme, ale můžete se zapojit do našeho výzkumu a uvidíte to sami na svých dětech.“', o: 'kap. 6.10, 4.12' },
      { id: 'n8', g: 'Smysl a bezpečnost', t: 'Není to nějaká ezoterika?', x: '„Vůbec ne. Stojí to na fyziologii dýchání a na pedagogice a všechno má odborné zdroje.“', o: 'kap. 1.5, 7' },
      { id: 'n11', g: 'Smysl a bezpečnost', t: 'Proč zrovna instruktor Buteyko a Oxygen Advantage?', x: '„Některá cvičení smí vést jen někdo s odbornou přípravou. Já ji mám, takže můžete využít celou metodiku a bezpečně.“', o: 'kap. 8.10' },
      { id: 'n24', g: 'Smysl a bezpečnost', t: 'Už jsme zkoušeli jógu nebo mindfulness a nic to nepřineslo.', x: '„EDU DECH není jednorázová akce. Jsou to krátké aktivity každý den v běžných hodinách, s hotovými kartami a s instruktorem, který školu provází. Právě pravidelnost dělá rozdíl.“', o: 'kap. 10' },

      { id: 'n6', g: 'Škola a vedení', t: 'Už máme program prevence nebo wellbeingu.', x: '„Skvělé, EDU DECH ho doplní, nebude mu konkurovat. Hodí se do prevence, třídnických hodin i ranních kruhů.“', o: 'Úvod' },
      { id: 'n25', g: 'Škola a vedení', t: 'Můžeme to nejdřív zkusit jen v jedné třídě?', x: '„Určitě. Klidně začněme v jedné třídě nebo s jedním učitelem. Až uvidíte, jak to funguje, můžete to rozšířit.“', o: '' },
      { id: 'n26', g: 'Škola a vedení', t: 'Kolik práce to dá vedení školy?', x: '„Minimum. Stačí určit, kdo bude koordinátor, a dát prostor pro školení. Zbytek je na mně a na metodice.“', o: 'kap. 4.10' },
      { id: 'n12', g: 'Škola a vedení', t: 'Je to drahé.', x: 'Řekni, co všechno v tom je: licence, školení učitelů a instruktor, který je tu pro školu tak dlouho, jak potřebuje. Školení učitelů stojí 2 000 Kč za hodinu, práce instruktora také 2 000 Kč za hodinu.', o: '' },
      { id: 'n27', g: 'Škola a vedení', t: 'Teď na to nemáme prostor, ozvěte se příští rok.', x: '„Rozumím. Čím dřív se ale začne, tím dřív si to děti osvojí. Co kdybychom zatím udělali jen krátkou ukázku na poradě, ať víte, o co jde?“', o: '' },
    ],
  },
  {
    id: 'tym', typ: 'lide', ic: 'team', n: 'Instruktoři', s: 'Kontakty na kolegy',
    lead: 'Tady najdeš ostatní instruktory. Doplň si svůj profil: fotku, telefon, e-mail a kde působíš. Uvidí ho jen instruktoři s heslem.',
    items: [],
  },
  {
    id: 'prednost', typ: 'karty', ic: 'star', n: 'Přednost při výběru škol', s: 'Kdo pomáhá teď, vybírá si první',
    lead: 'Lektoři, kteří nám s projektem pomáhají teď na začátku, budou mít v budoucnu výhodu. Až přibudou další instruktoři a školy, vybírají si školy přednostně právě oni.',
    items: [
      { id: 'pr1', t: 'Co to znamená', x: 'Když se objeví nová škola, nejdřív ji dostanou nabídnout ti, kdo s projektem pomáhají od začátku. Teprve potom ostatní instruktoři.' },
      { id: 'pr2', t: 'Proč to tak je', x: 'Teď na začátku se všechno rozjíždí a pomoc je nejcennější. Kdo do toho jde s námi už teď, má si to zasloužit i potom.' },
      { id: 'pr3', t: 'Až budeš mluvit s novými instruktory', x: 'Řekni jim to na rovinu hned na začátku spolupráce: přednost při výběru škol mají lektoři, kteří pomáhali v začátcích projektu.' },
    ],
  },
  {
    id: 'kviz', typ: 'kviz', ic: 'check', n: 'Trénink před schůzkou', s: 'Zkus si, jestli umíš odpovědět',
    lead: 'Přečti si otázku a odpověz nahlas vlastními slovy. Nemusí to být doslova, hlavně ať tomu rozumíš. Pak se podívej na odpověď a tipy. Až zvládneš všechny, můžeš za ředitelem.',
    pole: ['Otázka', 'Odpověď', 'Opora'],
    items: [
      { id: 'o1', t: 'Co škola kupuje?', x: 'Licenci k aplikaci s metodikou, školení učitelů (2 000 Kč za hodinu) a tebe jako instruktora a garanta (2 000 Kč za hodinu), na tak dlouho, jak škola potřebuje.', o: '' },
      { id: 'o2', t: 'Nahrazuje EDU DECH nějaký předmět nebo kus Rámcového vzdělávacího programu?', x: 'Ne. Je to doplněk, který navazuje na Rámcový vzdělávací program (RVP) a školní vzdělávací program (ŠVP). Kam ho zařadí, si škola rozhodne sama.', o: 'kap. 10' },
      { id: 'o3', t: 'Jak dlouho trvá aktivita a co k ní učitel potřebuje?', x: 'Dvě až pět minut. Nic si připravovat nemusí: většinu materiálů má v metodice a většina aktivit se dělá v lavici nebo ve třídě. Časem sám přijde na to, jaké pomůcky mu pomůžou, třeba v tělocviku, nebo si s instruktorem vymyslí vlastní zábavné pomůcky a hry. Pomůžou mu v tom pracovní listy a materiálové karty.', o: 'kap. 10' },
      { id: 'o4', t: 'Co učitel sám vést nesmí?', x: 'Aktivity označené ODBORNÉ VEDENÍ, náročnější a opakované zádrže dechu a maximální testy. To vede někdo s odbornou přípravou, tedy ty.', o: 'kap. 8.10' },
      { id: 'o5', t: 'Ředitel se ptá, jestli budou děti míň nemocné. Co řekneš?', x: 'Že to neslibujeme. Neléčíme, učíme děti rozumět dechu a pracovat s ním. Ze zkušenosti ale víme, že i tohle je kladný efekt naší práce: děti jsou opravdu méně nemocné, a když už onemocní, zotaví se snáz a rychleji. Je to ale dlouhodobá a intenzivní práce.', o: 'kap. 4.12' },
      { id: 'o6', t: 'Kde a s kým se to ověřovalo?', x: 'Na ZŠ Skýcov s Univerzitou Konštantína Filozofa v Nitře. Byly to dvě diplomové práce a měření u dětí. Viděli jsme, že děti míň stonaly a byly trpělivější.', o: 'kap. 6.10' },
      { id: 'o9', t: 'Co škole nabídneš navíc, když se zapojí?', x: 'Dobrovolnou účast v našem výzkumu: sledujeme nemocnost, kontrolní pauzu, objem hrudníku a kapacitu plic, alergie před a po praxi a kvalitu spánku. Jen se souhlasem rodičů.', o: '' },
      { id: 'o8', t: 'Dítě má astma. Co udělá učitel a co ty?', x: 'Nic neposuzujeme. Dítě se zapojí, jak může, a když má potíže, škola doporučí rodičům odborníka.', o: 'kap. 8.4' },
      { id: 'o10', t: 'Jak je metodika poskládaná? Vyjmenuj díly.', x: 'Má šest dílů:\n\n- **Díl I:** proč metodika vznikla, principy a jak ji ve škole bezpečně zavést.\n- **Díl II:** jak s metodikou pracovat, jak číst karty a vybrat cvičení podle věku a situace.\n- **Díl III:** databáze cvičení, testů a měření.\n- **Díl IV:** dech ve výuce, kapitoly pro 17 předmětů.\n- **Díl V:** metodické karty pro vzdělávací oblasti s hotovým postupem do hodiny.\n- **Díl VI:** slovník, literatura a přílohy k tisku.\n\n**Tip:** Řediteli stačí říct „teorie, návod, cvičení, předměty, hotové karty a přílohy“. Čísla dílů nepotřebuje.', o: 'aplikace, úvod dílů' },
      { id: 'o11', t: 'Co učitel najde v aplikaci, když chce rychle něco do hodiny?', x: 'Otevře „Pro učitele“, vybere svůj předmět, ročník a téma a má tam, co dělat v hodině, metodickou kartu, cvičení a pracovní listy ke stažení.\n\n**Tip:** Ukaž to na schůzce naživo na předmětu, který ředitel sám učí.', o: 'aplikace' },
      { id: 'o12', t: 'Jak je propojená teorie s praxí?', x: 'Všechno vede na stejná cvičení. Z kapitoly o předmětu se proklikneš na metodickou kartu, z karty na cvičení v databázi a k němu na pracovní list. Učitel nemusí nic hledat.', o: 'aplikace' },
      { id: 'o13', t: 'Co je v databázi cvičení?', x: '24 cvičení a měření ve čtyřech skupinách: Buteyko (16), relaxace a seberegulace (5), Oxygen Advantage (2) a měření (1). Každé má věk, postup krok za krokem a na co dát pozor.', o: 'Díl III' },
      { id: 'o14', t: 'Co znamená štítek ODBORNÉ VEDENÍ?', x: 'Že to cvičení učitel sám vést nesmí. Vede ho někdo s odbornou přípravou, tedy ty jako instruktor.\n\n**Tip:** Tohle je dobrý moment říct, proč škola potřebuje instruktora.', o: 'kap. 8.10' },
      { id: 'o15', t: 'Pro které předměty metodika je?', x: 'Pro všechny. Má kapitoly pro 17 předmětů, od češtiny a matematiky přes tělocvik a hudebku po informatiku, a metodické karty pro všechny vzdělávací oblasti, včetně prvního stupně.', o: 'Díl IV, Díl V' },
      { id: 'o16', t: 'Co je Průvodce v aplikaci?', x: 'Chat, kterého se učitel může zeptat na cokoli z metodiky, třeba „Jaké cvičení se hodí před písemkou v 7. třídě?“. Odpovídá jen z textu metodiky.\n\n**Tip:** Na schůzce mu nech položit otázku ředitele.', o: 'aplikace' },
      { id: 'o17', t: 'Ředitel řekne: „Na tohle nemáme čas.“ Co odpovíš?', x: 'Vlastními slovy: je to dvě až pět minut v hodině, kterou už stejně učí, nic nového do rozvrhu nepřibude a učitel si nemusí nic připravovat.', o: 'Námitky' },
      { id: 'o18', t: 'Ředitel řekne: „Rodiče s tím nebudou souhlasit.“ Co odpovíš?', x: 'Je to dobrovolné, nemusí se začínat s celou třídou a ostatní se časem přidají, když vidí výsledky. Nabídni, že to rodičům představíš.', o: 'Námitky' },
      { id: 'o19', t: 'Proč to dává smysl v 9. třídě?', x: 'Starší děti dech využijí hned: pomůže jim zvládnout stres před přijímačkami a později před maturitou.', o: 'Námitky' },
      { id: 'o20', t: 'Co dostane škola navíc, když se zapojí?', x: 'Tebe jako instruktora a garanta, jednou měsíčně online workshop se všemi zapojenými školami a možnost dobrovolně se přidat k našemu výzkumu.', o: '' },
      { id: 'o21', t: 'Řekni jednou větou, co EDU DECH je.', x: 'Třeba: „Učíme děti dýchat tak, aby si dechem uměly pomoct při učení, pohybu i ve stresu, krátkými aktivitami přímo v hodině.“\n\n**Tip:** Nauč se svou vlastní větu a říkej ji pořád stejně.', o: '' },
      { id: 'o22', t: 'Co nikdy neslibuješ?', x: 'Že se děti uzdraví, že budou mít lepší známky nebo že to funguje u každého. Mluvíš o naší zkušenosti, ne o záruce.', o: 'Co říct a co neříct' },
      { id: 'o23', t: 'Čím schůzka s ředitelem musí skončit?', x: 'Domluveným dalším krokem s datem, třeba ukázkou na poradě, setkáním s rodiči, zkouškou v jedné třídě nebo nabídkou s cenou.', o: 'Schůzka s ředitelem' },
    ],
  },
];

// Výsledek jednání se školou (zaklikává instruktor v aplikaci).
export const STAVY = ['Zatím neoslovena', 'Oslovena', 'Schůzka domluvena', 'Jednáme', 'Spolupracuje', 'Nemá zájem'];

// Novinky ve zvonečku aplikace (jen obsah a funkce, nikdy vzhled). Nové přidávej nahoru; d = čas v ms.
export const NOVINKY = [
  { d: Date.UTC(2026, 11, 19, 12, 0), t: 'Přednost při výběru škol', x: 'Lektoři, kteří pomáhají s projektem teď, si budou školy vybírat přednostně.', go: 'prednost' },
  { d: Date.UTC(2026, 11, 18, 18, 0), t: 'Kontakty a přání škol', x: 'U každé školy rozklikni Kontakty a co škola chce: kontaktní osoba, telefon, e-mail, ročníky a co od projektu očekávají.', go: 'skoly' },
  { d: Date.UTC(2026, 11, 18, 16, 0), t: 'Školy si můžeš zamluvit', x: 'U každé školy je tlačítko Zamluvit si školu. Autorka metodiky žádost schválí.', go: 'skoly' },
  { d: Date.UTC(2026, 11, 18, 16, 0), t: 'Nový oddíl Instruktoři', x: 'Kontakty na kolegy. Doplň si svůj profil s fotkou.', go: 'tym' },
];
