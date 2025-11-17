import { CategoryNode } from '../_definitions';

export const electronicsCategory: CategoryNode = {
  name: 'Електроніка',
  slug: 'electronics',
  keywords: 'електроніка, техніка, телефони, компютери, ноутбуки, побутова техніка',
  children: [
    {
      // --- L2 (Наша унікальна група) ---
      name: 'Телефони та ґаджети',
      slug: 'phones-gadgets',
      keywords: 'телефони, ґаджети, мобільні, смартфони, планшети',
      children: [
        { name: 'Смартфони', slug: 'smartphones', keywords: 'смартфон, телефон, iphone, samsung, xiaomi, android' },
        { name: 'Планшети', slug: 'tablets', keywords: 'планшет, ipad, samsung tab, apple, acer, asus' },
        { name: 'Електронні книги', slug: 'e-readers', keywords: 'електронна книга, kindle, pocketbook' },
        { name: 'Смарт-годинники та браслети', slug: 'smart-watches', keywords: 'смарт-годинник, apple watch, mi band, фітнес-браслет, трекер' },
        {
          name: 'Запчастини для телефонів',
          slug: 'phone-parts',
          keywords: 'запчастини, дисплей, екран, акумулятор, батарея, роз\'єм, кришка, корпус, камера, шлейф, динамік, мікрофон',
        },
        {
          name: 'Аксесуари для телефонів',
          slug: 'phone-accessories',
          keywords: 'аксесуари, powerbank, повербанк, зарядка, док-станція, гарнітура, навушники, чохол, кабель, карта памяті, плівка, скло, штатив, селфі-палка, vr, стабілізатор',
        },
        { name: 'Рації та стаціонарні телефони', slug: 'other-phones', keywords: 'рація, стаціонарний телефон' },
      ],
    },
    {
      // --- L2 (Наша унікальна група) ---
      name: 'Комп\'ютери та ноутбуки',
      slug: 'computers',
      keywords: 'компютер, пк, ноутбук, оргтехніка, мережеве',
      children: [
        { name: 'Ноутбуки', slug: 'laptops', keywords: 'ноутбук, macbook, asus, acer, hp, lenovo' },
        { name: 'Настільні ПК', slug: 'desktops', keywords: 'пк, компютер, системний блок, моноблок' },
        { name: 'Монітори', slug: 'monitors', keywords: 'монітор, дисплей' },
        { name: 'Комплектуючі', slug: 'components', keywords: 'комплектуючі, відеокарта, процесор, материнська плата, память, ssd, hdd, блок живлення' },
        {
          name: 'Запчастини для ноутбуків',
          slug: 'laptop-parts',
          keywords: 'запчастини, акумулятор, зарядка, матриця, клавіатура, кулер, система охолодження',
        },
        {
          name: 'Аксесуари та периферія',
          slug: 'pc-accessories',
          keywords: 'аксесуари, мишка, клавіатура, usb hub, килимок, підставка, сумка, чистячі засоби, накопичувач, флешка',
        },
        {
          name: 'Мережеве обладнання',
          slug: 'networking',
          keywords: 'роутер, маршрутизатор, комутатор, світч, адаптер, wi-fi, ретранслятор',
        },
        {
          name: 'Оргтехніка та витратники',
          slug: 'office-equipment',
          keywords: 'оргтехніка, принтер, мфу, сканер, копір, 3d принтер, ламінатор, шредер, картридж, тонер, папір',
        },
        { name: 'Сервери', slug: 'servers', keywords: 'сервер, серверне обладнання' },
      ],
    },
    {
      // --- L2 (Наша унікальна група) ---
      name: 'Побутова техніка',
      slug: 'home-appliances',
      keywords: 'побутова техніка, для дому, для кухні, клімат, догляд',
      children: [
        { name: 'Велика техніка для кухні', slug: 'large-kitchen-appliances', keywords: 'холодильник, плита, варочна поверхня, духова шафа, посудомийна машина, витяжка, морозильна камера' },
        {
          name: 'Дрібна техніка для кухні',
          slug: 'small-kitchen-appliances',
          keywords: 'мікрохвильовка, кавоварка, кавомолка, чайник, хлібопічка, соковижималка, блендер, вафельниця, тостер, фритюрниця, міксер, мясорубка, гриль, сушарка, кулер, комбайн, мультиварка, пароварка',
        },
        { name: 'Техніка для прибирання', slug: 'cleaning-appliances', keywords: 'пилосос, пилосмок, робот-пилосос, праска, парогенератор' },
        { name: 'Пральні та сушильні машини', slug: 'laundry-appliances', keywords: 'пральна машина, стіралка, сушильна машина' },
        {
          name: 'Кліматична техніка',
          slug: 'climate-control',
          keywords: 'кондиціонер, обігрівач, тепловентилятор, вентилятор, очищувач, зволожувач, осушувач, метеостанція',
        },
        {
          name: 'Техніка для догляду',
          slug: 'personal-care',
          keywords: 'бритва, фен, ваги, машинка для стрижки, епілятор, тример, плойка, стайлер, масажер, зубна щітка, іригатор, інгалятор',
        },
        { name: 'Фільтри для води', slug: 'water-filters', keywords: 'фільтр, зворотній осмос, глечик' },
        {
          name: 'Запчастини для побутової техніки',
          slug: 'appliance-parts',
          keywords: 'запчастини, для пилососів, для пральних машин, для сушильних, для прасок, для холодильників',
        },
      ],
    },
    {
      // --- L2 ---
      name: 'ТВ, Аудіо та Відео',
      slug: 'tv-audio-video',
      keywords: 'тв, аудіо, телевізор, навушники, колонки',
      children: [
        { name: 'Телевізори', slug: 'tvs', keywords: 'телевізор, smart tv, oled, qled' },
        { name: 'Акустика та колонки', slug: 'speakers', keywords: 'акустична система, колонки, портативна акустика, саундбар' },
        { name: 'Навушники', slug: 'headphones', keywords: 'навушники, airpods, бездротові, гарнітура' },
        { name: 'Медіаплеєри та проектори', slug: 'media-projectors', keywords: 'медіаплеєр, проектор, тв-приставка' },
        { name: 'Відеонагляд', slug: 'cctv', keywords: 'відеонагляд, камера спостереження, ip-камера' },
        { name: 'Програвачі та підсилювачі', slug: 'players-amps', keywords: 'підсилювач, ресивер, вініловий програвач' },
        { name: 'Мікрофони та диктофони', slug: 'microphones', keywords: 'мікрофон, диктофон' },
      ],
    },
    {
      // --- L2 ---
      name: 'Фото та Відео',
      slug: 'photo-video',
      keywords: 'фото, відео, камера, обєктив',
      children: [
        { name: 'Фотоапарати', slug: 'cameras', keywords: 'фотоапарат, дзеркальний, бездзеркальний, цифровий, плівковий' },
        { name: 'Відеокамери та Екшн-камери', slug: 'camcorders', keywords: 'відеокамера, екшн-камера, gopro' },
        { name: 'Об\'єктиви', slug: 'lenses', keywords: 'об\'єктив, canon, nikon, sony, sigma' },
        { name: 'Штативи та стабілізатори', slug: 'tripods-stabilizers', keywords: 'штатив, монопод, стабілізатор, стедікам' },
        { name: 'Спалахи та освітлення', slug: 'studio-lighting', keywords: 'спалах, фотовспишка, студійне світло, софтбокс, відбивач, фотофон' },
        { name: 'Оптика (Біноклі / Телескопи)', slug: 'optics', keywords: 'бінокль, телескоп, мікроскоп' },
        { name: 'Аксесуари для фото/відео', slug: 'photo-video-accessories', keywords: 'аксесуари, сумка, карта памяті, батарея' },
      ],
    },
    {
      // --- L2 ---
      name: 'Ігри та консолі',
      slug: 'gaming',
      keywords: 'ігри, консолі, приставки, playstation, xbox, nintendo',
      children: [
        { name: 'Ігрові консолі', slug: 'consoles', keywords: 'консоль, приставка, playstation, ps4, ps5, xbox, nintendo switch' },
        { name: 'Ігри для консолей та ПК', slug: 'games', keywords: 'ігри, диски, gta, cyberpunk, fifa' },
        { name: 'Аксесуари та геймпади', slug: 'gaming-accessories', keywords: 'аксесуари, джойстик, геймпад, ігрове кермо, kinect' },
        { name: 'VR-окуляри', slug: 'vr-headsets', keywords: 'vr, віртуальна реальність, oculus, htc vive' },
        { name: 'Ігрові акаунти та предмети', slug: 'accounts-items', keywords: 'акаунт, скіни, steam, epic games' },
      ],
    },
    {
      // --- L2 ---
      name: 'Блоки живлення та компоненти',
      slug: 'power-components',
      keywords: 'живлення, компоненти, радіодеталі',
      children: [
        { name: 'Зарядні станції', slug: 'charging-stations', keywords: 'зарядна станція, ecoflow, bluetti' },
        { name: 'ДБЖ та стабілізатори', slug: 'ups-stabilizers', keywords: 'бесперебойник, упс, дбж, стабілізатор напруги, перетворювач' },
        { name: 'PowerBank та батареї', slug: 'powerbanks', keywords: 'powerbank, повербанк, батарейки, акумулятори' },
        { name: 'Електронні компоненти', slug: 'electronic-components', keywords: 'радіодеталі, діоди, конденсатори, плати, резистори, реле, транзистори, трансформатори, електродвигуни' },
      ],
    },
    {
      name: 'Інша електроніка',
      slug: 'other-electronics',
      keywords: 'інша, різна електроніка',
    },
  ],
};