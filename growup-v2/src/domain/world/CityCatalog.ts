export interface CityDefinition {
  readonly id: string
  readonly name: string
  readonly historicalName?: string
  readonly countryId: string
  readonly minimumYear: number
  readonly maximumYear: number
  readonly populationWeight: number
  readonly costOfLiving: number
  readonly opportunity: number
  readonly description: string
}

const CURRENT_YEAR = 2100

/**
 * Curated, offline city catalog. Population weights are gameplay weights, not
 * live census figures. Historical bounds prevent anachronistic birthplaces.
 */
export const CITY_CATALOG: readonly CityDefinition[] = [
  { id: 'generic_camp', name: 'Acampamento do Grande Vale', countryId: 'generic', minimumYear: -100000, maximumYear: -3000, populationWeight: 10, costOfLiving: 20, opportunity: 25, description: 'Um pequeno clã entre rios, caça e rotas sazonais.' },
  { id: 'memphis', name: 'Mênfis', countryId: 'egypt', minimumYear: -3000, maximumYear: 700, populationWeight: 8, costOfLiving: 48, opportunity: 72, description: 'Centro político, religioso e comercial às margens do Nilo.' },
  { id: 'alexandria', name: 'Alexandria', countryId: 'egypt', minimumYear: -331, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 58, opportunity: 82, description: 'Porto cosmopolita ligado ao comércio e ao conhecimento.' },
  { id: 'rome', name: 'Roma', countryId: 'rome', minimumYear: -753, maximumYear: 500, populationWeight: 12, costOfLiving: 68, opportunity: 88, description: 'O coração urbano de uma potência do Mediterrâneo.' },
  { id: 'athens', name: 'Atenas', countryId: 'greece', minimumYear: -1200, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 60, opportunity: 82, description: 'Cidade de comércio, artes, política e filosofia.' },
  { id: 'sparta', name: 'Esparta', countryId: 'greece', minimumYear: -900, maximumYear: 396, populationWeight: 5, costOfLiving: 42, opportunity: 55, description: 'Comunidade militarizada do Peloponeso.' },
  { id: 'persepolis', name: 'Persépolis', countryId: 'persia', minimumYear: -518, maximumYear: -330, populationWeight: 6, costOfLiving: 64, opportunity: 75, description: 'Capital cerimonial de um vasto império.' },
  { id: 'isfahan', name: 'Isfahan', countryId: 'persia', minimumYear: 600, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 53, opportunity: 69, description: 'Encontro de rotas, artesãos e culturas.' },
  { id: 'chang_an', name: "Chang'an", historicalName: "Chang'an", countryId: 'china', minimumYear: -200, maximumYear: 904, populationWeight: 11, costOfLiving: 62, opportunity: 88, description: 'Capital imperial e ponto oriental da Rota da Seda.' },
  { id: 'beijing', name: 'Pequim', countryId: 'china', minimumYear: 1153, maximumYear: CURRENT_YEAR, populationWeight: 13, costOfLiving: 70, opportunity: 90, description: 'Centro político, administrativo e cultural.' },
  { id: 'shanghai', name: 'Xangai', countryId: 'china', minimumYear: 1291, maximumYear: CURRENT_YEAR, populationWeight: 14, costOfLiving: 76, opportunity: 94, description: 'Grande porto comercial e metrópole internacional.' },
  { id: 'london', name: 'Londres', countryId: 'england', minimumYear: 43, maximumYear: 1706, populationWeight: 13, costOfLiving: 79, opportunity: 94, description: 'Capital em crescimento, marcada por comércio e poder.' },
  { id: 'york', name: 'York', countryId: 'england', minimumYear: 71, maximumYear: 1706, populationWeight: 7, costOfLiving: 55, opportunity: 67, description: 'Cidade murada, mercado regional e centro religioso.' },
  { id: 'london_uk', name: 'Londres', countryId: 'uk', minimumYear: 1707, maximumYear: CURRENT_YEAR, populationWeight: 15, costOfLiving: 88, opportunity: 96, description: 'Metrópole global de política, cultura e negócios.' },
  { id: 'manchester', name: 'Manchester', countryId: 'uk', minimumYear: 1750, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 65, opportunity: 84, description: 'Cidade industrial, universitária e esportiva.' },
  { id: 'edinburgh', name: 'Edimburgo', countryId: 'uk', minimumYear: 600, maximumYear: CURRENT_YEAR, populationWeight: 7, costOfLiving: 69, opportunity: 78, description: 'Capital histórica de ciência, cultura e administração.' },
  { id: 'paris', name: 'Paris', countryId: 'france', minimumYear: -250, maximumYear: CURRENT_YEAR, populationWeight: 15, costOfLiving: 86, opportunity: 95, description: 'Centro de arte, política, revoluções e oportunidades.' },
  { id: 'marseille', name: 'Marselha', countryId: 'france', minimumYear: -600, maximumYear: CURRENT_YEAR, populationWeight: 9, costOfLiving: 65, opportunity: 78, description: 'Porto mediterrâneo multicultural e comercial.' },
  { id: 'berlin', name: 'Berlim', countryId: 'germany', minimumYear: 1237, maximumYear: CURRENT_YEAR, populationWeight: 13, costOfLiving: 73, opportunity: 91, description: 'Capital marcada por política, indústria e reinvenção.' },
  { id: 'hamburg', name: 'Hamburgo', countryId: 'germany', minimumYear: 808, maximumYear: CURRENT_YEAR, populationWeight: 9, costOfLiving: 71, opportunity: 84, description: 'Porto mercantil conectado ao norte europeu.' },
  { id: 'munich', name: 'Munique', countryId: 'germany', minimumYear: 1158, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 81, opportunity: 89, description: 'Centro cultural, industrial e científico do sul.' },
  { id: 'rome_it', name: 'Roma', countryId: 'italy', minimumYear: 500, maximumYear: CURRENT_YEAR, populationWeight: 12, costOfLiving: 71, opportunity: 86, description: 'Capital de política, religião, patrimônio e turismo.' },
  { id: 'florence', name: 'Florença', countryId: 'italy', minimumYear: -59, maximumYear: CURRENT_YEAR, populationWeight: 7, costOfLiving: 66, opportunity: 79, description: 'Cidade de artes, oficinas, bancos e ideias.' },
  { id: 'milan', name: 'Milão', countryId: 'italy', minimumYear: -400, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 82, opportunity: 93, description: 'Centro financeiro, industrial e criativo.' },
  { id: 'madrid', name: 'Madri', countryId: 'spain', minimumYear: 860, maximumYear: CURRENT_YEAR, populationWeight: 13, costOfLiving: 72, opportunity: 89, description: 'Capital política e cultural no centro da península.' },
  { id: 'barcelona', name: 'Barcelona', countryId: 'spain', minimumYear: -15, maximumYear: CURRENT_YEAR, populationWeight: 11, costOfLiving: 76, opportunity: 88, description: 'Porto mediterrâneo de comércio, indústria e arte.' },
  { id: 'seville', name: 'Sevilha', countryId: 'spain', minimumYear: -200, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 59, opportunity: 76, description: 'Porta de rotas atlânticas e tradições locais.' },
  { id: 'lisbon', name: 'Lisboa', countryId: 'portugal', minimumYear: -1200, maximumYear: CURRENT_YEAR, populationWeight: 12, costOfLiving: 70, opportunity: 86, description: 'Capital portuária voltada para o Atlântico.' },
  { id: 'porto', name: 'Porto', countryId: 'portugal', minimumYear: 200, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 61, opportunity: 76, description: 'Cidade mercantil nas margens do Douro.' },
  { id: 'amsterdam', name: 'Amsterdã', countryId: 'netherlands', minimumYear: 1275, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 84, opportunity: 91, description: 'Canais, comércio internacional, arte e inovação.' },
  { id: 'rotterdam', name: 'Roterdã', countryId: 'netherlands', minimumYear: 1270, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 72, opportunity: 86, description: 'Porto de trabalho, migração e reconstrução.' },
  { id: 'rio_de_janeiro', name: 'Rio de Janeiro', countryId: 'brazil', minimumYear: 1565, maximumYear: CURRENT_YEAR, populationWeight: 13, costOfLiving: 70, opportunity: 84, description: 'Cidade costeira de cultura, contrastes e oportunidades.' },
  { id: 'salvador', name: 'Salvador', countryId: 'brazil', minimumYear: 1549, maximumYear: CURRENT_YEAR, populationWeight: 9, costOfLiving: 58, opportunity: 72, description: 'Capital histórica atlântica, afro-brasileira e portuária.' },
  { id: 'recife', name: 'Recife', countryId: 'brazil', minimumYear: 1537, maximumYear: CURRENT_YEAR, populationWeight: 9, costOfLiving: 57, opportunity: 77, description: 'Cidade de rios, comércio, tecnologia e cultura.' },
  { id: 'sao_paulo', name: 'São Paulo', countryId: 'brazil', minimumYear: 1554, maximumYear: CURRENT_YEAR, populationWeight: 16, costOfLiving: 78, opportunity: 96, description: 'Grande centro econômico, migratório e cultural.' },
  { id: 'manaus', name: 'Manaus', countryId: 'brazil', minimumYear: 1669, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 62, opportunity: 75, description: 'Metrópole amazônica entre rios, indústria e floresta.' },
  { id: 'brasilia', name: 'Brasília', countryId: 'brazil', minimumYear: 1960, maximumYear: CURRENT_YEAR, populationWeight: 9, costOfLiving: 72, opportunity: 87, description: 'Capital planejada e centro da administração nacional.' },
  { id: 'new_york', name: 'Nova York', countryId: 'usa', minimumYear: 1664, maximumYear: CURRENT_YEAR, populationWeight: 16, costOfLiving: 94, opportunity: 98, description: 'Metrópole de imigração, finanças, mídia e artes.' },
  { id: 'boston', name: 'Boston', countryId: 'usa', minimumYear: 1630, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 87, opportunity: 92, description: 'Cidade portuária, universitária e tecnológica.' },
  { id: 'chicago', name: 'Chicago', countryId: 'usa', minimumYear: 1833, maximumYear: CURRENT_YEAR, populationWeight: 12, costOfLiving: 73, opportunity: 90, description: 'Centro industrial, ferroviário e cultural.' },
  { id: 'los_angeles', name: 'Los Angeles', countryId: 'usa', minimumYear: 1781, maximumYear: CURRENT_YEAR, populationWeight: 14, costOfLiving: 91, opportunity: 95, description: 'Metrópole de entretenimento, tecnologia e imigração.' },
  { id: 'moscow', name: 'Moscou', countryId: 'russia', minimumYear: 1147, maximumYear: CURRENT_YEAR, populationWeight: 15, costOfLiving: 75, opportunity: 92, description: 'Centro político e econômico de longa história.' },
  { id: 'st_petersburg', name: 'São Petersburgo', countryId: 'russia', minimumYear: 1703, maximumYear: CURRENT_YEAR, populationWeight: 11, costOfLiving: 70, opportunity: 84, description: 'Cidade imperial de cultura, porto e indústria.' },
  { id: 'moscow_ussr', name: 'Moscou', countryId: 'ussr', minimumYear: 1922, maximumYear: 1991, populationWeight: 14, costOfLiving: 62, opportunity: 90, description: 'Capital soviética e centro da mobilização nacional.' },
  { id: 'leningrad', name: 'Leningrado', countryId: 'ussr', minimumYear: 1924, maximumYear: 1991, populationWeight: 10, costOfLiving: 59, opportunity: 82, description: 'Grande cidade industrial e cultural do Báltico.' },
  { id: 'tokyo', name: 'Tóquio', historicalName: 'Edo', countryId: 'japan', minimumYear: 1457, maximumYear: CURRENT_YEAR, populationWeight: 16, costOfLiving: 86, opportunity: 96, description: 'Uma das maiores concentrações urbanas do mundo.' },
  { id: 'kyoto', name: 'Quioto', countryId: 'japan', minimumYear: 794, maximumYear: CURRENT_YEAR, populationWeight: 9, costOfLiving: 68, opportunity: 80, description: 'Antiga capital de cultura, artes e tradições.' },
  { id: 'osaka', name: 'Osaka', countryId: 'japan', minimumYear: 400, maximumYear: CURRENT_YEAR, populationWeight: 12, costOfLiving: 72, opportunity: 90, description: 'Centro mercantil, industrial e gastronômico.' },
  { id: 'toronto', name: 'Toronto', countryId: 'canada', minimumYear: 1793, maximumYear: CURRENT_YEAR, populationWeight: 13, costOfLiving: 85, opportunity: 93, description: 'Metrópole diversa de finanças, cultura e tecnologia.' },
  { id: 'montreal', name: 'Montreal', countryId: 'canada', minimumYear: 1642, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 70, opportunity: 86, description: 'Cidade bilíngue de arte, indústria e universidades.' },
  { id: 'sydney', name: 'Sydney', countryId: 'australia', minimumYear: 1788, maximumYear: CURRENT_YEAR, populationWeight: 13, costOfLiving: 88, opportunity: 92, description: 'Metrópole portuária de serviços e vida costeira.' },
  { id: 'melbourne', name: 'Melbourne', countryId: 'australia', minimumYear: 1835, maximumYear: CURRENT_YEAR, populationWeight: 12, costOfLiving: 84, opportunity: 91, description: 'Centro cultural, universitário e esportivo.' },
  { id: 'mexico_city', name: 'Cidade do México', countryId: 'mexico', minimumYear: 1521, maximumYear: CURRENT_YEAR, populationWeight: 15, costOfLiving: 66, opportunity: 91, description: 'Capital construída sobre séculos de história urbana.' },
  { id: 'guadalajara', name: 'Guadalajara', countryId: 'mexico', minimumYear: 1542, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 58, opportunity: 83, description: 'Centro cultural, industrial e tecnológico do oeste.' },
  { id: 'buenos_aires', name: 'Buenos Aires', countryId: 'argentina', minimumYear: 1580, maximumYear: CURRENT_YEAR, populationWeight: 14, costOfLiving: 63, opportunity: 89, description: 'Capital portuária de cultura, política e comércio.' },
  { id: 'cordoba', name: 'Córdoba', countryId: 'argentina', minimumYear: 1573, maximumYear: CURRENT_YEAR, populationWeight: 8, costOfLiving: 52, opportunity: 76, description: 'Cidade universitária e industrial no interior.' },
  { id: 'delhi', name: 'Délhi', countryId: 'india', minimumYear: 1052, maximumYear: CURRENT_YEAR, populationWeight: 15, costOfLiving: 59, opportunity: 91, description: 'Capital de muitas camadas históricas e culturais.' },
  { id: 'mumbai', name: 'Mumbai', historicalName: 'Bombaim', countryId: 'india', minimumYear: 1534, maximumYear: CURRENT_YEAR, populationWeight: 16, costOfLiving: 72, opportunity: 95, description: 'Porto, finanças, cinema e intensa vida urbana.' },
  { id: 'cape_town', name: 'Cidade do Cabo', countryId: 'south_africa', minimumYear: 1652, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 67, opportunity: 83, description: 'Cidade portuária entre montanhas e oceanos.' },
  { id: 'johannesburg', name: 'Joanesburgo', countryId: 'south_africa', minimumYear: 1886, maximumYear: CURRENT_YEAR, populationWeight: 12, costOfLiving: 64, opportunity: 88, description: 'Centro econômico construído pela mineração e migração.' },
  { id: 'seoul', name: 'Seul', countryId: 'south_korea', minimumYear: -18, maximumYear: CURRENT_YEAR, populationWeight: 15, costOfLiving: 82, opportunity: 96, description: 'Capital de tecnologia, cultura e ritmo acelerado.' },
  { id: 'stockholm', name: 'Estocolmo', countryId: 'sweden', minimumYear: 1252, maximumYear: CURRENT_YEAR, populationWeight: 10, costOfLiving: 82, opportunity: 90, description: 'Capital insular de serviços, indústria e inovação.' },
  { id: 'oslo', name: 'Oslo', countryId: 'norway', minimumYear: 1048, maximumYear: CURRENT_YEAR, populationWeight: 9, costOfLiving: 91, opportunity: 91, description: 'Capital costeira de comércio e alta qualidade de vida.' },
  { id: 'warsaw', name: 'Varsóvia', countryId: 'poland', minimumYear: 1300, maximumYear: CURRENT_YEAR, populationWeight: 11, costOfLiving: 62, opportunity: 86, description: 'Capital reconstruída, ligada à política e aos serviços.' },
  { id: 'istanbul', name: 'Istambul', historicalName: 'Constantinopla', countryId: 'turkey', minimumYear: -660, maximumYear: CURRENT_YEAR, populationWeight: 15, costOfLiving: 65, opportunity: 91, description: 'Cidade entre continentes, impérios e mercados.' },
]

