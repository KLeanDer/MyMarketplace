import { BrandData } from '../_definitions';

export const brandsData: BrandData[] = [
  // --- Базові (Електроніка, Мода, Побут) ---
  { name: 'Apple', slug: 'apple', keywords: 'iphone macbook ipad airpods епл' },
  { name: 'Samsung', slug: 'samsung', keywords: 'galaxy note s-series a-series самсунг' },
  { name: 'Xiaomi', slug: 'xiaomi', keywords: 'mi redmi poco ксяомі сяомі' },
  { name: 'Huawei', slug: 'huawei', keywords: 'p-series matebook хуавей' },
  { name: 'Dell', slug: 'dell', keywords: 'latitude xps inspiron дел' },
  { name: 'HP', slug: 'hp', keywords: 'pavilion probook' },
  { name: 'Acer', slug: 'acer', keywords: 'aspire nitro ейсер' },
  { name: 'Asus', slug: 'asus', keywords: 'rog tuf асус' },
  { name: 'Nike', slug: 'nike', keywords: 'air max jordan force найк' },
  { name: 'Adidas', slug: 'adidas', keywords: 'originals yeezy superstar адідас' },
  { name: 'Puma', slug: 'puma', keywords: 'suede rs-x пума' },
  { name: 'Zara', slug: 'zara', keywords: 'одяг зара' },
  { name: 'Bosch', slug: 'bosch', keywords: 'холодильник пральна машина бош' },
  { name: 'LG', slug: 'lg', keywords: 'телевізор елджі' },

  // --- Транспорт: Легкові авто (Відсортовано) ---

  // --- Найпопулярніші ---
  { name: 'Volkswagen', slug: 'volkswagen', keywords: 'vw volkswagen passat golf jetta tiguan фольцваген фольксваген' },
  { name: 'Renault', slug: 'renault', keywords: 'renault megane scenic clio duster рено' },
  { name: 'Toyota', slug: 'toyota', keywords: 'camry corolla rav4 prius тайота тойота' },
  { name: 'Skoda', slug: 'skoda', keywords: 'skoda octavia fabia superb kodiaq шкода' },
  { name: 'BMW', slug: 'bmw', keywords: 'x5 m3 m5 e39 бмв' },
  { name: 'Mercedes', slug: 'mercedes', keywords: 'amg gle c-class мерседес' },
  { name: 'Audi', slug: 'audi', keywords: 'a4 a6 q7 ауді' },
  { name: 'Hyundai', slug: 'hyundai', keywords: 'hyundai sonata tucson santa fe accent хундай хюндай' },
  { name: 'Kia', slug: 'kia', keywords: 'kia ceed rio sportage sorento кія киа кіа' },
  { name: 'Nissan', slug: 'nissan', keywords: 'nissan leaf qashqai x-trail juke нисан ніссан' },
  { name: 'Ford', slug: 'ford', keywords: 'ford focus fiesta fusion mondeo kuga форд' },
  { name: 'Peugeot', slug: 'peugeot', keywords: 'peugeot 308 3008 208 пежо' },
  { name: 'Chevrolet', slug: 'chevrolet', keywords: 'chevrolet aveo lacetti volt bolt шевроле' },
  { name: 'Daewoo', slug: 'daewoo', keywords: 'daewoo lanos nexia matiz део ланос деу' },
  { name: 'ZAZ', slug: 'zaz', keywords: 'zaz заз славута таврія' },
  { name: 'Lada', slug: 'lada', keywords: 'lada ваз vaz жигуль' },
  
  // --- Популярні ---
  { name: 'Mazda', slug: 'mazda', keywords: 'mazda 3 6 cx-5 cx-7 мазда' },
  { name: 'Mitsubishi', slug: 'mitsubishi', keywords: 'mitsubishi lancer outlander pajero мытсубыши митсубиши мітсубісі' },
  { name: 'Honda', slug: 'honda', keywords: 'honda accord civic cr-v хонда' },
  { name: 'Opel', slug: 'opel', keywords: 'opel astra vectra zafira опель' },
  { name: 'Citroën', slug: 'citroen', keywords: 'citroen c3 c4 c5 berlingo ситроен сітроен' },
  { name: 'Dacia', slug: 'dacia', keywords: 'dacia logan sandero duster дачия дача дачія' },
  { name: 'Fiat', slug: 'fiat', keywords: 'fiat 500 doblo punto фиат фіат' },
  { name: 'Suzuki', slug: 'suzuki', keywords: 'suzuki vitara grand vitara sx4 сузуки сузукі' },
  { name: 'Seat', slug: 'seat', keywords: 'seat leon ibiza сеат' },

  // --- Преміум ---
  { name: 'Lexus', slug: 'lexus', keywords: 'lexus rx lx es gs лексус' },
  { name: 'Volvo', slug: 'volvo', keywords: 'volvo s60 xc90 xc60 вольво' },
  { name: 'Land Rover', slug: 'land-rover', keywords: 'land rover range rover sport discovery ленд ровер' },
  { name: 'Porsche', slug: 'porsche', keywords: 'porsche cayenne macan 911 panamera порше порш' },
  { name: 'Infiniti', slug: 'infiniti', keywords: 'infiniti fx qx инфинити інфініті' },
  { name: 'Acura', slug: 'acura', keywords: 'acura mdx rdx акура' },
  { name: 'Jaguar', slug: 'jaguar', keywords: 'jaguar xf xj f-pace ягуар' },
  { name: 'Tesla', slug: 'tesla', keywords: 'model 3 model y model s тесла' },
  { name: 'Genesis', slug: 'genesis', keywords: 'genesis g70 g80 gv80 гінезіс гинезис генезіс' },
  
  // --- Інші (США, Азія, ніша) ---
  { name: 'Jeep', slug: 'jeep', keywords: 'jeep grand cherokee compass renegade джип' },
  { name: 'Subaru', slug: 'subaru', keywords: 'subaru forester outback impreza субару' },
  { name: 'Dodge', slug: 'dodge', keywords: 'dodge challenger charger ram додж' },
  { name: 'Chrysler', slug: 'chrysler', keywords: 'chrysler 300c voyager крайслер' },
  { name: 'Cadillac', slug: 'cadillac', keywords: 'cadillac escalade кадилак' },
  { name: 'Mini', slug: 'mini', keywords: 'mini cooper countryman міні' },
  { name: 'Smart', slug: 'smart', keywords: 'smart смарт' },
  { name: 'Alfa Romeo', slug: 'alfa-romeo', keywords: 'alfa romeo giulia stelvio альфа ромео' },
  { name: 'SsangYong', slug: 'ssangyong', keywords: 'ssangyong санг йонг' },
  { name: 'MG', slug: 'mg', keywords: 'mg' },
  { name: 'GMC', slug: 'gmc', keywords: 'gmc' },
  { name: 'Hummer', slug: 'hummer', keywords: 'hummer h1 h2 h3 хаммер' },
  { name: 'Lincoln', slug: 'lincoln', keywords: 'lincoln лінкольн' },
  { name: 'Buick', slug: 'buick', keywords: 'buick бьюік' },
  { name: 'Pontiac', slug: 'pontiac', keywords: 'pontiac понтіак' },
  { name: 'Lancia', slug: 'lancia', keywords: 'lancia ланчія' },
  { name: 'Saab', slug: 'saab', keywords: 'saab сааб' },
  { name: 'Polestar', slug: 'polestar', keywords: 'polestar полстар' },

  // --- Люкс та Екзотика ---
  { name: 'Maserati', slug: 'maserati', keywords: 'maserati ghibli levante мазераті' },
  { name: 'Bentley', slug: 'bentley', keywords: 'bentley continental flyingspur бентлі' },
  { name: 'Rolls-Royce', slug: 'rolls-royce', keywords: 'rolls-royce роллс ройс' },
  { name: 'Maybach', slug: 'maybach', keywords: 'maybach майбах' },
  { name: 'Ferrari', slug: 'ferrari', keywords: 'ferrari ферарі' },
  { name: 'Lamborghini', slug: 'lamborghini', keywords: 'lamborghini urus huracan ламборгіні' },
  { name: 'McLaren', slug: 'mclaren', keywords: 'mclaren макларен' },
  { name: 'Bugatti', slug: 'bugatti', keywords: 'bugatti chiron veyron бугатті' },
  { name: 'Lotus', slug: 'lotus', keywords: 'lotus лотус' },
  // --- Транспорт: Легкові авто (Кінець) ---
];