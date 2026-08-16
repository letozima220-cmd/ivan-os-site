/** Avatar Lab domain model — personal development OS, not clinical therapy */

export type SkillLayer = "mind" | "body" | "field" | "clan" | "meta";

export type Skill = {
  id: string;
  title: string;
  layer: SkillLayer;
  blurb: string;
  practiceHint: string;
};

export type PatternChoice = "keep" | "change" | "release";

export type LabSave = {
  equipped: string[];
  state: string;
  xp: number;
  patterns: { note: string; choice: PatternChoice; at: string }[];
};

export const LAYER_LABEL: Record<SkillLayer, string> = {
  mind: "Ум",
  body: "Тело",
  field: "Поле",
  clan: "Род",
  meta: "Мета",
};

export const SKILLS: Skill[] = [
  {
    id: "observe",
    title: "Наблюдатель",
    layer: "mind",
    blurb: "Замечать мысль без слияния",
    practiceHint: "1 мин: назови мысль словом, не спорь с ней",
  },
  {
    id: "reframe",
    title: "Перепись сценария",
    layer: "mind",
    blurb: "Сознательная смена интерпретации",
    practiceHint: "Напиши 2 версии одной ситуации",
  },
  {
    id: "shadow",
    title: "Теневой дневник",
    layer: "mind",
    blurb: "Петли подсознания → на свет",
    practiceHint: "Что раздражает в других — где это у меня?",
  },
  {
    id: "breath",
    title: "Дыхание",
    layer: "body",
    blurb: "Протоколы регуляции",
    practiceHint: "4–6 циклов: вдох носом, длинный выдох",
  },
  {
    id: "soma",
    title: "Тело-скан",
    layer: "body",
    blurb: "Где зажим — там сигнал",
    practiceHint: "Пройди внимание от стоп до макушки 2 мин",
  },
  {
    id: "yoga",
    title: "Мягкое движение",
    layer: "body",
    blurb: "Мобильность без насилия",
    practiceHint: "3 медленных движения в зоне комфорта",
  },
  {
    id: "med",
    title: "Тишина",
    layer: "body",
    blurb: "Медитация как навык",
    practiceHint: "5–10 мин тишины или якоря на дыхании",
  },
  {
    id: "love",
    title: "Поле заботы",
    layer: "field",
    blurb: "Доброжелательность к себе",
    practiceHint: "Фраза: «я могу быть добр к себе в этом»",
  },
  {
    id: "bound",
    title: "Границы",
    layer: "field",
    blurb: "Любовь ≠ без границ",
    practiceHint: "Одно «нет» или пауза, которую ты заслужил",
  },
  {
    id: "rod",
    title: "Сценарии рода",
    layer: "clan",
    blurb: "Отделить «моё» от унаследованного",
    practiceHint: "Фраза «у нас так принято» — оставить или нет?",
  },
  {
    id: "pattern",
    title: "Источник паттерна",
    layer: "meta",
    blurb: "Откуда → изменить / отпустить",
    practiceHint: "Заметить → гипотеза истока → выбор",
  },
];

export const STATES = [
  "Спокойствие",
  "Ясность",
  "Опора",
  "Любопытство",
  "Тепло",
  "Усталость",
  "Тревога",
  "Решимость",
] as const;

export const AVATAR_SOURCES = [
  { name: "VRoid Studio", url: "https://vroid.com", note: "Бесплатно · VRM" },
  { name: "MetaPerson", url: "https://avatarsdk.com", note: "Selfie → GLB" },
  { name: "Meshy", url: "https://www.meshy.ai", note: "AI character" },
  { name: "Streamoji", url: "https://streamoji.com", note: "SDK avatars" },
] as const;

export const MAX_EQUIPPED = 6;
