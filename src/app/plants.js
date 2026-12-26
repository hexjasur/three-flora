/**
 * Facts for every plant. Only claims found in the listed sources belong here.
 * Names, families, ranges, first descriptions and Red List categories come from
 * GBIF (which carries the IUCN Red List), read in December 2026.
 *
 * `field` and `ink` are the stage colours, `view` is the camera [turn, tilt].
 * `status`: LC, EN, CR, NE (not evaluated) or CV (a garden cultivar).
 */
const gbif = (key) => ['GBIF', `https://www.gbif.org/species/${key}`];
const wiki = (title) => ['Wikipedia', `https://en.wikipedia.org/wiki/${title}`];

export const plants = [
  {
    id: 'tulip', latin: 'Tulipa greigii', family: 'Liliaceae', status: 'LC', named: 'Regel, 1873',
    field: '#a9d5ee', ink: '#10283a', view: [0.35, 0.42],
    sources: [gbif(5299454), wiki('Tulipa_greigii')],
    en: {
      name: 'Greig’s tulip', short: 'Greig’s tulip', range: 'Uzbekistan, Kazakhstan, Kyrgyzstan, Tajikistan, Iran',
      text: 'A wild tulip of Central Asia. Its grey-green leaves carry dark purple stripes, which few other tulips have.',
      size: '20–30 cm tall, flower up to 10 cm wide',
      story: 'Eduard Regel described it in 1873 from plants found in Turkestan. Gardeners have bred it ever since: ‘Red Riding Hood’ and ‘Toronto’ are among its cultivars. It appeared on a Soviet postage stamp in 1960.',
    },
    uz: {
      name: 'Greyg lolasi', short: 'Greyg lolasi', range: 'O‘zbekiston, Qozog‘iston, Qirg‘iziston, Tojikiston, Eron',
      text: 'O‘zimizning yovvoyi lolamiz. Kulrang-yashil barglarida to‘q binafsha chiziqlar bor, bunday lola kam.',
      size: 'Bo‘yi 20–30 sm, guli 10 sm gacha',
      story: 'Uni 1873-yilda Eduard Regel Turkistonda topilgan o‘simliklar asosida tasvirlagan. O‘shandan beri bog‘bonlar undan yangi navlar olib keladi, masalan “Red Riding Hood” va “Toronto”. 1960-yilda sovet pochta markasida ham chiqqan.',
    },
  },
  {
    id: 'camellia', latin: 'Camellia ‘Middlemist’s Red’', family: 'Theaceae', status: 'CV', named: null,
    field: '#5b1230', ink: '#ffeaf0', view: [0.12, 0.3],
    sources: [['In Pure Spirit', 'https://inpurespirit.com/1736/middlemists-red-rescued-by-chiswick-house-restoration/'], ['House Digest', 'https://www.housedigest.com/1977078/rare-flower-middlemist-red-camellia']],
    en: {
      name: 'Middlemist’s Red camellia', short: 'Middlemist camellia', range: 'Brought from China to London in 1804',
      text: 'Often called the rarest flower in the world. The name says red, but the petals are deep pink.',
      size: null,
      story: 'John Middlemist, a nurseryman from Shepherd’s Bush, brought it to Britain in 1804. Usually only two plants are mentioned: one in the conservatory of Chiswick House in London and one in New Zealand. The London plant flowered again in the restored conservatory in March 2010.',
    },
    uz: {
      name: 'Middlemist kameliyasi', short: 'Kameliya', range: '1804-yilda Xitoydan Londonga keltirilgan',
      text: 'Ko‘pincha dunyodagi eng noyob gul deb aytiladi. Nomi “qizil”, lekin gulbarglari to‘q pushti.',
      size: null,
      story: 'Uni Britaniyaga 1804-yilda Shepherd’s Bushlik ko‘chatchi Jon Middlemist olib kelgan. Odatda faqat ikkita tupi tilga olinadi: biri Londondagi Chiswick House issiqxonasida, biri Yangi Zelandiyada. Londondagisi ta’mirlangan issiqxonada 2010-yil martda yana gullagan.',
    },
  },
  {
    id: 'poppy', latin: 'Meconopsis baileyi', family: 'Papaveraceae', status: 'NE', named: 'Prain, 1915',
    field: '#f5cf4a', ink: '#2c2204', view: [0.3, 0.2],
    sources: [gbif(3601171), wiki('Meconopsis_betonicifolia'), ['Royal Botanic Garden Edinburgh', 'https://journals.rbge.org.uk/rbgesib/article/download/193/163']],
    en: {
      name: 'Himalayan blue poppy', short: 'Blue poppy', range: 'Tibet, Myanmar, eastern Himalaya',
      text: 'A true sky-blue flower with a ring of golden stamens. It needs cool, moist air to grow well.',
      size: null,
      story: 'Frederick Bailey found it in Tibet in 1913 and David Prain named it after him two years later. Frank Kingdon-Ward found it again on his 1924 expedition. Many plants flower only in their second or third year.',
    },
    uz: {
      name: 'Himolay ko‘k ko‘knorisi', short: 'Ko‘k ko‘knori', range: 'Tibet, Myanma, Sharqiy Himolay',
      text: 'Haqiqiy osmonrang gul, o‘rtasida oltin rang changchilar halqasi bor. Salqin va nam havoda yaxshi o‘sadi.',
      size: null,
      story: 'Uni 1913-yilda Tibetda Frederik Beyli topgan, ikki yildan keyin Devid Preyn unga Beyli nomini bergan. Frenk Kingdon-Uord 1924-yilgi ekspeditsiyasida gulni qayta topgan. Ko‘p tuplari faqat ikkinchi yoki uchinchi yili gullaydi.',
    },
  },
  {
    id: 'jade', latin: 'Strongylodon macrobotrys', family: 'Fabaceae', status: 'NE', named: 'A.Gray, 1854',
    field: '#3b1338', ink: '#f9e8f6', view: [0.35, 0.02],
    sources: [gbif(2981499), ['Kew, Plants of the World', 'https://powo.science.kew.org/taxon/519595-1/general-information'], ['Royal Botanic Garden Edinburgh', 'https://stories.rbge.org.uk/archives/11024']],
    en: {
      name: 'Jade vine', short: 'Jade vine', range: 'Philippines: Luzon, Mindoro, Catanduanes',
      text: 'Turquoise, claw-shaped flowers hang in long curtains from a climbing vine of the bean family.',
      size: 'Flower clusters up to 3 m long',
      story: 'Bats pollinate it. A bat hangs upside down to drink the nectar, and the flower brushes pollen onto its head. Kew warns that the loss of Philippine rainforest threatens the vine in the wild.',
    },
    uz: {
      name: 'Nefrit liana', short: 'Nefrit liana', range: 'Filippin: Luson, Mindoro, Katanduanes orollari',
      text: 'Tirnoqqa o‘xshash feruza gullari uzun parda bo‘lib osilib turadi. O‘zi loviyadoshlar oilasidan.',
      size: 'Gul shingillari 3 m gacha',
      story: 'Uni ko‘rshapalaklar changlatadi. Ko‘rshapalak nektar ichish uchun boshi bilan pastga osiladi, gul esa uning boshiga chang surtib qo‘yadi. Kyu botanika bog‘i Filippin o‘rmonlari kesilishi uning tabiatdagi hayotiga xavf solayotganini aytadi.',
    },
  },
  {
    id: 'orchid', latin: 'Dendrophylax lindenii', family: 'Orchidaceae', status: 'CR', named: 'Rolfe, 1888',
    field: '#2c5140', ink: '#eef8ea', view: [0.3, 0.12],
    sources: [gbif(5314418), ['Scientific Reports, 2019', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6731287/'], wiki('Dendrophylax_lindenii')],
    en: {
      name: 'Ghost orchid', short: 'Ghost orchid', range: 'Florida, Cuba, Bahamas',
      text: 'It has no leaves. Green roots spread over the bark and do the photosynthesis, so the white flower seems to float.',
      size: null,
      story: 'For years people believed that one giant moth pollinated it. In 2019 researchers with camera traps in a Florida swamp showed that several hawk moths visit the flower. Plants taken from the wild usually die within a year.',
    },
    uz: {
      name: 'Arvoh orxideya', short: 'Arvoh orxideya', range: 'Florida, Kuba, Bagama orollari',
      text: 'Bargi yo‘q. Fotosintezni po‘stloqqa yoyilgan yashil ildizlari qiladi, shuning uchun oq gul havoda turgandek ko‘rinadi.',
      size: null,
      story: 'Uzoq vaqt uni bitta ulkan kapalak changlatadi deb o‘ylashgan. 2019-yilda olimlar Florida botqog‘iga kameralar qo‘yib, gulga bir necha xil arvohkapalak kelishini ko‘rsatishdi. Tabiatdan olib ketilgan tuplar odatda bir yil ichida nobud bo‘ladi.',
    },
  },
  {
    id: 'bat', latin: 'Tacca chantrieri', family: 'Dioscoreaceae', status: 'NE', named: 'André, 1901',
    field: '#eea9bd', ink: '#33101f', view: [0.22, 0.16],
    sources: [gbif(2755905), ['American Journal of Botany, 2005', 'https://barrett.eeb.utoronto.ca/files/2020/06/AJB92_517.pdf'], wiki('Tacca_chantrieri')],
    en: {
      name: 'Black bat flower', short: 'Bat flower', range: 'From Assam and southern China to Malaysia',
      text: 'The dark “wings” are bracts, not petals. The long threads around them look like whiskers.',
      size: '50–100 cm tall, whiskers 20–25 cm',
      story: 'It looks like a trap for flies that love rotting things, so botanists expected flies to pollinate it. A 2005 study found few visitors: the flowers mostly pollinate themselves, some before they even open.',
    },
    uz: {
      name: 'Ko‘rshapalak guli', short: 'Ko‘rshapalak guli', range: 'Assam va Janubiy Xitoydan Malayziyagacha',
      text: 'Qoramtir “qanotlari” gulbarg emas, gulyonbarg. Atrofidagi uzun iplar esa mo‘ylovga o‘xshaydi.',
      size: 'Bo‘yi 50–100 sm, “mo‘ylovi” 20–25 sm',
      story: 'Ko‘rinishi chirigan narsani yaxshi ko‘radigan pashshalarga tuzoqdek, shuning uchun uni pashshalar changlatadi deb kutishgan. 2005-yilgi tadqiqotda esa mehmonlar kam chiqqan: gul asosan o‘zini o‘zi changlatadi, ba’zan hali ochilmasdan.',
    },
  },
  {
    id: 'echeveria', latin: 'Echeveria laui', family: 'Crassulaceae', status: 'NE', named: 'Moran & J.Meyrán, 1976',
    field: '#c65a38', ink: '#fff1ea', view: [0.4, 0.62],
    sources: [gbif(4200940), ['Royal Horticultural Society', 'https://www.rhs.org.uk/Plants/200188/wd/Details'], wiki('Echeveria_laui')],
    en: {
      name: 'Laui echeveria', short: 'Laui echeveria', range: 'Oaxaca, Mexico',
      text: 'A slow-growing rosette of thick leaves under a white, powdery wax. One touch rubs the powder off.',
      size: 'Rosette up to 15 cm wide',
      story: 'It grows on rocky slopes in a single Mexican state. The genus is named after Atanasio Echeverría y Godoy, a botanical artist who worked on the Flora Mexicana.',
    },
    uz: {
      name: 'Laui echeveriyasi', short: 'Echeveriya', range: 'Oaxaka shtati, Meksika',
      text: 'Sekin o‘sadigan, qalin bargli to‘pgul. Barglari ustida oq mum kukuni bor, qo‘l tegsa ko‘chib ketadi.',
      size: 'To‘pguli 15 sm gacha',
      story: 'Meksikaning bitta shtatidagi toshloq yonbag‘irlarda o‘sadi. Turkumga “Flora Mexicana” uchun rasm chizgan botanik rassom Atanasio Echeverria nomi berilgan.',
    },
  },
  {
    id: 'barrel', latin: 'Kroenleinia grusonii', family: 'Cactaceae', status: 'EN', named: 'Lodé, 2014',
    field: '#7cc4c1', ink: '#0c2c2e', view: [0.4, 0.5],
    sources: [gbif(7280494), wiki('Kroenleinia_grusonii'), ['Utrecht Botanic Gardens', 'https://www.botanischetuinen.nl/en/plant_en/1562/golden-barrel-cactus']],
    en: {
      name: 'Golden barrel cactus', short: 'Golden barrel', range: 'East-central Mexico',
      text: 'Common in homes, endangered in nature. Yellow flowers open in a ring around the woolly crown.',
      size: '40–80 cm wide, over 1 m tall with age',
      story: 'A dam near Zimapán flooded much of its known habitat, and botanists moved plants out before the water rose. Old plants have 21 to 35 ribs. Each flower lasts about three days.',
    },
    uz: {
      name: 'Oltin bochka kaktus', short: 'Oltin kaktus', range: 'Meksikaning sharqiy-markaziy qismi',
      text: 'Uylarda ko‘p, tabiatda esa yo‘qolib ketish xavfi ostida. Sariq gullari momiq tepasida halqa bo‘lib ochiladi.',
      size: 'Eni 40–80 sm, qarigani 1 m dan baland',
      story: 'Simapan yaqinidagi to‘g‘on u o‘sadigan joylarning katta qismini suv ostida qoldirgan, botaniklar suv ko‘tarilishidan oldin tuplarni ko‘chirib olishgan. Katta kaktusda 21–35 ta qirra bo‘ladi. Har bir guli uch kuncha turadi.',
    },
  },
  {
    id: 'rafflesia', latin: 'Rafflesia arnoldii', family: 'Rafflesiaceae', status: 'NE', named: 'R.Br., 1821',
    field: '#0f4b4e', ink: '#e9f7f2', view: [0.3, 0.62],
    sources: [gbif(7279683), ['Kew, Plants of the World', 'https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:316069-1/general-information'], wiki('Rafflesia_arnoldii')],
    en: {
      name: 'Rafflesia', short: 'Rafflesia', range: 'Rainforests of Sumatra and Borneo',
      text: 'The largest single flower on Earth. It has no leaves and no roots, and it smells of rotting flesh.',
      size: 'Flower about 1 m wide',
      story: 'It is a parasite: it lives inside a tropical vine and shows itself only when it flowers. The British surgeon Joseph Arnold collected it in 1818, and in 1993 Indonesia made it the national rare flower.',
    },
    uz: {
      name: 'Raffleziya', short: 'Raffleziya', range: 'Sumatra va Borneo o‘rmonlari',
      text: 'Yer yuzidagi eng katta yakka gul. Bargi ham, ildizi ham yo‘q, chirigan go‘sht hidini taratadi.',
      size: 'Guli taxminan 1 m',
      story: 'U tekinxo‘r: tropik liananing ichida yashaydi va faqat gullaganda ko‘rinadi. 1818-yilda uni ingliz jarrohi Jozef Arnold yig‘ib olgan, 1993-yilda esa Indoneziya uni milliy noyob gul deb e’lon qilgan.',
    },
  },
  {
    id: 'titan', latin: 'Amorphophallus titanum', family: 'Araceae', status: 'EN', named: 'Beccari, 1879',
    field: '#cfe07f', ink: '#2b1020', view: [0.3, 0.3],
    sources: [gbif(2871508), ['Royal Botanic Garden Edinburgh', 'https://www.rbge.org.uk/collections/amorphophallus-titanum/faqs-on-amorphophallus-titanum/'], ['Guinness World Records', 'https://www.guinnessworldrecords.com/news/2018/10/whats-that-blooming-stench-worlds-tallest-and-smelliest-flower-wows-visito-543806']],
    en: {
      name: 'Titan arum', short: 'Titan arum', range: 'Rainforests of Sumatra',
      text: 'The largest unbranched flower cluster in the world. The true flowers are tiny and hide at the foot of the spike.',
      size: 'Can pass 3 m in height',
      story: 'The spike warms up while it blooms, which helps its smell of rotting flesh travel. The first bloom in cultivation opened at Kew on 22 June 1889. A bloom at Kew in 2018 stood just over 3 m tall.',
    },
    uz: {
      name: 'Titan arum', short: 'Titan arum', range: 'Sumatra o‘rmonlari',
      text: 'Dunyodagi eng katta shoxlanmagan to‘pgul. Asl gullari juda mayda, ustunning tagida yashirinib turadi.',
      size: 'Bo‘yi 3 m dan oshishi mumkin',
      story: 'Gullaganda ustuni qiziydi va chirigan go‘sht hidi uzoqqa tarqaladi. Bog‘da birinchi marta 1889-yil 22-iyunda Londondagi Kyu bog‘ida ochilgan. 2018-yilda o‘sha yerda bo‘yi 3 m dan sal oshgan guli ochilgan.',
    },
  },
  {
    id: 'cosmos', latin: 'Cosmos atrosanguineus', family: 'Asteraceae', status: 'NE', named: 'Voss, 1894',
    field: '#c9b6ec', ink: '#24102f', view: [0.2, 0.28],
    sources: [gbif(3098976), ['Cambridge University Botanic Garden', 'https://www.botanic.cam.ac.uk/the-garden/plant-list/cosmos-atrosanguineus'], wiki('Cosmos_atrosanguineus')],
    en: {
      name: 'Chocolate cosmos', short: 'Chocolate cosmos', range: 'Guanajuato, Querétaro and San Luis Potosí, Mexico',
      text: 'Velvety, dark maroon flowers that smell faintly of chocolate, strongest towards the end of the day.',
      size: '40–60 cm tall, flower 3–4.5 cm wide',
      story: 'Many websites still say it is extinct in the wild. It is not: Mexican botanists found it growing in pine and oak forests of three states, at about 1,800 to 2,450 m.',
    },
    uz: {
      name: 'Shokolad kosmosi', short: 'Shokolad kosmosi', range: 'Guanaxuato, Keretaro va San-Luis-Potosi, Meksika',
      text: 'Baxmaldek to‘q qizil gullaridan yengil shokolad hidi keladi, kechga yaqin u kuchayadi.',
      size: 'Bo‘yi 40–60 sm, guli 3–4,5 sm',
      story: 'Ko‘p saytlar uni tabiatda yo‘qolib ketgan deb yozadi. Bu noto‘g‘ri: meksikalik botaniklar uni uch shtatdagi qarag‘ay va eman o‘rmonlarida, 1800–2450 m balandlikda topishgan.',
    },
  },
  {
    id: 'lithops', latin: 'Lithops optica', family: 'Aizoaceae', status: 'CR', named: 'N.E.Br., 1922',
    field: '#2f57a6', ink: '#f2f6ff', view: [0.35, 0.68],
    sources: [gbif(5554149), ['LLIFLE', 'https://llifle.com/Encyclopedia/SUCCULENTS/Family/Aizoaceae/13175/Lithops_optica'], wiki('Lithops_optica')],
    en: {
      name: 'Living stones', short: 'Living stones', range: 'Coast around Lüderitz, Namibia',
      text: 'Each plant is two thick leaves that pass for pebbles. A clear window on top lets light inside.',
      size: 'Leaf pair up to 15 mm, flower 12–25 mm',
      story: '“Optica” means eye-like and refers to those windows. A white flower pushes out of the slit between the leaves, and every year a new pair replaces the old one. Habitat loss has made it critically endangered.',
    },
    uz: {
      name: 'Tirik toshlar', short: 'Tirik toshlar', range: 'Lyuderits atrofidagi sohil, Namibiya',
      text: 'Har bir tupi toshga o‘xshagan ikkita qalin bargdan iborat. Tepasidagi shaffof “deraza” ichiga nur o‘tkazadi.',
      size: 'Barg jufti 15 mm gacha, guli 12–25 mm',
      story: '“Optica” ko‘zga o‘xshash degani, shu “derazalar”ga ishora. Oq guli ikki barg orasidagi yoriqdan chiqadi, har yili eski juft o‘rnini yangisi egallaydi. O‘sadigan joyi yo‘qolib borayotgani uchun turga jiddiy xavf bor.',
    },
  },
];
