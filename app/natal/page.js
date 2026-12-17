// app/natal/page.js
// Натальная карта — расчёт + трактовки + ИИ-разбор + shareable-карточка
'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import ShareButtons from '@/components/ShareButtons';

import { addToHistory, spendCredits, getCredits, getUserName, setUserName , getStarWord } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';

const SIGNS = [
  { name: 'Овен', glyph: '♈', element: 'Огонь', keywords: 'Импульс, лидерство, начало' },
  { name: 'Телец', glyph: '♉', element: 'Земля', keywords: 'Стабильность, чувственность, ресурс' },
  { name: 'Близнецы', glyph: '♊', element: 'Воздух', keywords: 'Коммуникация, интеллект, адаптация' },
  { name: 'Рак', glyph: '♋', element: 'Вода', keywords: 'Забота, интуиция, корни' },
  { name: 'Лев', glyph: '♌', element: 'Огонь', keywords: 'Творчество, эго, сияние' },
  { name: 'Дева', glyph: '♍', element: 'Земля', keywords: 'Анализ, служение, порядок' },
  { name: 'Весы', glyph: '♎', element: 'Воздух', keywords: 'Партнёрство, гармония, выбор' },
  { name: 'Скорпион', glyph: '♏', element: 'Вода', keywords: 'Трансформация, глубина, власть' },
  { name: 'Стрелец', glyph: '♐', element: 'Огонь', keywords: 'Философия, расширение, путь' },
  { name: 'Козерог', glyph: '♑', element: 'Земля', keywords: 'Амбиции, структура, время' },
  { name: 'Водолей', glyph: '♒', element: 'Воздух', keywords: 'Свобода, инновации, сообщество' },
  { name: 'Рыбы', glyph: '♓', element: 'Вода', keywords: 'Сострадание, мечты, растворение' },
];

const SUN_IN_SIGN = [
  'Ты — первопроходец. Солнце в Овне даёт тебе огонь действия: ты не ждёшь идеального момента, а создаёшь его сам. Твоя сила — в смелости и способности начинать с нуля. Но помни: не всякая гора требует покорения прямо сейчас. Научись различать, где битва стоит сил, а где лучше обойти.',
  'Ты — строитель красоты. Солнце в Тельце даёт тебе способность создавать материальный мир вокруг себя: дом, тело, ресурсы, искусство. Ты ценишь качество и не гонишься за модой. Твоя сила — в терпении и умении доводить начатое до совершенства. Но берегись застоя: иногда нужно менять привычки, чтобы расти.',
  'Ты — вечный ученик и рассказчик. Солнце в Близнецах делает тебя живым интеллектом: ты собираешь идеи, связываешь людей, превращаешь хаос в истории. Твоя сила — в любопытстве и способности видеть с разных сторон. Но не распыляйся: глубина иногда важнее широты. Выбери 2-3 темы и стань в них мастером.',
  'Ты — хранитель очага. Солнце в Раке даёт тебе редкий дар: способность создавать дом и семью в любом месте. Ты чувствуешь людей насквозь и умеешь их утешить. Твоя сила — в интуиции и эмоциональной памяти. Но не прячься в раковину: мир не всегда опасен. Иногда нужно выйти и рискнуть.',
  'Ты — солнце для других. Солнце во Льве даёт тебе естественное величие: ты не просишь внимания, оно приходит к тебе само. Твоя сила — в творчестве, щедрости и способности вдохновлять. Но помни: сиять — не значит затмевать. Настоящий Лев создаёт пространство, чтобы сияли и другие.',
  'Ты — мастер деталей. Солнце в Деве даёт тебе редкий дар: видеть несовершенство и уметь его исправить. Ты служишь миру через точность, заботу и порядок. Твоя сила — в аналитическом уме и способности доводить до идеала. Но не будь слишком строг к себе: совершенство — это процесс, а не точка.',
  'Ты — дипломат души. Солнце в Весах даёт тебе способность видеть красоту баланса: ты чувствуешь, где нужно уступить, а где — настоять. Твоя сила — в эстетике, партнёрстве и умении находить золотую середину. Но не теряй себя в поиске гармонии: иногда нужно выбрать и отстоять, даже если это нарушит баланс.',
  'Ты — феникс. Солнце в Скорпионе даёт тебе силу, которую не видят сразу: способность проходить через смерть и возрождаться. Ты не боишься глубины, тени, правды. Твоя сила — в трансформации и магнетизме. Но не путай глубину с разрушением: настоящая сила Скорпиона — в исцелении через принятие.',
  'Ты — вечный странник. Солнце в Стрельце даёт тебе огонь смысла: тебе мало просто жить, тебе нужно понимать, зачем. Ты ищешь истину через путешествия, философию, опыт. Твоя сила — в оптимизме и способности видеть большую картину. Но не улетай в облака: истина живёт и в простых вещах рядом.',
  'Ты — архитектор времени. Солнце в Козероге даёт тебе редкую способность: строить медленно, но так, что стоит века. Ты понимаешь цену дисциплины и не боишься трудного пути. Твоя сила — в выносливости и стратегическом мышлении. Но не забывай жить: достижения без радости — это тюрьма с красивыми стенами.',
  'Ты — визионер будущего. Солнце в Водолее даёт тебе способность видеть то, что ещё не существует. Ты не из этого времени, и это твоя суперсила. Твоя сила — в оригинальности, гуманизме и способности объединять людей вокруг идеи. Но не отвергай прошлое: даже самые новые идеи растут из старых корней.',
  'Ты — мост между мирами. Солнце в Рыбах даёт тебе дар, который сложно объяснить: ты чувствуешь то, что другие не могут выразить словами. Ты — художник, целитель, мечтатель. Твоя сила — в эмпатии и способности видеть красоту в хаосе. Но научись закрывать двери: не вся чужая боль — твоя.',
];

