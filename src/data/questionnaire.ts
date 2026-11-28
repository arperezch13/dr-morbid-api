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
    text: { es: "¿Cuáles son sus síntomas?", en: "What are your symptoms?" },
    options: [
    { code: "chest_knot", text: { es: "Un nudo en el pecho que no sé explicar", en: "A knot in my chest I can't explain" } },
    { code: "buzzing_head", text: { es: "Un zumbido en la cabeza que no para", en: "A buzzing in my head that won't stop" } },
    { code: "strange_calm", text: { es: "Una calma extraña", en: "A strange calm" } },
    { code: "storm_craving", text: { es: "Unas ganas enormes de que estalle una tormenta", en: "An overwhelming urge for a storm to break" } },
    ],
},
{
    code: "onset",
    text: { es: "¿Desde cuándo lo padece?", en: "How long have you had this?" },
    options: [
    { code: "hereditary", text: { es: "Desde siempre, es hereditario", en: "Always. It runs in the family" } },
    { code: "eighties", text: { es: "Desde los 80, con videoclub incluido", en: "Since the 80s, video store included" } },
    { code: "recent", text: { es: "Desde hace poco, es cosa de ahora", en: "Only recently. It's a new thing" } },
    { code: "timeless", text: { es: "No lo recuerdo, el tiempo ya no importa", en: "I can't remember. Time no longer matters" } },
    ],
},
{
    code: "company",
    text: { es: "¿Alguien más va a sufrir con usted?", en: "Will anyone else be suffering with you?" },
    options: [
    { code: "alone", text: { es: "Nadie, prefiero sufrir en privado", en: "No one. I prefer to suffer in private" } },
    { code: "partner", text: { es: "Mi pareja, que no me suelte la mano", en: "My partner, who had better not let go of my hand" } },
    { code: "friends", text: { es: "Mis amigos, listos para gritar", en: "My friends, ready to scream" } },
    { code: "fragile_friend", text: { es: "Alguien asustadizo al que no quiero perder", en: "Someone easily frightened I don't want to lose" } },
    ],
},
{
    code: "body_effect",
    text: { es: "¿Qué quiere que le pase al cuerpo?", en: "What do you want to happen to your body?" },
    options: [
    { code: "racing_heart", text: { es: "Que se me acelere el corazón", en: "My heart racing" } },
    { code: "no_sleep", text: { es: "Que no pueda dormir en una semana", en: "Not being able to sleep for a week" } },
    { code: "queasy", text: { es: "Que se me revuelva el estómago", en: "My stomach turning" } },
    { code: "chill", text: { es: "Que se me hiele la sangre", en: "My blood running cold" } },
    ],
},
{
    code: "pain",
    text: { es: "Del 0 al 10, ¿cuánto dolor soporta?", en: "On a scale of 0 to 10, how much pain can you take?" },
    options: [
    { code: "vaccine", text: { es: "Del 1 al 3: una vacuna", en: "1 to 3: a vaccine" } },
    { code: "sprain", text: { es: "Del 4 al 6: un esguince", en: "4 to 6: a sprained ankle" } },
    { code: "wisdom_tooth", text: { es: "Del 7 al 8: una muela del juicio", en: "7 to 8: a wisdom tooth extraction" } },
    { code: "no_anesthesia", text: { es: "Del 9 al 10: cirugía sin anestesia", en: "9 to 10: surgery without anesthesia" } },
    ],
},
{
    code: "blood_allergy",
    text: { es: "¿Es alérgico a la sangre?", en: "Are you allergic to blood?" },
    options: [
    { code: "severe", text: { es: "Muchísimo, ni una gota", en: "Severely. Not a single drop" } },
    { code: "mild", text: { es: "Un poquito, aguanto algo", en: "A little. I can handle some" } },
    { code: "none", text: { es: "Ninguna alergia, me abre el apetito", en: "No allergy. It gives me an appetite" } },
    { code: "donor", text: { es: "Soy donante habitual, no se corte", en: "I'm a regular donor. Don't hold back" } },
    ],
},
{
    code: "abandoned_place",
    text: {
    es: "Pasa la noche en un lugar abandonado. ¿Qué teme encontrar?",
    en: "You spend the night in an abandoned place. What do you fear finding?",
    },
    options: [
    { code: "entity", text: { es: "Algo que no debería estar ahí", en: "Something that shouldn't be there" } },
    { code: "intruder", text: { es: "Alguien con malas intenciones", en: "Someone with bad intentions" } },
    { code: "own_mind", text: { es: "Mi propia cabeza a las 3 de la mañana", en: "My own mind at 3 a.m." } },
    { code: "nothing", text: { es: "Nada, ya estoy sacando fotos", en: "Nothing. I'm already taking photos" } },
    ],
},
{
    code: "duration",
    text: { es: "¿Cuánto tiempo puede estar ingresado?", en: "How long can you stay admitted?" },
    options: [
    { code: "under_90", text: { es: "Entro y salgo: menos de 90 minutos", en: "In and out: under 90 minutes" } },
    { code: "two_hours", text: { es: "Una sesión normal: unas 2 horas", en: "A regular session: about 2 hours" } },
    { code: "marathon", text: { es: "Ingreso largo: maratón o saga", en: "A long stay: a marathon or a saga" } },
    { code: "until_sunrise", text: { es: "Hasta que salga el sol", en: "Until the sun comes up" } },
    ],
},
{
    code: "atmosphere",
    text: { es: "¿Qué ambiente lo rodea en este momento?", en: "What's your surrounding atmosphere right now?" },
    options: [
    { code: "dark_silence", text: { es: "Penumbra y silencio, solo oigo mi respiración", en: "Dim and silent. I can only hear my own breathing" } },
    { code: "cozy", text: { es: "Luces tenues, mantas y algo para picar", en: "Soft lights, blankets and snacks" } },
    { code: "loud", text: { es: "Todo encendido, con ruido y gente a mi alrededor", en: "Everything on, noise and people all around me" } },
    { code: "strange_place", text: { es: "Un lugar extraño, donde nada me resulta familiar", en: "A strange place where nothing feels familiar" } },
    ],
},
{
    code: "treatment",
    text: { es: "¿Prefiere un tratamiento convencional o experimental?",en: "Do you prefer a conventional or an experimental treatment?",
    },
    options: [
    { code: "conventional", text: { es: "El de siempre, el que funciona para todos", en: "The usual one, the one that works for everyone" } },
    { code: "doctors_choice", text: { es: "El que usted me recomiende, doctor", en: "Whatever you recommend, doctor" } },
    { code: "unconventional", text: { es: "Algo poco convencional que no todos conocen", en: "Something unconventional that not everyone knows about" } },
    { code: "experimental", text: { es: "Experimental: que ni usted sepa cómo acaba", en: "Experimental: even you don't know how it ends" } },
    ],
},
];