export function cityNameAt(city: CityDefinition, year: number): string {
  if (!city.historicalName) return city.name
  if (city.id === 'tokyo' && year < 1868) return city.historicalName
  if (city.id === 'mumbai' && year < 1995) return city.historicalName
  if (city.id === 'istanbul' && year < 1930) return city.historicalName
  return city.name
}

export function citiesFor(countryId: string, year: number): CityDefinition[] {
  const curated = CITY_CATALOG.filter(city => city.countryId === countryId && year >= city.minimumYear && year <= city.maximumYear)
  return curated.length ? curated : [regionalBirthplace(countryId)]
}

export function findCity(cityId?: string): CityDefinition | undefined {
  if (!cityId) return undefined
  const curated = CITY_CATALOG.find(city => city.id === cityId)
  if (curated) return curated
  return cityId.startsWith('regional_') ? regionalBirthplace(cityId.slice('regional_'.length)) : undefined
}

export function pickWeightedCity(countryId: string, year: number, random: () => number = Math.random): CityDefinition | undefined {
  const cities = citiesFor(countryId, year)
  if (!cities.length) return undefined
  const total = cities.reduce((sum, city) => sum + city.populationWeight, 0)
  let cursor = random() * total
  for (const city of cities) {
    cursor -= city.populationWeight
    if (cursor <= 0) return city
  }
  return cities[cities.length - 1]
}

/**
 * Some playable countries predate the founding of every curated city in the
 * catalog. A regional birthplace keeps location data valid without inventing
 * an anachronistic modern city. It is only offered when no curated city exists.
 */
function regionalBirthplace(countryId: string): CityDefinition {
  return {
    id: `regional_${countryId}`,
    name: countryId === 'generic' ? 'Território do clã' : 'Região histórica',
    countryId,
    minimumYear: -100_000,
    maximumYear: CURRENT_YEAR,
    populationWeight: 1,
    costOfLiving: 50,
    opportunity: 50,
    description: 'Origem regional compatível com o país e o período histórico.',
  }
}