const MOON_IN_SIGN = [
  'Твоя Луна в Овне — это ребёнок внутри тебя, который хочет действовать сразу. Ты эмоционально реагируешь быстро, иногда импульсивно. Тебе нужно движение, чтобы чувствовать себя живым. Когда тревожно — не сиди, иди: прогулка, спорт, любое действие успокоит тебя лучше, чем медитация. Твоя эмоциональная потребность — в вызове и независимости.',
  'Твоя Луна в Тельце — это ребёнок внутри тебя, который хочет безопасности. Тебе нужны стабильность, комфорт, вкусная еда, мягкие ткани, знакомые запахи. Ты эмоционально устойчив, но если тебя выдернуть из зоны комфорта — ты надолго закроешься. Твоя потребность — в предсказуемости и телесном удовольствии. Успокаивай себя через руки: готовка, сад, массаж.',
  'Твоя Луна в Близнецах — это ребёнок внутри тебя, которому нужно говорить. Ты перевариваешь эмоции через слова: проговори — и станет легче. Тебе скучно в тишине, тебе нужен собеседник, информация, новизна. Твоя потребность — в интеллектуальной стимуляции. Успокаивай себя через общение, чтение, переписку, подкасты.',
  'Твоя Луна в Раке — это ребёнок внутри тебя, который хочет быть обнятым. Ты эмоционально глубокий, привязанный к людям и местам. Тебе нужна «своя нора», где можно спрятаться и переварить чувства. Твоя потребность — в принадлежности и заботе. Успокаивай себя через дом, семью, воспоминания, тёплые ритуалы.',
  'Твоя Луна во Льве — это ребёнок внутри тебя, который хочет, чтобы его заметили. Тебе нужно, чтобы твои чувства признавали, чтобы тебя хвалили, чтобы ты чувствовал себя особенным. Когда тебя игнорируют — ты гаснешь. Твоя потребность — в восхищении и творческом самовыражении. Успокаивай себя через искусство, сцену, игры, любовь.',
  'Твоя Луна в Деве — это ребёнок внутри тебя, который хочет всё разложить по полочкам. Ты перевариваешь эмоции через анализ: разберись, пойми, систематизируй — и станет легче. Тебе нужно ощущение, что всё под контролем. Твоя потребность — в порядке и полезности. Успокаивай себя через уборку, списки, планирование, заботу о теле.',
  'Твоя Луна в Весах — это ребёнок внутри тебя, который хочет гармонии. Тебе невыносимо в конфликте, тебе нужно, чтобы вокруг было красиво и справедливо. Ты эмоционально зависим от отношений. Твоя потребность — в партнёрстве и эстетике. Успокаивай себя через красоту, диалог, музыку, искусство, присутствие значимого человека.',
  'Твоя Луна в Скорпионе — это ребёнок внутри тебя, который чувствует всё на грани. Твои эмоции глубоки, интенсивны, иногда пугают тебя самого. Ты не умеешь чувствовать поверхностно. Твоя потребность — в абсолютной правде и глубокой близости. Успокаивай себя через трансформацию: терапия, спорт, творчество, честные разговоры.',
  'Твоя Луна в Стрельце — это ребёнок внутри тебя, который хочет свободы. Тебе душно в рутине, тебе нужны горизонты, смыслы, путешествия. Ты эмоционально оптимистичен, но избегаешь глубокой боли. Твоя потребность — в расширении и правде. Успокаивай себя через поездки, книги, философию, новые знакомства.',
  'Твоя Луна в Козероге — это ребёнок внутри тебя, который хочет быть нужным и полезным. Ты сдержан в эмоциях, но внутри — глубокая ответственность. Тебе тяжело просить о помощи, ты привык быть сильным. Твоя потребность — в уважении и признании твоего труда. Успокаивай себя через достижения, структуру, долгосрочные цели.',
  'Твоя Луна в Водолее — это ребёнок внутри тебя, который хочет быть собой, даже если это странно. Ты эмоционально независим, тебе нужно пространство и свобода. Ты чувствуешь связь с человечеством, но не всегда с отдельными людьми. Твоя потребность — в принятии твоей необычности. Успокаивай себя через друзей, идеи, технологии, свободу.',
  'Твоя Луна в Рыбах — это ребёнок внутри тебя, который чувствует всё и всех. Ты эмоциональный губка: впитываешь чужие настроения, иногда теряя себя. Тебе нужно уединение, чтобы вернуться к себе. Твоя потребность — в творчестве и духовности. Успокаивай себя через воду, музыку, сон, искусство, молитву, природу.',
];

