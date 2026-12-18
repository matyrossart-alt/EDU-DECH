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
    lead: 'Tady jsou všechny přihlášené školy podle krajů. Když tě nějaká volná láká, klikni na Beru si ji, ať nejedeme za stejným ředitelem dva. A po každém jednání zaklikni, jak to dopadlo.',
    items: [],
  },
  {
    id: 'prodej', typ: 'karty', ic: 'gift', n: 'Co škole prodáváme', s: 'Licence, školení a ty',
    lead: 'Škola od nás nedostane jen „nějakou metodiku“. Dostane tři věci najednou a jedna z nich jsi ty.',
    pole: ['Co', 'Jak to vysvětlit', 'Opora'],
    items: [
      { id: 'p1', t: 'Licence', x: 'Učitelé dostanou aplikaci **EDU DECH**, kde mají všechno pohromadě: celou metodiku, kapitoly pro 17 předmětů, metodické karty, databázi cvičení, pracovní listy a Průvodce, kterého se můžou na cokoli zeptat. Jede to v mobilu i na počítači.\n\nŘediteli to klidně řekni takhle: „Vaši učitelé nemusí nic vymýšlet, otevřou aplikaci a mají hotovou aktivitu do své hodiny.“\n\nCena: doplní autorka.', o: 'kap. 4.6' },
      { id: 'p2', t: 'Školení učitelů', x: 'Na úvodním školení učitelům ukážeš, o co v metodice jde, jak na to bezpečně, jak si vybrat cvičení a kde končí jejich role. Potom je v tom nenecháš a jsi tu pro ně dál.\n\nCena: doplní autorka.', o: 'kap. 4.8' },
      { id: 'p3', t: 'Ty jako instruktor a garant', x: 'Tohle je naše největší výhoda. Jsi certifikovaný instruktor Buteyko a Oxygen Advantage, takže můžeš vést i cvičení označená **ODBORNÉ VEDENÍ**, na která učitel sám nesmí. Škole pomáháš to rozjet a jsi u toho tak dlouho, jak potřebuje.\n\nCena: doplní autorka.', o: 'kap. 8.10' },
      { id: 'p4', t: 'Proč to dává smysl dohromady', x: 'Učitel má jednoduché a bezpečné aktivity na každý den a to náročnější zůstává v rukou odborníka, tedy u tebe. Škola tak nic neriskuje a může využít celou metodiku.\n\nV metodice se tomu říká „společný jazyk“ mezi instruktorem a učitelem. Pěkná věta, klidně ji použij.', o: 'Úvod, Komu je metodika určena' },
    ],
  },
  {
    id: 'pitch', typ: 'karty', ic: 'clock', n: 'EDU DECH za 30 vteřin', s: 'Jak začít každou schůzku', otevrene: true,
    lead: 'Tohle se nauč tak, abys to řekl(a) i ve výtahu. Ne slovo od slova, ale po svém.',
    pole: ['Nadpis', 'Text', 'Opora'],
    items: [
      { id: 'q1', t: 'Co říct', x: 'Třeba takhle: „Učíme děti dýchat. Zní to zvláštně, ale většina dětí dýchá pusou, rychle a povrchně. **EDU DECH** je učí dýchat nosem, v klidu a bránicí, a hlavně si dechem pomoct, když se potřebují soustředit nebo uklidnit.\n\nJsou to krátké aktivity na dvě až pět minut, dělají se přímo v lavici a nepotřebujete k tomu nic. Učitelé mají hotové karty ke svému předmětu a já jsem tu jako instruktor, který ručí za to, že je to bezpečné.“', o: '' },
      { id: 'q2', t: 'Tři věci, které musí zaznít', x: '- Dýchání se ve školách zatím nikdo pořádně neučí. My na to máme hotový systém.\n- Nic se nemusí měnit. Navazuje to na RVP (Rámcový vzdělávací program, podle kterého učí všechny školy) a na ŠVP (školní vzdělávací program, který si podle něj píše každá škola). Žádný nový předmět.\n- Stojí to na třech věcech: odbornost, pedagogika a praktičnost.', o: 'kap. 3.2, 10, 1.5' },
    ],
  },
  {
    id: 'prinosy', typ: 'karty', ic: 'school', n: 'Co to přinese', s: 'Škole, učitelům, dětem, rodičům',
    lead: 'Každého zajímá něco jiného. Ředitel chce klid a systém, učitel jednoduchost, rodič bezpečí. Mluv vždycky o tom, co zajímá toho, kdo sedí naproti.',
    pole: ['Komu', 'Co z toho má', 'Opora'],
    items: [
      { id: 'b1', t: 'Škole a řediteli', x: '- **Sedí to s RVP (Rámcový vzdělávací program) a ŠVP (školní vzdělávací program).** Hlavně s oblastí Člověk, zdraví a bezpečí, na prvním stupni s Člověkem a jeho světem, a s průřezovým tématem Péče o sebe a druhé.\n- **Nic nekupují ani nepřestavují.** Vejde se to do běžné hodiny, ranního kruhu, družiny nebo prevence.\n- **Je to systém pro celou školu**, ne koníček jednoho učitele. Víme, co dělá vedení, koordinátor, učitelé i rodiče.\n- **Učitelé se dál vzdělávají**: školení a podpora jsou v ceně.\n- **Bezpečnost je vyřešená**: dobrovolnost, ohled na zdraví, jasné hranice, ochrana údajů.\n- **Mají garanta.** Tebe.\n- **Je to vyzkoušené** na ZŠ Skýcov s univerzitou v Nitře.', o: 'kap. 10, 4.10, 4.8, 8, 6.10' },
      { id: 'b2', t: 'Učitelům', x: '- Mají hotové karty ke svému předmětu a ročníku, i s pracovními listy.\n- Aktivity na dvě až pět minut se hodí na začátek hodiny, mezi dvě činnosti, po přestávce nebo před písemkou.\n- Aplikace je v mobilu a Průvodce jim odpoví, když něco neví.\n- Vědí přesně, co smí dělat sami a co nechat na tobě.\n- Můžou sledovat, jak se děti zlepšují. Nejde o žádné zdravotní měření.', o: 'kap. 10, 6' },
      { id: 'b3', t: 'Dětem', x: '- Pochopí, jak vlastně dýchají, a naučí se dýchat nosem, v klidu a bránicí.\n- Umí si dechem pomoct, když se učí, sportují, odpočívají nebo jsou nervózní.\n- Učí se hrou, dobrovolně a bez soutěžení.\n- Samy si zapisují, jak jim to jde.\n- A hlavně si to nesou domů a do života.', o: 'kap. 3, 5, 6.7, 6.8, 2.8' },
      { id: 'b4', t: 'Rodičům', x: '- Jejich dítě je v bezpečí: nic není povinné, bere se ohled na zdraví a škola nic neléčí ani nediagnostikuje.\n- Škola jim všechno ukáže, třeba na setkání nebo otevřené hodině.\n- Co se dítě naučí ve škole, můžou dělat spolu doma.\n- Údaje o dětech jsou chráněné.', o: 'Úvod, kap. 4.9, 4.10, 8.8' },
    ],
  },
  {
    id: 'dukazy', typ: 'karty', ic: 'chart', n: 'Důkazy', s: 'ZŠ Skýcov a vazba na výuku',
    lead: 'Metodika už nějakou dobu běží v opravdové škole, na ZŠ Skýcov, s Univerzitou Konštantína Filozofa v Nitře a se souhlasem rodičů. Čísla používej jen tak, jak jsou tady, i s tím, jak je vysvětlit.',
    pole: ['Důkaz', 'Co vyšlo a jak to říct', 'Opora'],
    items: [
      { id: 'd1', t: 'Diplomová práce Fojtíková (2025), 2.–4. třída', x: 'Ve čtvrté třídě se kontrolní pauza (jak dlouho dítě po klidném výdechu vydrží bez nádechu) prodloužila v průměru z 10,57 na 14,16 sekundy a test MBT (pohybový dechový test se zádrží dechu, počítají se kroky) stoupl z 35,57 na 48,29 kroku. To je statisticky významné. Ve druhé a třetí třídě výsledky kolísaly.\n\n**Jak to říct:** „Výsledky jsou povzbudivé a ukazují, že pravidelná práce s dechem má smysl.“', o: 'kap. 6.10.2' },
      { id: 'd2', t: 'Diplomová práce Cícer (2025), 16 dětí z 5. a 6. třídy', x: 'Za sedm měsíců se v šesté třídě kontrolní pauza zlepšila u 9 dětí z 11 a pohybový dechový test (MBT) u 8 z 11. Za celou skupinu to statisticky významné nebylo.\n\n**Jak to říct:** „U většiny dětí to šlo dobrým směrem a ukázalo se, že se to ve škole dá dělat dlouhodobě.“', o: 'kap. 6.10.3' },
      { id: 'd3', t: 'Spirometrie (měření plic), 53 dětí od 3. do 9. třídy', x: 'Ve školním roce 2025/2026 se udělalo 404 platných měření. Průměrné hodnoty se statisticky významně posunuly: FVC (kolik vzduchu dítě vydechne), FEV₁ (kolik vydechne za první sekundu), PEF (jak silně vydechne), VC (kapacita plic), kontrolní pauza i MBT (pohybový dechový test).\n\n**Jak to říct:** „Je to povzbudivý signál.“ A hned dodej, že nebyla kontrolní skupina, takže nevíme, kolik udělala metodika a kolik třeba to, že děti rostou, roční období, nemoci nebo že se měření naučily.', o: 'kap. 6.10.4' },
      { id: 'd4', t: 'Co ještě můžeš ukázat', x: '- Jak to navazuje na Rámcový vzdělávací program (RVP): kompetence, průřezová témata, vzdělávací oblasti.\n- Že to stojí na fyziologii dýchání a odborných zdrojích.\n- A nejlíp: otevři na schůzce demo verzi aplikace a ukaž to naživo.', o: 'kap. 10, 7, 4.12' },
    ],
  },
  {
    id: 'slib', typ: 'slib', ic: 'shield', n: 'Co nikdy neslibovat', s: 'Kde je hranice',
    lead: 'Učíme dýchat, neléčíme. Jeden přehnaný slib a škola nám přestane věřit. Když nevíš, klidně řekni „to zjistím“ a zeptej se autorky.',
    pole: ['Říkej', 'Nikdy neříkej', 'Opora'],
    items: [
      { id: 's1', t: 'Děti se naučí rozumět svému dechu a pracovat s ním.', x: 'Děti budou zdravější, míň nemocné nebo se zbaví astmatu či alergie.', o: 'kap. 4.12' },
      { id: 's2', t: 'Děti dostanou bezpečnou příležitost naučit se něco na celý život.', x: 'Zlepší se jim známky, pozornost nebo výsledky v testech.', o: 'kap. 4.12, 3.2' },
      { id: 's3', t: 'Výzkumy naznačují, že to může pomoct, třeba s emocemi a sebeovládáním. Zaručené to není.', x: 'Je vědecky dokázané, že to funguje u každého dítěte.', o: 'kap. 4.12' },
      { id: 's4', t: 'Na ZŠ Skýcov měření ukázala dobrý vývoj.', x: 'Metodika zlepšila dětem plíce.', o: 'kap. 6.10' },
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
      { id: 'k2', t: 'Řekni EDU DECH za 30 vteřin', x: 'A navaž na to, co ti ředitel právě řekl.', o: '' },
      { id: 'k3', t: 'Ať si to zkusí', x: 'Udělej s ním jednu krátkou aktivitu, kterou smí vést i učitel, třeba B2 Dýchání nosem. Dvě minuty zážitku řeknou víc než deset minut povídání.', o: 'Databáze, B2' },
      { id: 'k4', t: 'Ukaž aplikaci', x: 'Otevři předmět, který učí jeho učitelé, a ukaž jednu kartu.', o: '' },
      { id: 'k5', t: 'Řekni, co škola dostane', x: 'Licenci, školení a tebe jako garanta. Zmiň bezpečnost a to, co smí učitel a co ty.', o: '' },
      { id: 'k6', t: 'Nech ho mluvit', x: 'Na námitky máš oddíl Námitky. Nespěchej, kdo se ptá, ten má zájem.', o: '' },
      { id: 'k7', t: 'Domluvte další krok', x: 'Ukázka na poradě, setkání s rodiči, zkouška v jedné třídě nebo nabídka s cenou. A rovnou si napiš datum.', o: '' },
      { id: 'k8', t: 'Druhý den pošli e-mail', x: 'Krátce shrň, co jste si řekli a co bude dál.', o: '' },
    ],
  },
  {
    id: 'namitky', typ: 'karty', ic: 'chat', n: 'Námitky', s: 'Co odpovědět, když…', hledat: true,
    lead: 'Námitku nejdřív zopakuj po svém, ať ředitel ví, že jsi ho slyšel(a). Pak odpověz krátce a ukaž, o co se opíráš.',
    pole: ['Námitka', 'Co odpovědět', 'Opora (kapitola)'],
    items: [
      { id: 'n1', t: 'Nemáme čas, osnovy jsou plné.', x: '„Chápu. Ale nic navíc do rozvrhu nepřibude. Jsou to dvě až pět minut v lavici, v hodinách, které už stejně učíte.“', o: 'kap. 10' },
      { id: 'n2', t: 'To je věc doktorů, ne školy.', x: '„Neléčíme a nic nediagnostikujeme. Učíme děti, jak fungují, a to je úkol školy. Navazuje to přímo na oblast Rámcového vzdělávacího programu Člověk, zdraví a bezpečí.“', o: 'Úvod, kap. 10' },
      { id: 'n3', t: 'Je to bezpečné? Co když se dítěti udělá špatně?', x: '„Bezpečnost je na prvním místě. Nic není povinné, dítě může kdykoli přestat a bere se ohled na jeho zdraví. Náročnější cvičení vedu jen já.“', o: 'kap. 5.3, 8' },
      { id: 'n4', t: 'Co na to řeknou rodiče?', x: '„Rodiče se o všem dozvědí dopředu, třeba na setkání nebo otevřené hodině, rád(a) ji povedu. Když se v rámci výzkumu měřilo, vždycky s písemným souhlasem rodičů a údaje jsou chráněné.“', o: 'kap. 4.9, 8.8' },
      { id: 'n5', t: 'Učitelé nechtějí další práci.', x: '„Rozumím. Proto dostanou všechno hotové: karty ke svému předmětu, aplikaci, školení a mě, kdyby něco. Nemusí nic vymýšlet.“', o: 'kap. 4.6, 4.8' },
      { id: 'n6', t: 'Už máme program prevence nebo wellbeingu.', x: '„Skvělé, EDU DECH ho doplní, nebude mu konkurovat. Hodí se do prevence, třídnických hodin i ranních kruhů.“', o: 'Úvod' },
      { id: 'n7', t: 'Je to prokázané?', x: '„Vyzkoušeli jsme to na ZŠ Skýcov s univerzitou v Nitře a výsledky jsou povzbudivé. Zázraky neslibujeme. Slibujeme bezpečný a vyzkoušený postup.“', o: 'kap. 6.10, 4.12' },
      { id: 'n8', t: 'Není to nějaká ezoterika?', x: '„Vůbec ne. Stojí to na fyziologii dýchání a na pedagogice a všechno má odborné zdroje.“', o: 'kap. 1.5, 7' },
      { id: 'n9', t: 'Máme děti s astmatem nebo jiným omezením.', x: '„Každé dítě se zapojí, jak může. Učitel ani já nic neposuzujeme. Když má dítě potíže, škola doporučí rodičům odborníka.“', o: 'kap. 4.7, 8.4' },
      { id: 'n10', t: 'Co když odejde učitel, který to dělá?', x: '„Nestojí to na jednom člověku. Zavádí se to pro celou školu, s koordinátorem a plánem, a karty jsou v aplikaci pro každého učitele.“', o: 'kap. 4.10, 4.13' },
      { id: 'n11', t: 'Proč zrovna instruktor Buteyko a Oxygen Advantage?', x: '„Některá cvičení smí vést jen někdo s odbornou přípravou. Já ji mám, takže můžete využít celou metodiku a bezpečně.“', o: 'kap. 8.10' },
      { id: 'n12', t: 'Je to drahé.', x: 'Doplní autorka: kolik to stojí a co všechno v tom je.', o: '' },
    ],
  },
  {
    id: 'kviz', typ: 'kviz', ic: 'check', n: 'Trénink před schůzkou', s: 'Zkus si, jestli umíš odpovědět',
    lead: 'Přečti si otázku, odpověz nahlas vlastními slovy a pak se podívej, jestli to sedí. Až zvládneš všechny, můžeš za ředitelem.',
    pole: ['Otázka', 'Odpověď', 'Opora'],
    items: [
      { id: 'o1', t: 'Co škola kupuje?', x: 'Licenci k aplikaci s metodikou, školení učitelů a tebe jako instruktora a garanta, na tak dlouho, jak škola potřebuje.', o: '' },
      { id: 'o2', t: 'Nahrazuje EDU DECH nějaký předmět nebo kus Rámcového vzdělávacího programu?', x: 'Ne. Je to doplněk, který navazuje na Rámcový vzdělávací program (RVP) a školní vzdělávací program (ŠVP). Kam ho zařadí, si škola rozhodne sama.', o: 'kap. 10' },
      { id: 'o3', t: 'Jak dlouho trvá aktivita a co k ní učitel potřebuje?', x: 'Dvě až pět minut. Nepotřebuje nic, většina se dělá v lavici.', o: 'kap. 10' },
      { id: 'o4', t: 'Co učitel sám vést nesmí?', x: 'Aktivity označené ODBORNÉ VEDENÍ, náročnější a opakované zádrže dechu a maximální testy. To vede někdo s odbornou přípravou, tedy ty.', o: 'kap. 8.10' },
      { id: 'o5', t: 'Ředitel se ptá, jestli budou děti míň nemocné. Co řekneš?', x: 'Že to neslibujeme. Neléčíme, učíme děti rozumět dechu a pracovat s ním.', o: 'kap. 4.12' },
      { id: 'o6', t: 'Kde a s kým se to ověřovalo?', x: 'Na ZŠ Skýcov s Univerzitou Konštantína Filozofa v Nitře. Byly to dvě diplomové práce a spirometrie (měření plic) u 53 dětí.', o: 'kap. 6.10' },
      { id: 'o7', t: 'Jak poctivě vysvětlíš výsledky spirometrie?', x: 'Průměrné hodnoty se za rok výrazně zlepšily. Nebyla ale kontrolní skupina, takže nevíme, kolik udělala metodika a kolik růst, roční období nebo to, že se děti měření naučily.', o: 'kap. 6.10.4' },
      { id: 'o8', t: 'Dítě má astma. Co udělá učitel a co ty?', x: 'Nic neposuzujeme. Dítě se zapojí, jak může, a když má potíže, škola doporučí rodičům odborníka.', o: 'kap. 8.4' },
    ],
  },
];

// Výsledek jednání se školou (zaklikává instruktor v aplikaci).
export const STAVY = ['Zatím neoslovena', 'Oslovena', 'Schůzka domluvena', 'Jednáme', 'Spolupracuje', 'Nemá zájem'];
