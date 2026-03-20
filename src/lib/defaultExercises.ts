export interface Exercise {
  id?: string
  user_id?: string
  naam: string
  cat: string
  beschrijving: string
  duur: number
  spelers: number
  materiaal: string
  variaties: string[]
}

export const DEFAULT_EXERCISES: Exercise[] = [
  {naam:'Tikspel met bal',cat:'Warming-up',beschrijving:'Alle spelers dribbelen in een vak. 2 tikkers zonder bal proberen anderen te tikken.',duur:8,spelers:8,materiaal:'Ballen, pionnen',variaties:['Tikker heeft ook een bal','Alleen met links dribbelen','Bal beschermen met lichaam']},
  {naam:'Dribbelparcours',cat:'Warming-up',beschrijving:'Parcours met pionnen. Spelers dribbelen door slalom, over/om hoedjes en finishen met pass.',duur:10,spelers:6,materiaal:'Ballen, pionnen, hoedjes',variaties:['Alleen rechts','Alleen links','Op tijd']},
  {naam:'Rondo 4v1',cat:'Warming-up',beschrijving:'4 spelers in cirkel passen de bal rond, 1 verdediger in het midden probeert te onderscheppen.',duur:8,spelers:5,materiaal:'Ballen, pionnen',variaties:['4v2','Max 2 touches','1 touch']},
  {naam:'Loopvormen met bal',cat:'Warming-up',beschrijving:'Diverse loopvormen met bal: skippings, hakken-billen, zijwaarts, achteruit.',duur:8,spelers:6,materiaal:'Ballen',variaties:['Zonder bal','Met richtingsverandering']},
  {naam:'Dribbelen met richtingsverandering',cat:'Warming-up',beschrijving:'In een vak dribbelen, op fluitsignaal richting veranderen met kap, schaar, drag-back.',duur:10,spelers:8,materiaal:'Ballen, pionnen',variaties:['Alleen schaar','Alleen kap','Vrije keuze']},
  {naam:'Rondo 5v2',cat:'Warming-up',beschrijving:'5 buitenspelers tegen 2 verdedigers in cirkel. Focus op snelle passing en positie kiezen.',duur:10,spelers:7,materiaal:'Ballen, pionnen',variaties:['Max 1 touch','Verplicht dubbelpass','Groter/kleiner vak']},
  {naam:'Passen in driehoek',cat:'Techniek',beschrijving:'Drie spelers in driehoek (8m). Passen en mee bewegen naar de volgende positie.',duur:10,spelers:6,materiaal:'Ballen, pionnen',variaties:['Binnenkant rechts/links','Aanname met buitenkant','Eén touch']},
  {naam:'Aanname-draai-pass',cat:'Techniek',beschrijving:'Speler ontvangt bal met rug naar doel, neemt aan, draait open en passt naar volgende.',duur:12,spelers:8,materiaal:'Ballen, pionnen',variaties:['Draaien over links','Draaien over rechts','Met verdediger erbij']},
  {naam:'Koppen in tweetallen',cat:'Techniek',beschrijving:'In tweetallen (3m afstand). A gooit in, B kopt terug. Focus op voorhoofd, ogen open.',duur:8,spelers:4,materiaal:'Ballen',variaties:['Koppen op doel','Vanuit zijkant aangooien','Koppen met aanloop']},
  {naam:'Passvormen met dubbele positiewissel',cat:'Techniek',beschrijving:'Vier spelers in ruitvorm. Bal wordt gepasst in vast patroon met positiewisseling na iedere pass.',duur:12,spelers:8,materiaal:'Ballen, pionnen',variaties:['Eén touch','Twee touch','Lange pass ertussen']},
  {naam:'Traptechniek: binnenkant-buitenkant',cat:'Techniek',beschrijving:'In tweetallen (10m). Afwisselend passen met binnenkant en buitenkant voet.',duur:8,spelers:4,materiaal:'Ballen, pionnen',variaties:['Alleen links','Alleen rechts','Om en om voet']},
  {naam:'Balcontrole uit de lucht',cat:'Techniek',beschrijving:'In tweetallen. A gooit hoog, B controleert met borst/dij/voet en passt terug.',duur:10,spelers:4,materiaal:'Ballen',variaties:['Alleen voet','Direct terugkoppen','Aanname en schot']},
  {naam:'4v2 Positiespel',cat:'Positiespel',beschrijving:'Vak 10x10m. 4 buitenspelers houden bal, 2 verdedigers proberen te veroveren.',duur:12,spelers:6,materiaal:'Ballen, pionnen, hesjes',variaties:['5v2','Max 2 touches','Verplicht binnendoor spelen']},
  {naam:'3v3 + 2 jokers',cat:'Positiespel',beschrijving:'Klein veld (20x15m). 3v3 met 2 neutrale jokers die altijd met de bal meespelen.',duur:15,spelers:8,materiaal:'Ballen, pionnen, hesjes',variaties:['1 joker','Jokers mogen scoren','Verplicht via joker']},
  {naam:'Lijnvoetbal',cat:'Positiespel',beschrijving:'2 teams. Scoren door de bal over de achterlijn van de tegenstander te dribbelen/passen.',duur:15,spelers:10,materiaal:'Ballen, pionnen, hesjes',variaties:['Verplicht 5 passes eerst','Met neutralen','Met kleine doeltjes']},
  {naam:'6v4 opbouw uit achteren',cat:'Positiespel',beschrijving:'6 aanvallers bouwen op tegen 4 verdedigers. Doel: via combinatie door de linies spelen.',duur:15,spelers:10,materiaal:'Ballen, pionnen, hesjes',variaties:['5v4','Tijdsdruk (10 sec)','Met keeper']},
  {naam:'Positiespel in zones',cat:'Positiespel',beschrijving:'Veld verdeeld in 3 zones. Per zone max aantal spelers. Team moet bal door alle zones spelen.',duur:15,spelers:10,materiaal:'Ballen, pionnen, hesjes',variaties:['4 zones','Vrij lopen na pass','Joker in middenzone']},
  {naam:'4v4 met 4 doeltjes',cat:'Partijvorm',beschrijving:'Klein veld (25x20m). 4 piondoeltjes in de hoeken. Scoren door de bal door een doeltje te spelen.',duur:15,spelers:8,materiaal:'Ballen, pionnen, hesjes',variaties:['2 doeltjes','Score telt dubbel bij combinatie','Met keepers']},
  {naam:'7v7 met terugspelen',cat:'Partijvorm',beschrijving:'Normaal 7v7 op half veld. Regel: bal moet minimaal 1x terug gespeeld worden voor scoren.',duur:20,spelers:14,materiaal:'Ballen, doelen, hesjes',variaties:['Vrij spelen','Verplicht via de flank','Max 3 touches']},
  {naam:'Koning van het veld',cat:'Partijvorm',beschrijving:'1v1 duels. Winnaar blijft, verliezer eruit. Wie het langst koning is wint.',duur:12,spelers:8,materiaal:'Ballen, pionnen, doel',variaties:['2v2','Met tijdslimiet','Beide kanten scoren']},
  {naam:'Partij met puntentelling',cat:'Partijvorm',beschrijving:'7v7 partij. Extra punten voor: doelpunt na combinatie (2pt), kopgoal (3pt), solo (1pt).',duur:20,spelers:14,materiaal:'Ballen, doelen, hesjes',variaties:['Andere puntentelling','Met joker','Halverwege teams wisselen']},
  {naam:'3v3 straatvorm',cat:'Partijvorm',beschrijving:'Klein veld (15x10m), kleine doeltjes, geen keeper. Snel combineren, veel doelkansen.',duur:12,spelers:6,materiaal:'Ballen, pionnen, kleine doelen',variaties:['4v4','Met keeper','Tijdslimiet per aanval']},
  {naam:'Partij met vaste posities',cat:'Partijvorm',beschrijving:'7v7 maar spelers mogen alleen in hun zone spelen. Leert positiebewustzijn.',duur:20,spelers:14,materiaal:'Ballen, doelen, hesjes, pionnen',variaties:['Vrije zone voor 1 speler','Kleinere zones','Wisselend positie']},
  {naam:'1v1 op doel',cat:'Afwerken',beschrijving:'Aanvaller start met bal op 20m van doel. 1v1 tegen verdediger. Probeer te scoren.',duur:12,spelers:6,materiaal:'Ballen, doel, pionnen',variaties:['2v1','Vanuit de zijkant','Met tijdsdruk']},
  {naam:'Kaatsen en afwerken',cat:'Afwerken',beschrijving:'Speler passt naar kaatser, ontvangt terug en werkt af op doel.',duur:12,spelers:6,materiaal:'Ballen, doel',variaties:['Direct afwerken','Na kapbeweging','Vanuit draai']},
  {naam:'Voorzet-kopbal',cat:'Afwerken',beschrijving:'Speler geeft voorzet vanaf de flank, medespeler kopt in op doel.',duur:12,spelers:6,materiaal:'Ballen, doel',variaties:['Lage voorzet','Instorten op tweede paal','Vanuit counter']},
  {naam:'Afwerken uit de draai',cat:'Afwerken',beschrijving:'Spits ontvangt bal met rug naar doel, draait weg van verdediger en werkt af.',duur:10,spelers:6,materiaal:'Ballen, doel, pionnen',variaties:['Met echte verdediger','Alleen links','Na één-twee']},
  {naam:'Strafschoppen oefenen',cat:'Afwerken',beschrijving:'Iedere speler neemt 3 strafschoppen. Focus op techniek en plaatsing.',duur:10,spelers:8,materiaal:'Ballen, doel',variaties:['Competitievorm','Met druk','Keeper tips geven']},
  {naam:'Één-twee combinatie op doel',cat:'Afwerken',beschrijving:'Speler speelt één-twee met medespeler en werkt af op doel. Focus op timing.',duur:10,spelers:6,materiaal:'Ballen, doel',variaties:['Vanuit de flank','Met verdediger','Direct afwerken']},
  {naam:'Stretchen',cat:'Cooling-down',beschrijving:'Staand en zittend stretchen van alle grote spiergroepen. 15-20 sec per stretch.',duur:8,spelers:4,materiaal:'Geen',variaties:['Dynamisch stretchen','In tweetallen','Met foam roller']},
  {naam:'Rustig passen in cirkel',cat:'Cooling-down',beschrijving:'In cirkel rustig de bal rondspelen. Laag tempo, focus op techniek en communicatie.',duur:8,spelers:8,materiaal:'Ballen',variaties:['Met 2 ballen','Noem naam voor je past','Wisselend links/rechts']},
  {naam:'Loopoefening rustig tempo',cat:'Cooling-down',beschrijving:'Rustig uitlopen rondom het veld, afbouwen van inspanning.',duur:5,spelers:4,materiaal:'Geen',variaties:['Met bal','In tweetallen pratend','Achteruit lopen']},
]