const ASC_IN_SIGN = [
  'Ты входишь в комнату как искра. Асцендент в Овне даёт тебе энергичное первое впечатление: тебя замечают, ты кажешься уверенным, быстрым, немного дерзким. Люди думают, что ты всегда знаешь, чего хочешь. Но за этой маской воина может скрываться ранимость — и это нормально. Твоя задача: не обижать людей своей прямотой.',
  'Ты входишь в комнату как спокойная сила. Асцендент в Тельце даёт тебе ощущение надёжности: ты кажешься человеком, на которого можно опереться. У тебя приятный голос, спокойная походка, естественное достоинство. Люди тянутся к тебе за стабильностью. Но за этой маской может скрываться упрямство — иногда стоит уступить.',
  'Ты входишь в комнату как вопрос. Асцендент в Близнецах даёт тебе лёгкость и любопытство: ты кажешься умным, быстрым, интересным собеседником. Люди хотят с тобой говорить. Но за этой маской болтуна может скрываться глубокая серьёзность — покажи её близким.',
  'Ты входишь в комнату как тёплый свет. Асцендент в Раке даёт тебе ощущение мягкости и заботы: люди рядом с тобой чувствуют себя в безопасности. У тебя выразительное лицо, которое выдаёт эмоции. Но за этой маской уязвимости может скрываться сила — научись её показывать.',
  'Ты входишь в комнату как солнце. Асцендент во Льве даёт тебе естественное присутствие: тебя замечают, ты кажешься уверенным, щедрым, творческим. Люди хотят быть рядом с тобой. Но за этой маской величия может скрываться страх быть непринятым — позволь себе быть уязвимым.',
  'Ты входишь в комнату как точный инструмент. Асцендент в Деве даёт тебе ощущение компетентности: ты кажешься внимательным, практичным, надёжным. Люди доверяют твоим словам. Но за этой маской перфекциониста может скрываться усталость — разреши себе быть неидеальным.',
  'Ты входишь в комнату как элегантность. Асцендент в Весах даёт тебе природную красоту и дипломатичность: ты кажешься приятным, утончённым, справедливым. Люди хотят с тобой дружить. Но за этой маской гармонии может скрываться нерешительность — научись выбирать.',
  'Ты входишь в комнату как тайна. Асцендент в Скорпионе даёт тебе магнетизм и глубину: люди чувствуют, что за твоим взглядом есть что-то ещё. Ты кажешься сильным, немного опасным, притягательным. Но за этой маской контроля может скрываться нежность — покажи её достойным.',
  'Ты входишь в комнату как открытая дорога. Асцендент в Стрельце даёт тебе ощущение свободы и энтузиазма: ты кажешься оптимистичным, честным, интересным. Люди хотят с тобой путешествовать. Но за этой маской вольнодумца может скрываться ранимость — не прячь её за шутками.',
  'Ты входишь в комнату как авторитет. Асцендент в Козероге даёт тебе серьёзность и зрелость: ты кажешься надёжным, ответственным, немного старше своих лет. Люди доверяют тебе важное. Но за этой маской взрослого может скрываться ребёнок, который хочет играть — дай ему это.',
  'Ты входишь в комнату как загадка. Асцендент в Водолее даёт тебе ощущение оригинальности: ты кажешься независимым, умным, немного странным. Люди одновременно тянутся и удивляются. Но за этой маской отстранённости может скрываться глубокая привязанность — покажи её близким.',
  'Ты входишь в комнату как мечтание. Асцендент в Рыбах даёт тебе мягкость и загадочность: ты кажешься добрым, творческим, немного не от мира сего. Люди чувствуют к тебе эмпатию. Но за этой маской мечтателя может скрываться сталь — научись её использовать, когда нужно.',
];

