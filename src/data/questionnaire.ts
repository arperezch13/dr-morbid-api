// Un texto en varios idiomas: { es: "...", en: "..." }
export type Localized = Record<string, string>;

export type OptionData = { code: string; text: Localized };
export type QuestionData = { code: string; text: Localized; options: OptionData[] };

// Ejes de gusto. Las respuestas y las películas puntuarán sobre estos ejes.
export const axes = [
  "intensity", // qué tan fuerte quiere el susto
  "gore", // cuánta sangre tolera o busca
  "supernatural", // lo sobrenatural frente a lo real
  "psychological", // lo mental frente a lo físico
  "pace", // calma lenta frente a ritmo frenético
  "tone", // serio frente a divertido o camp
  "era", // clásico frente a moderno
  "obscurity", // popular frente a de culto o poco conocido
] as const;

// El orden del array es el orden de las preguntas (position = índice + 1)
export const questions: QuestionData[] = [
{
    code: "symptoms",
    text: { es: "¿Cuáles son sus síntomas?" },
    options: [
    { code: "chest_knot", text: { es: "Un nudo en el pecho que no sé explicar" } },
    { code: "buzzing_head", text: { es: "Un zumbido en la cabeza que no para" } },
    { code: "strange_calm", text: { es: "Una calma extraña" } },
    { code: "storm_craving", text: { es: "Unas ganas enormes de que estalle una tormenta" } },
    ],
},
{
    code: "onset",
    text: { es: "¿Desde cuándo lo padece?" },
    options: [
    { code: "hereditary", text: { es: "Desde siempre, es hereditario" } },
    { code: "eighties", text: { es: "Desde los 80, con videoclub incluido" } },
    { code: "recent", text: { es: "Desde hace poco, es cosa de ahora" } },
    { code: "timeless", text: { es: "No lo recuerdo, el tiempo ya no importa" } },
    ],
},
{
    code: "company",
    text: { es: "¿Alguien más va a sufrir con usted?" },
    options: [
    { code: "alone", text: { es: "Nadie, prefiero sufrir en privado" } },
    { code: "partner", text: { es: "Mi pareja, que no me suelte la mano" } },
    { code: "friends", text: { es: "Mis amigos, listos para gritar" } },
    { code: "fragile_friend", text: { es: "Alguien asustadizo al que no quiero perder" } },
    ],
},
{
    code: "body_effect",
    text: { es: "¿Qué quiere que le pase al cuerpo?" },
    options: [
    { code: "racing_heart", text: { es: "Que se me acelere el corazón" } },
    { code: "no_sleep", text: { es: "Que no pueda dormir en una semana" } },
    { code: "queasy", text: { es: "Que se me revuelva el estómago" } },
    { code: "chill", text: { es: "Que se me hiele la sangre" } },
    ],
},
{
    code: "pain",
    text: { es: "Del 0 al 10, ¿cuánto dolor soporta?" },
    options: [
    { code: "vaccine", text: { es: "Del 1 al 3: una vacuna" } },
    { code: "sprain", text: { es: "Del 4 al 6: un esguince" } },
    { code: "wisdom_tooth", text: { es: "Del 7 al 8: una muela del juicio" } },
    { code: "no_anesthesia", text: { es: "Del 9 al 10: cirugía sin anestesia" } },
    ],
},
{
    code: "blood_allergy",
    text: { es: "¿Es alérgico a la sangre?" },
    options: [
    { code: "severe", text: { es: "Muchísimo, ni una gota" } },
    { code: "mild", text: { es: "Un poquito, aguanto algo" } },
    { code: "none", text: { es: "Ninguna alergia, me abre el apetito" } },
    { code: "donor", text: { es: "Soy donante habitual, no se corte" } },
    ],
},
{
    code: "abandoned_place",
    text: { es: "Pasa la noche en un lugar abandonado. ¿Qué teme encontrar?" },
    options: [
    { code: "entity", text: { es: "Algo que no debería estar ahí" } },
    { code: "intruder", text: { es: "Alguien con malas intenciones" } },
    { code: "own_mind", text: { es: "Mi propia cabeza a las 3 de la mañana" } },
    { code: "nothing", text: { es: "Nada, ya estoy sacando fotos" } },
    ],
},
{
    code: "duration",
    text: { es: "¿Cuánto tiempo puede estar ingresado?" },
    options: [
    { code: "under_90", text: { es: "Entro y salgo: menos de 90 minutos" } },
    { code: "two_hours", text: { es: "Una sesión normal: unas 2 horas" } },
    { code: "marathon", text: { es: "Ingreso largo: maratón o saga" } },
    { code: "until_sunrise", text: { es: "Hasta que salga el sol" } },
    ],
},
{
    code: "atmosphere",
    text: { es: "¿Qué ambiente lo rodea en este momento?" },
    options: [
    { code: "dark_silence", text: { es: "Penumbra y silencio, solo oigo mi respiración" } },
    { code: "cozy", text: { es: "Luces tenues, mantas y algo para picar" } },
    { code: "loud", text: { es: "Todo encendido, con ruido y gente a mi alrededor" } },
    { code: "strange_place", text: { es: "Un lugar extraño, donde nada me resulta familiar" } },
    ],
},
{
    code: "treatment",
    text: { es: "¿Prefiere un tratamiento convencional o experimental?" },
    options: [
    { code: "conventional", text: { es: "El de siempre, el que funciona para todos" } },
    { code: "doctors_choice", text: { es: "El que usted me recomiende, doctor" } },
    { code: "unconventional", text: { es: "Algo poco convencional que no todos conocen" } },
    { code: "experimental", text: { es: "Experimental: que ni usted sepa cómo acaba" } },
    ],
},
];