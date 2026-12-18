// Prodejní příručka pro instruktory EDU DECH – výchozí obsah.
// Vydává ho jen Worker a jen s heslem instruktora (INSTRUKTOR_HESLO), ve statických souborech webu není.
// Všechna tvrzení vycházejí z textu metodiky; v poli o je uvedena kapitola, kde je to napsané.
// Formát textu x: odstavce oddělené prázdným řádkem, řádky začínající „- “ jsou odrážky, **tučně**.
// Typy oddílů: karty (rozklikávací), kroky (číslované), slib (Říkej / Nikdy neříkej), kviz (Ověř se), skoly (přehled škol ze sdílené tabulky SKOLY_TABULKA).

export const SEKCE = [
  {
    id: 'prodej', typ: 'karty', ic: 'gift', n: 'Co škole prodáváme', s: 'Licence, školení, instruktor',
    lead: 'Škola kupuje tři věci najednou: licenci k metodice, školení učitelů a osobního instruktora na tak dlouho, jak je potřeba nebo jak si škola přeje.',
    pole: ['Co', 'Popis', 'Opora'],
    items: [
      { id: 'p1', t: 'Licence', x: 'Aplikace **EDU DECH** pro učitele: celá metodika (díly I–VI), 17 předmětových kapitol, metodické karty pro vzdělávací oblasti, Databáze 24 cvičení a měření, pracovní listy k ročníkům a chatový Průvodce metodikou. Funguje na počítači i v mobilu.\n\nCena: doplní autorka.', o: 'kap. 4.6' },
      { id: 'p2', t: 'Školení učitelů', x: 'Úvodní vzdělávání: filozofie a principy metodiky, bezpečnost, systém práce, výběr cvičení z databáze a hranice pedagogických kompetencí. Potom průběžná podpora a sdílení zkušeností.\n\nCena: doplní autorka.', o: 'kap. 4.8' },
      { id: 'p3', t: 'Osobní instruktor (garant)', x: 'Certifikovaný instruktor Buteyko a Oxygen Advantage. Pomáhá škole se zaváděním a vede aktivity označené **ODBORNÉ VEDENÍ**, které učitel bez odborné přípravy vést nesmí.\n\nCena: doplní autorka.', o: 'kap. 8.10' },
      { id: 'p4', t: 'Proč je to dobře spolu', x: 'Učitel dostane bezpečný postup pro každý den, náročnější cvičení zůstanou v rukou odborníka. Metodika to sama popisuje jako „společný jazyk mezi odborným vedením instruktora a pedagogickou praxí učitele“.', o: 'Úvod, Komu je metodika určena' },
    ],
  },
  {
    id: 'pitch', typ: 'karty', ic: 'clock', n: 'EDU DECH za 30 vteřin', s: 'Úvod na každou schůzku', otevrene: true,
    lead: 'Tohle řekni na začátku každé schůzky, vlastními slovy.',
    pole: ['Nadpis', 'Text', 'Opora'],
    items: [
      { id: 'q1', t: 'Co říct', x: '**EDU DECH** je metodika pro mateřské a základní školy, která učí děti funkčnímu dýchání: dýchat nosem, klidně, s pomocí bránice, a umět si dechem pomoct při učení, pohybu i v napětí.\n\nAktivity trvají 2 až 5 minut, dělají se přímo v lavici a nepotřebují žádné vybavení. Učitel má v aplikaci hotové karty pro každý předmět a ročník a my mu dodáme školení i instruktora, který stojí za tím, že to bude bezpečné.', o: '' },
      { id: 'q2', t: 'Tři věty, které si zapamatuj', x: '- **Dechová gramotnost** se ve škole zatím systematicky nerozvíjí. EDU DECH na to dává hotový systém.\n- Navazuje na RVP ZV a ŠVP, nic nenahrazuje a nepřidává nový předmět.\n- Stojí na třech pilířích: odbornost, pedagogika a praktičnost.', o: 'kap. 3.2, 10, 1.5' },
    ],
  },
  {
    id: 'prinosy', typ: 'karty', ic: 'school', n: 'Co to přinese', s: 'Škole, učitelům, žákům, rodičům',
    lead: 'Každý posluchač slyší něco jiného. Řediteli mluv o škole a učitelích, učitelům o hodině, rodičům o bezpečí a dítěti.',
    pole: ['Komu', 'Přínos', 'Opora'],
    items: [
      { id: 'b1', t: 'Škole a řediteli', x: '- **Soulad s RVP ZV a ŠVP.** Navazuje hlavně na oblasti Člověk, zdraví a bezpečí a na 1. stupni Člověk a jeho svět, dále na klíčové kompetence a průřezové téma Péče o sebe a druhé.\n- **Žádné vybavení ani velké změny v organizaci.** Vejde se do běžné hodiny, ranního kruhu, družiny nebo preventivního programu.\n- **Systém pro celou školu**, ne nápad jednoho učitele: role vedení, koordinátora, učitelů i rodičů a jednoduchý plán zavedení.\n- **Profesní rozvoj učitelů**: úvodní školení a průběžná podpora.\n- **Bezpečnost a etika jsou ošetřené**: dobrovolnost, respekt ke zdravotnímu stavu, hranice kompetencí, ochrana údajů.\n- **Garant ve škole.** Instruktor vede náročnější aktivity.\n- **Ověřeno v praxi** na ZŠ Skýcov s Univerzitou Konštantína Filozofa v Nitře.', o: 'kap. 10, 4.10, 4.8, 8, 6.10' },
      { id: 'b2', t: 'Učitelům', x: '- Hotové metodické karty pro 17 předmětů a jednotlivé ročníky, s pracovními listy.\n- Krátké aktivity na 2 až 5 minut: klidný začátek hodiny, přechod mezi činnostmi, zklidnění po přestávce nebo před náročnou prací.\n- Aplikace v mobilu i na počítači a Průvodce, který odpoví na otázky k metodice.\n- Jasně řečeno, co smí vést sám a co patří instruktorovi.\n- Nástroje na pozorování a jednoduchá měření pokroku, která nejsou zdravotní diagnostikou.', o: 'kap. 10, 6' },
      { id: 'b3', t: 'Žákům', x: '- Porozumí, jak dýchají, a naučí se dýchat nosem, klidně a s bránicí.\n- Umí si dechem pomoct při učení, pohybu, odpočinku a když jsou ve stresu.\n- Učí se hrou a zážitkem, dobrovolně a bez tlaku na výkon.\n- Vedou si vlastní portfolio a hodnotí se sami.\n- Odnesou si návyky do každodenního života.', o: 'kap. 3, 5, 6.7, 6.8, 2.8' },
      { id: 'b4', t: 'Rodičům', x: '- Dítě je v bezpečí: aktivity jsou dobrovolné, respektují zdravotní stav a škola nic nediagnostikuje ani neléčí.\n- Škola je informuje přes setkání, workshopy nebo otevřené hodiny.\n- Co se dítě naučí ve škole, může dělat i doma.\n- Údaje o dítěti jsou chráněné.', o: 'Úvod, kap. 4.9, 4.10, 8.8' },
    ],
  },
  {
    id: 'dukazy', typ: 'karty', ic: 'chart', n: 'Důkazy', s: 'ZŠ Skýcov, RVP',
    lead: 'Metodika běží dlouhodobě v reálné škole: na ZŠ Skýcov, ve spolupráci s Univerzitou Konštantína Filozofa v Nitře a s informovaným souhlasem rodičů. Čísla říkej jen tak, jak jsou tady, i s výkladem.',
    pole: ['Důkaz', 'Co vyšlo a jak to říct', 'Opora'],
    items: [
      { id: 'd1', t: 'Fojtíková (2025), 2.–4. ročník', x: 'Ve 4. ročníku vzrostla průměrná kontrolní pauza z 10,57 na 14,16 s a test MBT z 35,57 na 48,29 kroku, trend byl statisticky významný. Ve 2. a 3. ročníku výsledky kolísaly.\n\n**Jak to říct:** povzbudivý výsledek, který podporuje pravidelnou práci s dechem.', o: 'kap. 6.10.2' },
      { id: 'd2', t: 'Cícer (2025), 16 žáků 5. a 6. ročníku', x: 'Za 7 měsíců se v 6. ročníku kontrolní pauza zlepšila u 9 z 11 žáků a MBT u 8 z 11. Skupinově to statisticky významné nebylo.\n\n**Jak to říct:** příznivý individuální trend, program jde ve škole dělat dlouhodobě.', o: 'kap. 6.10.3' },
      { id: 'd3', t: 'Pilotní spirometrie, 53 žáků 3.–9. ročníku', x: 'Ve školním roce 2025/2026, 404 platných měření. Statisticky významný posun průměrných hodnot FVC, FEV₁, PEF, VC, kontrolní pauzy i MBT.\n\n**Jak to říct:** povzbudivý signál. Bez kontrolní skupiny nejde říct, kolik změny způsobila metodika. Mohl ji ovlivnit i růst, sezona, zdraví nebo to, že se žáci naučili měření.', o: 'kap. 6.10.4' },
      { id: 'd4', t: 'Další opora', x: '- Vazby na RVP ZV: kompetence, průřezová témata, vzdělávací oblasti.\n- Odborná východiska z fyziologie dýchání s citovanými zdroji.\n- Ukázka naživo: demo verze aplikace přímo na schůzce.', o: 'kap. 10, 7, 4.12' },
    ],
  },
  {
    id: 'slib', typ: 'slib', ic: 'shield', n: 'Co nikdy neslibovat', s: 'Hranice, které držíme',
    lead: 'Metodika je vzdělávací a preventivní nástroj, ne léčba. Jeden přehnaný slib může zničit důvěru celé školy. Když nevíš, řekni, že to zjistíš, a zeptej se autorky.',
    pole: ['Říkej', 'Nikdy neříkej', 'Opora'],
    items: [
      { id: 's1', t: 'Děti se naučí rozumět svému dechu a pracovat s ním.', x: 'Děti budou zdravější, méně nemocné nebo se zbaví astmatu či alergie.', o: 'kap. 4.12' },
      { id: 's2', t: 'Dává bezpečné příležitosti k učení a k návykům pro život.', x: 'Zlepší se známky, pozornost nebo výsledky v testech.', o: 'kap. 4.12, 3.2' },
      { id: 's3', t: 'Výzkumy naznačují možné přínosy, třeba pro prožívání a seberegulaci. Nejsou zaručené.', x: 'Je vědecky prokázáno, že to funguje u každého dítěte.', o: 'kap. 4.12' },
      { id: 's4', t: 'Na ZŠ Skýcov ukázala měření příznivý vývoj.', x: 'Metodika zlepšila plicní funkce žáků.', o: 'kap. 6.10' },
      { id: 's5', t: 'Učitel vede běžné aktivity, náročnější vede instruktor.', x: 'Zvládne to každý učitel bez školení.', o: 'kap. 8.10' },
      { id: 's6', t: 'Při zdravotních obtížích škola doporučí rodičům odborníka.', x: 'Instruktor nebo učitel posoudí, co dítěti je.', o: 'Úvod, kap. 8.4' },
    ],
  },
  {
    id: 'schuzka', typ: 'kroky', ic: 'hand', n: 'Schůzka s ředitelem', s: 'Krok za krokem',
    lead: 'Schůzka má skončit domluveným dalším krokem, ne jen dobrým pocitem. Počítej zhruba s půlhodinou.',
    pole: ['Krok', 'Co udělat', 'Opora'],
    items: [
      { id: 'k1', t: 'Zeptej se, než začneš mluvit', x: 'Co školu teď nejvíc trápí? Neklid ve třídách, stres před písemkami, pohyb, wellbeing, prevence? Odpověď ti řekne, které přínosy zdůraznit.', o: '' },
      { id: 'k2', t: 'EDU DECH za 30 vteřin', x: 'Spoj ho s tím, co ředitel právě řekl.', o: '' },
      { id: 'k3', t: 'Nech ho to zažít', x: 'Veď s ním jednu krátkou aktivitu, kterou smí vést i učitel, např. B2 Dýchání nosem. Dvě minuty řeknou víc než prezentace.', o: 'Databáze, B2' },
      { id: 'k4', t: 'Ukaž aplikaci', x: 'Otevři předmět, který učí jeho učitelé, a jednu metodickou kartu.', o: '' },
      { id: 'k5', t: 'Řekni, co škola dostane', x: 'Licence, školení, ty jako instruktor a garant. Zmiň bezpečnost a hranice kompetencí.', o: '' },
      { id: 'k6', t: 'Vyslechni námitky', x: 'Odpovídej podle oddílu Námitky. Nespěchej, námitka je zájem.', o: '' },
      { id: 'k7', t: 'Domluv konkrétní další krok', x: 'Ukázku na poradě, setkání s rodiči, zkušební období v jedné třídě nebo nabídku s cenou. Napiš si datum.', o: '' },
      { id: 'k8', t: 'Do druhého dne pošli shrnutí', x: 'E-mailem: co jste si řekli a co bude dál.', o: '' },
    ],
  },
  {
    id: 'namitky', typ: 'karty', ic: 'chat', n: 'Námitky', s: 'Odpovědi na časté otázky', hledat: true,
    lead: 'Nejdřív námitku zopakuj vlastními slovy, ať ředitel ví, že jsi ho slyšel. Pak odpověz krátce a nabídni důkaz.',
    pole: ['Námitka', 'Odpověď', 'Opora (kapitola)'],
    items: [
      { id: 'n1', t: 'Nemáme čas, osnovy jsou plné.', x: 'Aktivity trvají 2 až 5 minut a dělají se v lavici. Nic nového do rozvrhu nepřibývá, karty zapadají do hodin, které už učíte.', o: 'kap. 10' },
      { id: 'n2', t: 'To je zdravotní věc, ne úkol školy.', x: 'Je to vzdělávání a prevence, žádná léčba ani diagnostika. Navazuje na oblast RVP Člověk, zdraví a bezpečí.', o: 'Úvod, kap. 10' },
      { id: 'n3', t: 'Je to bezpečné? Co když se dítěti udělá špatně?', x: 'Bezpečnost má přednost před výkonem. Účast je dobrovolná, dítě může kdykoli přestat a zdravotní omezení se respektují. Náročnější cvičení vede jen instruktor.', o: 'kap. 5.3, 8' },
      { id: 'n4', t: 'Co na to řeknou rodiče?', x: 'Škola je informuje předem, třeba na setkání nebo otevřené hodině, rád ho povedu. U měření ve výzkumu byl vždy písemný souhlas rodičů a údaje jsou chráněné.', o: 'kap. 4.9, 8.8' },
      { id: 'n5', t: 'Učitelé nechtějí další práci.', x: 'Dostanou hotové karty ke svému předmětu, aplikaci s Průvodcem, školení a mě jako oporu. Nemusí nic vymýšlet.', o: 'kap. 4.6, 4.8' },
      { id: 'n6', t: 'Už máme program prevence nebo wellbeingu.', x: '**EDU DECH** ho doplní, nekonkuruje mu. Hodí se do preventivních programů, třídnických hodin i ranních kruhů.', o: 'Úvod' },
      { id: 'n7', t: 'Je to prokázané?', x: 'Ověřeno na ZŠ Skýcov s univerzitou v Nitře, s povzbudivými výsledky. Neslibujeme zaručený účinek, slibujeme bezpečný a ověřený postup.', o: 'kap. 6.10, 4.12' },
      { id: 'n8', t: 'Není to ezoterika nebo módní trend?', x: 'Ne. Vychází z fyziologie dýchání a z pedagogiky, s citovanými odbornými zdroji.', o: 'kap. 1.5, 7' },
      { id: 'n9', t: 'Máme děti s astmatem nebo jiným omezením.', x: 'Každé dítě se zapojí podle svých možností. Učitel ani instruktor nic neposuzují, při obtížích škola doporučí rodičům odborníka.', o: 'kap. 4.7, 8.4' },
      { id: 'n10', t: 'Co když učitel, který to dělá, odejde?', x: 'Zavádí se to pro celou školu, s koordinátorem a plánem. Metodika i karty zůstávají v aplikaci pro každého učitele.', o: 'kap. 4.10, 4.13' },
      { id: 'n11', t: 'Proč zrovna instruktor Buteyko a Oxygen Advantage?', x: 'Některá cvičení smí vést jen člověk s odbornou přípravou. Já ji mám, takže škola může využít celou metodiku bezpečně.', o: 'kap. 8.10' },
      { id: 'n12', t: 'Je to drahé.', x: 'Doplní autorka: cena a co přesně v ní je.', o: '' },
    ],
  },
  {
    id: 'skoly', typ: 'skoly', ic: 'pin', n: 'Školy', s: 'Kdo kterou školu má a jak to vypadá',
    lead: 'Školy se načítají ze sdílené tabulky přihlášených škol. Volnou školu si vezmi tlačítkem Beru si ji, ať se nepotkáme dva u jednoho ředitele. Po každém jednání zaklikni výsledek.',
    items: [],
  },
  {
    id: 'kviz', typ: 'kviz', ic: 'check', n: 'Ověř se', s: 'Než půjdeš na schůzku',
    lead: 'Odpověz nahlas, pak si ukaž odpověď. Na schůzku jdi, až umíš všechny otázky.',
    pole: ['Otázka', 'Správná odpověď', 'Opora'],
    items: [
      { id: 'o1', t: 'Co škola kupuje?', x: 'Licenci k aplikaci s metodikou, školení učitelů a osobního instruktora jako garanta, na dobu, kterou škola potřebuje.', o: '' },
      { id: 'o2', t: 'Nahrazuje EDU DECH nějaký předmět nebo část RVP?', x: 'Ne. Je to doplňková metodika, která navazuje na RVP ZV a ŠVP. Škola si sama určí, kam ji zařadí.', o: 'kap. 10' },
      { id: 'o3', t: 'Jak dlouho trvá běžná aktivita a co k ní učitel potřebuje?', x: 'Přibližně 2 až 5 minut. Žádné vybavení, většina se dělá v lavici.', o: 'kap. 10' },
      { id: 'o4', t: 'Které aktivity nesmí učitel vést sám?', x: 'Aktivity označené ODBORNÉ VEDENÍ, náročnější a opakované zádrže dechu a maximální testy. Ty vede člověk s odbornou přípravou, tedy instruktor.', o: 'kap. 8.10' },
      { id: 'o5', t: 'Ředitel se ptá, jestli děti budou méně nemocné. Co odpovíš?', x: 'To neslibujeme. Metodika je vzdělávací a preventivní, ne léčebná. Učí děti rozumět dechu a pracovat s ním.', o: 'kap. 4.12' },
      { id: 'o6', t: 'Kde a s kým byla metodika ověřena?', x: 'Na ZŠ Skýcov ve spolupráci s Univerzitou Konštantína Filozofa v Nitře: dvě diplomové práce a pilotní spirometrie u 53 žáků.', o: 'kap. 6.10' },
      { id: 'o7', t: 'Jak vysvětlíš výsledky spirometrie poctivě?', x: 'Průměrné hodnoty se během roku statisticky významně zlepšily. Bez kontrolní skupiny ale nejde říct, kolik z toho udělala metodika a kolik růst, sezona nebo nácvik měření.', o: 'kap. 6.10.4' },
      { id: 'o8', t: 'Dítě má astma. Co dělá učitel a co instruktor?', x: 'Nic neposuzují. Dítě se zapojí podle svých možností a při obtížích škola doporučí rodičům odborníka.', o: 'kap. 8.4' },
    ],
  },
];

// Výsledek jednání se školou (zaklikává instruktor v aplikaci).
export const STAVY = ['Zatím neoslovena', 'Oslovena', 'Schůzka domluvena', 'Jednáme', 'Spolupracuje', 'Nemá zájem'];