const PLANETS = [
  { id: 'sun', name: 'Солнце', glyph: '☉', meaning: 'Твоё истинное «Я», эго, жизненная сила, предназначение.' },
  { id: 'moon', name: 'Луна', glyph: '☽', meaning: 'Эмоции, подсознание, внутренний комфорт, инстинкты.' },
  { id: 'mercury', name: 'Меркурий', glyph: '☿', meaning: 'Мышление, коммуникация, как ты учишься и передаёшь информацию.' },
  { id: 'venus', name: 'Венера', glyph: '♀', meaning: 'Любовь, ценности, вкус, как ты привлекаешь и что ценишь.' },
  { id: 'mars', name: 'Марс', glyph: '♂', meaning: 'Действие, страсть, агрессия, где ты берёшь энергию.' },
  { id: 'jupiter', name: 'Юпитер', glyph: '♃', meaning: 'Удача, рост, философия, где жизнь тебя расширяет.' },
  { id: 'saturn', name: 'Сатурн', glyph: '♄', meaning: 'Уроки, ограничения, дисциплина, твоя главная школа жизни.' },
  { id: 'northNode', name: 'Сев. Узел', glyph: '☊', meaning: 'Кармическая задача этой жизни, вектор развития души.' },
  { id: 'chiron', name: 'Хирон', glyph: '⚷', meaning: 'Твоя главная рана и одновременно дар исцеления других.' },
];

function getJulianDay(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const hour = date.getHours() + date.getMinutes() / 60;
  let Y = y, M = m;
  if (M <= 2) { Y -= 1; M += 12; }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + d + hour / 24 + B - 1524.5;
}

function getPlanetLongitudes(date) {
  const jd = getJulianDay(date);
  const T = (jd - 2451545.0) / 36525;
  const d = jd - 2451545.0;
  const calc = (L0, L1) => ((L0 + L1 * T) % 360 + 360) % 360;
  return {
    sun: calc(280.46646, 36000.76983),
    moon: calc(218.3164477, 481267.88123421),
    mercury: calc(252.25084, 149472.67411175),
    venus: calc(181.97973, 58517.81538729),
    mars: calc(355.45332, 19140.30268499),
    jupiter: calc(34.40438, 3034.74612775),
    saturn: calc(49.94432, 1222.49362201),
    northNode: (Math.floor(d * 0.053) % 360 + 360) % 360,
    chiron: (Math.floor(d * 0.015 + 200) % 360 + 360) % 360,
  };
}

function getSignByLongitude(long) {
  const index = Math.floor(long / 30);
  const degree = Math.floor(long % 30);
  return { sign: SIGNS[index], degree, index };
}

function getAscendantIndex(sunIndex, hour) {
  const shift = Math.floor(((hour - 6 + 24) % 24) / 2);
  return (sunIndex + shift) % 12;
}

function getAspects(planetsInSigns) {
  const aspects = [];
  const keys = Object.keys(planetsInSigns);
  const aspectTypes = [
    { name: 'Соединение', angle: 0, orb: 8, glyph: '☌', color: '#d4af37' },
    { name: 'Секстиль', angle: 60, orb: 6, glyph: '⚹', color: '#4ade80' },
    { name: 'Квадрат', angle: 90, orb: 7, glyph: '□', color: '#f87171' },
    { name: 'Трин', angle: 120, orb: 8, glyph: '△', color: '#60a5fa' },
    { name: 'Оппозиция', angle: 180, orb: 8, glyph: '☍', color: '#c084fc' },
  ];
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const p1 = planetsInSigns[keys[i]];
      const p2 = planetsInSigns[keys[j]];
      let diff = Math.abs(p1.longitude - p2.longitude);
      if (diff > 180) diff = 360 - diff;
      for (const asp of aspectTypes) {
        if (Math.abs(diff - asp.angle) <= asp.orb) {
          aspects.push({ p1: keys[i], p2: keys[j], ...asp });
          break;
        }
      }
    }
  }
  return aspects.slice(0, 8);
}

function countWords(text) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function isTextTruncated(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  if (/[.!?…]$/.test(trimmed)) return false;
  return true;
}

export default function NatalPage() {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [birthTime, setBirthTime] = useState('12:00');
  const [birthPlace, setBirthPlace] = useState('');
  const [result, setResult] = useState(null);

  const [aiReading, setAIReading] = useState('');
  const [aiLoading, setAILoading] = useState(false);
  const [aiError, setAIError] = useState('');
  const [aiWordCount, setAIWordCount] = useState(0);
  const [aiTruncated, setAITruncated] = useState(false);
  const [aiContinueCount, setAIContinueCount] = useState(0);

  const shareRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Автозаполнение имени из localStorage
  useEffect(() => {
    const savedName = getUserName();
    if (savedName) setName(savedName);
  }, []);

  // Сохранение имени при вводе
  function handleNameChange(e) {
    const newName = e.target.value;
    setName(newName);
    if (newName.trim().length > 0) {
      setUserName(newName.trim());
    }
  }

  function calculateNatal(e) {
    e.preventDefault();
    if (!name.trim() || !dob || !birthTime) return;

    const date = new Date(dob);
    const [h, m] = birthTime.split(':').map(Number);
    date.setHours(h, m);

    const longitudes = getPlanetLongitudes(date);
    const planetsInSigns = {};
    PLANETS.forEach(p => {
      planetsInSigns[p.id] = { ...getSignByLongitude(longitudes[p.id]), longitude: longitudes[p.id] };
    });

    const sunIndex = planetsInSigns.sun.index;
    const ascIndex = getAscendantIndex(sunIndex, h + m / 60);
    const karmicTask = planetsInSigns.northNode.sign;
    const growthZone = planetsInSigns.saturn.sign;
    const aspects = getAspects(planetsInSigns);

    setResult({
      name: name.trim(),
      dob,
      birthTime,
      birthPlace: birthPlace.trim(),
      ascendant: SIGNS[ascIndex],
      planets: planetsInSigns,
      aspects,
      karmicTask,
      growthZone,
    });
    setAIReading('');
    setAIError('');
    setAIWordCount(0);
    setAITruncated(false);
    setAIContinueCount(0);

    addToHistory({
      type: 'Натальная карта',
      question: `${name.trim()}, ${dob}, ${birthTime}${birthPlace.trim() ? ', ' + birthPlace.trim() : ''}`,
      data: { ascendant: SIGNS[ascIndex].name, sun: planetsInSigns.sun.sign.name },
    });
  }

  async function getAIReading() {
    if (!result) return;
    if (!spendCredits(1)) {
      setAIError('Недостаточно звёзд. Пополни баланс в личном кабинете.');
      return;
    }
    setAILoading(true);
    setAIError('');
    try {
      const planetList = PLANETS.map(p => {
        const data = result.planets[p.id];
        return `- ${p.name}: ${data.sign.name}{data.degree}°`;
      }).join('\n');
      const aspectList = result.aspects.map(a => {
        const p1 = PLANETS.find(p => p.id === a.p1);
        const p2 = PLANETS.find(p => p.id === a.p2);
        return `- ${p1.name}{a.glyph} ${p2.name} (${a.name})`;
      }).join('\n') || 'Нет значимых аспектов';
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'natal',
          data: {
            name: result.name,
            dob: result.dob,
            birthTime: result.birthTime,
            birthPlace: result.birthPlace || 'не указано',
            ascendantName: result.ascendant.name,
            planetList,
            aspectList,
            karmicTask: result.karmicTask.name,
            growthZone: result.growthZone.name,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: 'Натальная карта' } }));
      setAIWordCount(countWords(data.interpretation));
      setAITruncated(isTextTruncated(data.interpretation));
    } catch (err) {
      setAIError('Не удалось получить разбор от ИИ: ' + err.message);
    } finally {
      setAILoading(false);
    }
  }

  async function handleAIContinue() {
    if (!aiTruncated || aiContinueCount >= 2) return;
    setAILoading(true);
    setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'continue',
          data: { originalType: 'natal', lastPart: aiReading.slice(-1000) },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      const newText = aiReading + '\n\n' + data.interpretation;
      setAIReading(newText);
      setAIWordCount(countWords(newText));
      setAITruncated(isTextTruncated(data.interpretation));
      setAIContinueCount(prev => prev + 1);
    } catch (err) {
      setAIError('Не удалось продолжить: ' + err.message);
    } finally {
      setAILoading(false);
    }
  }

  async function handleDownload() {
    if (!result || !shareRef.current) return;
    setIsDownloading(true);
    const title = `${result.name} · ${result.ascendant.name} · ${result.planets.sun.sign.name}`;
    const ok = await downloadAsPng(shareRef.current, getShareFilename('Натальная-карта', title));
    setIsDownloading(false);
    if (ok) {
      alert('✅ Карточка сохранена! Теперь можно выложить её в Instagram, VK или Telegram.');
    } else {
      alert('❌ Не удалось сохранить картинку. Попробуй ещё раз.');
    }
  }

  function reset() {
    setResult(null);
    setName('');
    setDob('');
    setBirthTime('12:00');
    setBirthPlace('');
    setAIReading('');
    setAIError('');
  }

  const shortDesc = result
    ? `Асцендент: ${result.ascendant.name}. Солнце: ${result.planets.sun.sign.name}. Луна: ${result.planets.moon.sign.name}. Кармическая задача: ${result.karmicTask.name}.`
    : '';

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 900, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            🪐 Натальная карта
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 16, fontSize: 15 }}>
            Полный расчёт положения планет на момент твоего рождения + подробный разбор.
          </p>
          <p style={{ color: 'var(--accent-2)', textAlign: 'center', marginBottom: 32, fontSize: 13, fontStyle: 'italic' }}>
            ⚠️ Упрощённый расчёт на основе астрономических формул. Для профессиональной консультации обратитесь к астрологу.
          </p>

          {!result ? (
            <form onSubmit={calculateNatal} className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="name">Как тебя зовут?</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Твоё имя"
                  value={name}
                  onChange={handleNameChange}
                  maxLength={40}
                  required
                />
              </div>
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="dob">Дата рождения</label>
                <input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  style={{ colorScheme: 'dark' }}
                />
              </div>
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="time">Время рождения</label>
                <input
                  id="time"
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  required
                  style={{ colorScheme: 'dark' }}
                />
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                  Нужно для расчёта Асцендента. Если не знаешь — оставь 12:00.
                </div>
              </div>
              <div style={{ marginBottom: 26 }}>
                <label htmlFor="place">Место рождения (город)</label>
                <input
                  id="place"
                  type="text"
                  placeholder="Например: Москва"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  maxLength={60}
                />
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                  Необязательно. В упрощённом расчёте не влияет на результат, но добавлено для полноты картины.
                </div>
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }}>
                Рассчитать натальную карту ✦
              </button>
            </form>
          ) : (
            <div className="fade-in">
              <h2 style={{ fontSize: 24, textAlign: 'center', marginBottom: 8 }}>
                Карта рождения: {result.name}
              </h2>
              <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 14, marginBottom: 32 }}>
                {result.dob} • {result.birthTime}
                {result.birthPlace && <> • {result.birthPlace}</>}
                {' '}• Асцендент в {result.ascendant.name} {result.ascendant.glyph}
              </p>

                            {/* SVG-КАРТА */}
              <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32, background: 'radial-gradient(circle, rgba(20,20,35,1) 0%, rgba(10,10,20,1) 100%)' }}>
                {(() => {
                  const cx = 180, cy = 180;
                  const rad = (a) => (a - 90) * Math.PI / 180;
                  const pt = (r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
                  const sector = (r1, r2, a1, a2) => {
                    const [x1, y1] = pt(r2, a1), [x2, y2] = pt(r2, a2);
                    const [x3, y3] = pt(r1, a2), [x4, y4] = pt(r1, a1);
                    return `M${x1},${y1} A${r2},${r2} 0 0 1 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 0 ${x4},${y4} Z`;
                  };
                  const ELEMENT_COLORS = {
                    'Огонь': 'rgba(248,113,113,0.16)',
                    'Земля': 'rgba(74,222,128,0.16)',
                    'Воздух': 'rgba(96,165,250,0.16)',
                    'Вода': 'rgba(192,132,252,0.16)',
                  };
                  // Разносим планеты по "ярусам", чтобы не слипались
                  const sorted = Object.entries(result.planets)
                    .map(([key, d]) => ({ key, lon: d.longitude }))
                    .sort((a, b) => a.lon - b.lon);
                  let tier = 0, prev = -999;
                  const pos = {};
                  sorted.forEach((p) => {
                    tier = (p.lon - prev < 16) ? Math.min(tier + 1, 3) : 0;
                    prev = p.lon;
                    pos[p.key] = pt(100 - tier * 13, p.lon);
                  });
                  const ascLon = SIGNS.findIndex(s => s.name === result.ascendant.name) * 30;
                  const aspectColors = {};
                  result.aspects.forEach(a => { aspectColors[a.name] = a.color; });

                  return (
                    <>
                      <svg viewBox="0 0 360 360" style={{ width: '100%', maxWidth: 420, display: 'block' }}>
                        <defs>
                          <radialGradient id="chartBg" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="rgba(30,27,58,0.9)" />
                            <stop offset="100%" stopColor="rgba(8,8,18,0.95)" />
                          </radialGradient>
                          <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
                            <feGaussianBlur stdDeviation="2.2" result="b" />
                            <feMerge>
                              <feMergeNode in="b" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {/* фон + внешнее кольцо */}
                        <circle cx={cx} cy={cy} r="172" fill="url(#chartBg)" stroke="rgba(212,175,55,0.4)" strokeWidth="1.5" />

                        {/* сектора стихий */}
                        {SIGNS.map((s, i) => (
                          <path key={i} d={sector(142, 168, i * 30, (i + 1) * 30)}
                            fill={ELEMENT_COLORS[s.element]} stroke="rgba(212,175,55,0.25)" strokeWidth="0.7" />
                        ))}

                        {/* тики градусов */}
                        {Array.from({ length: 36 }).map((_, i) => {
                          const [x1, y1] = pt(168, i * 10);
                          const [x2, y2] = pt(i % 3 === 0 ? 159 : 164, i * 10);
                          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke="rgba(212,175,55,0.45)" strokeWidth={i % 3 === 0 ? 1.2 : 0.6} />;
                        })}

                        {/* глифы знаков */}
                        {SIGNS.map((s, i) => {
                          const [x, y] = pt(155, i * 30 + 15);
                          return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                            fill="#e9d5ff" fontSize="15">{s.glyph}</text>;
                        })}

                        {/* дома (1-й = Асцендент, золотая линия) */}
                        {Array.from({ length: 12 }).map((_, k) => {
                          const a = ascLon + k * 30;
                          const [x1, y1] = pt(26, a), [x2, y2] = pt(142, a);
                          return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke={k === 0 ? 'rgba(212,175,55,0.85)' : 'rgba(255,255,255,0.13)'}
                            strokeWidth={k === 0 ? 1.6 : 0.8}
                            strokeDasharray={k === 0 ? '' : '3 4'} />;
                        })}
                        <circle cx={cx} cy={cy} r="142" fill="none" stroke="rgba(212,175,55,0.3)" strokeWidth="1" />

                        {/* линии аспектов */}
                        {result.aspects.map((a, i) => {
                          const p1 = pos[a.p1], p2 = pos[a.p2];
                          if (!p1 || !p2) return null;
                          return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]}
                            stroke={a.color} strokeWidth="1.3" opacity="0.55" />;
                        })}

                        {/* планеты */}
                        {PLANETS.map((p) => {
                          const xy = pos[p.id];
                          if (!xy) return null;
                          return (
                            <g key={p.id} filter="url(#glow)">
                              <circle cx={xy[0]} cy={xy[1]} r="11"
                                fill="rgba(12,12,24,0.92)" stroke="var(--accent-2)" strokeWidth="1.2" />
                              <text x={xy[0]} y={xy[1]} textAnchor="middle" dominantBaseline="middle"
                                fill="#fff" fontSize="11">{p.glyph}</text>
                            </g>
                          );
                        })}

                        {/* центр */}
                        <circle cx={cx} cy={cy} r="16" fill="rgba(212,175,55,0.08)"
                          stroke="rgba(212,175,55,0.5)" strokeWidth="1" />
                        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
                          fill="var(--accent-2)" fontSize="14">✦</text>
                      </svg>

                      {/* легенда аспектов */}
                      {result.aspects.length > 0 && (
                        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
                          {Object.entries(aspectColors).map(([name, color]) => (
                            <span key={name} style={{ fontSize: 12, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ width: 18, height: 2, background: color, display: 'inline-block', borderRadius: 2 }} />
                              {name}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>              {/* ТРИ КИТА */}
              <h3 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)', textAlign: 'center' }}>
                ✦ Три кита твоей личности ✦
              </h3>
              <p style={{ color: 'var(--muted)', textAlign: 'center', fontSize: 14, marginBottom: 24 }}>
                Это три главных показателя твоей карты. Прочитай внимательно — это ты.
              </p>
              <div style={{ display: 'grid', gap: 16, marginBottom: 32 }}>
                <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(251,191,36,0.08), rgba(212,175,55,0.03))', border: '1px solid rgba(251,191,36,0.25)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontSize: 32 }}>☀️</span>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase' }}>Солнце — твоё истинное Я</div>
                      <div style={{ fontSize: 20, color: '#fbbf24', fontWeight: 'bold' }}>
                        {result.planets.sun.sign.name} {result.planets.sun.sign.glyph} ({result.planets.sun.degree}°)
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{SUN_IN_SIGN[result.planets.sun.index]}</p>
                </div>
                <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(196,181,253,0.08), rgba(139,92,246,0.03))', border: '1px solid rgba(196,181,253,0.25)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontSize: 32 }}>🌙</span>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase' }}>Луна — твой внутренний мир</div>
                      <div style={{ fontSize: 20, color: '#c4b5fd', fontWeight: 'bold' }}>
                        {result.planets.moon.sign.name} {result.planets.moon.sign.glyph} ({result.planets.moon.degree}°)
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{MOON_IN_SIGN[result.planets.moon.index]}</p>
                </div>
                <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(129,140,248,0.08), rgba(99,102,241,0.03))', border: '1px solid rgba(129,140,248,0.25)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontSize: 32 }}>⬆️</span>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase' }}>Асцендент — твоя маска</div>
                      <div style={{ fontSize: 20, color: '#818cf8', fontWeight: 'bold' }}>
                        {result.ascendant.name} {result.ascendant.glyph}
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
                    {ASC_IN_SIGN[result.ascendant.name ? SIGNS.findIndex(s => s.name === result.ascendant.name) : 0]}
                  </p>
                </div>
              </div>

              {/* ОСТАЛЬНЫЕ ПЛАНЕТЫ */}
              <h3 style={{ fontSize: 20, marginBottom: 16, color: 'var(--accent-2)' }}>Другие планеты</h3>
              <div style={{ display: 'grid', gap: 12, marginBottom: 32 }}>
                {PLANETS.filter(p => !['sun', 'moon'].includes(p.id)).map(p => {
                  const data = result.planets[p.id];
                  return (
                    <div key={p.id} className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ fontSize: 28, width: 40, textAlign: 'center' }}>{p.glyph}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 15, fontWeight: 'bold' }}>
                          {p.name} в {data.sign.name} {data.sign.glyph} ({data.degree}°)
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{p.meaning}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* АСПЕКТЫ */}
              {result.aspects.length > 0 && (
                <>
                  <h3 style={{ fontSize: 20, marginBottom: 16, color: 'var(--accent-2)' }}>Ключевые аспекты</h3>
                  <div className="card" style={{ padding: '20px', marginBottom: 32 }}>
                    {result.aspects.map((asp, i) => {
                      const p1 = PLANETS.find(p => p.id === asp.p1);
                      const p2 = PLANETS.find(p => p.id === asp.p2);
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, fontSize: 15 }}>
                          <span style={{ fontSize: 20 }}>{p1.glyph}</span>
                          <span style={{ color: asp.color, fontWeight: 'bold', fontSize: 18 }}>{asp.glyph}</span>
                          <span style={{ fontSize: 20 }}>{p2.glyph}</span>
                          <span style={{ color: 'var(--muted)', fontSize: 13 }}>— {asp.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* КАРМИЧЕСКАЯ ЗАДАЧА */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 32 }}>
                <div className="card" style={{ padding: '24px', background: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.2)' }}>
                  <h4 style={{ fontSize: 18, color: 'var(--accent-2)', marginBottom: 12 }}>🎯 Кармическая задача</h4>
                  <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                    Северный Узел в <strong>{result.karmicTask.name}</strong> указывает: твоя душа пришла научиться{' '}
                    <em>{result.karmicTask.keywords.toLowerCase()}</em>. Двигайся в этом направлении, даже если страшно.
                  </p>
                </div>
                <div className="card" style={{ padding: '24px', background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.2)' }}>
                  <h4 style={{ fontSize: 18, color: '#a78bfa', marginBottom: 12 }}>🌱 Зона роста</h4>
                  <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                    Сатурн в <strong>{result.growthZone.name}</strong> показывает сферу, где придётся работать больше всего. Здесь ты строишь настоящую силу через дисциплину.
                  </p>
                </div>
              </div>

              {/* КНОПКА СКАЧАТЬ КАРТОЧКУ */}
              <button
                className="btn"
                onClick={handleDownload}
                disabled={isDownloading}
                style={{ width: '100%', marginBottom: 24, opacity: isDownloading ? 0.6 : 1 }}
              >
                {isDownloading ? '🖼 Генерируем картинку…' : '📥 Скачать карточку для соцсетей'}
              </button>
              <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: -16, marginBottom: 24 }}>
                Красивая картинка 1080×1920 — идеально для Instagram Stories, VK, Telegram
              </p>

              {/* КНОПКА ИИ-РАЗБОРА */}
              {!aiReading && !aiLoading && (
                <div className="card" style={{ padding: '28px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(212,175,55,0.3)', marginBottom: 32 }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🔮</div>
                  <h3 style={{ fontSize: 22, marginBottom: 12 }}>Хочешь узнать ещё больше?</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 20, maxWidth: 600, margin: '0 auto 20px' }}>
                    Нейросеть-астролог составит персональный разбор твоей карты с подробным анализом: как все планеты работают вместе, где твоя сила, где вызов, какой твой путь.
                  </p>
                  <button className="btn" onClick={getAIReading} style={{ fontSize: 16, padding: '14px 32px' }}>
                    Получить персональный разбор ✦ (⭐ ⭐ 1)
                  </button>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
                    У тебя {getCredits()} {getStarWord(getCredits())}. Генерация займёт 30-40 секунд.
                  </div>
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              {aiLoading && !aiReading && (
                <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
                  <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
                  <p style={{ color: 'var(--muted)', marginTop: 20 }}>Астролог изучает твою карту…</p>
                </div>
              )}

              {aiReading && (
                <div className="card" style={{ padding: '28px', marginBottom: 32 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>
                      🔮 Персональный разбор от ИИ
                    </div>
                    <span className="wordcount">📖 {aiWordCount} слов</span>
                  </div>
                  <div className="result-text" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 15 }}>
                    {aiReading}
                  </div>
                  {aiLoading && <p style={{ color: 'var(--muted)', marginTop: 16, fontSize: 13 }}>Дописываем…</p>}
                  {!aiLoading && aiTruncated && aiContinueCount < 2 && (
                    <div style={{ marginTop: 20, textAlign: 'center' }}>
                      <button className="btn btn-outline" onClick={handleAIContinue}>
                        Продолжить разбор →
                      </button>
                    </div>
                  )}
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: 28 }}>
                <button className="btn btn-ghost" onClick={reset}>
                  Рассчитать для другого человека
                </button>
              </div>
            </div>
          )}

          <ShareButtons title="Моя натальная карта в LUNA" text="Упрощённый расчёт натальной карты — положение планет и их влияние на мою жизнь!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Сервис создан в развлекательных целях. Расчёт основан на упрощённых астрономических формулах и не заменяет профессиональную астрологическую консультацию.
          </p>
        </div>

        {/* СКРЫТАЯ КАРТОЧКА ДЛЯ ГЕНЕРАЦИИ PNG */}
        {result && (
          <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
            <ShareCard
              ref={shareRef}
              type="Натальная карта"
              title={`${result.name}`}
              subtitle={`Асцендент: ${result.ascendant.name} · Солнце: ${result.planets.sun.sign.name}`}
              description={shortDesc}
              icon="🪐"
              accentColor="#d4af37"
              userName={name}
            />
          </div>
        )}
      </main>
    </>
  );
}