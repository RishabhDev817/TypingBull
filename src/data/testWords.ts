/**
 * Common words for the typing test in each language. Japanese is typed as romaji, the way
 * Japanese typing practice works on a QWERTY keyboard. Korean and Hindi use the English list:
 * Korean searchers look for an English typing test (영어 타자) and Indian exams test English typing.
 */
import type { SupportedLocale } from '../i18n/ui.ts';
import { STANDARD_WORDS } from '../utils/words.ts';

const split = (s: string) => s.trim().split(/\s+/);

export const TEST_WORDS_BY_LANG: Partial<Record<SupportedLocale, string[]>> = {
  es: split(`
    de la que el en y a los se del las un por con no una su para es al lo como más pero sus le ya o
    este sí porque esta entre cuando muy sin sobre también me hasta hay donde quien desde todo nos
    durante todos uno les ni contra otros ese eso ante ellos e esto mí antes algunos qué unos yo otro
    otras otra él tanto esa estos mucho quienes nada muchos cual poco ella estar estas algunas algo
    nosotros casa tiempo día año vez hombre mundo vida mano parte niño ojo mujer lugar trabajo punto
    gobierno país forma caso agua noche ciudad cosa padre madre amigo escuela libro palabra tarde
    hacer decir poder ir ver dar saber querer llegar pasar deber poner parecer quedar creer hablar
    llevar dejar seguir encontrar llamar venir pensar salir volver tomar conocer vivir sentir mirar
    bueno grande nuevo primero mismo largo mejor último pequeño cierto alto claro feliz rápido fácil
  `),
  fr: split(`
    le de un être et à il avoir ne je son que se qui ce dans en du elle au pour pas que vous par sur
    faire plus dire me on mon lui nous comme mais pouvoir avec tout y aller voir en bien où sans tu
    ou leur homme si deux mari moi vouloir te femme venir quand grand celui notre devoir là jour prendre
    même votre rien petit encore aussi quelque dont tout mer trouver donner temps ça peu même falloir
    sous parler alors main chose ton mettre vie savoir yeux passer autre après regarder toujours
    puis jamais cela aimer non heure croire cent monde donc enfant fois seul autre entre vers chez
    demander jeune jusque très moment rester répondre tête père fille mille premier car entendre ni
    bon trois cœur an quatre terre contre dieu monsieur voix penser quel arriver maison devant coup
    beau connaître devenir air mot nuit sentir vrai porte ami école livre eau ville matin soir
  `),
  de: split(`
    der die und in den von zu das mit sich des auf für ist im dem nicht ein eine als auch es an
    werden aus er hat dass sie nach wird bei einer um am sind noch wie einem über einen so zum war
    haben nur oder aber vor zur bis mehr durch man sein wurde sei Jahr Zeit Tag Mann Frau Kind Hand
    Haus Welt Leben Auge Weg Stadt Land Wasser Schule Freund Mutter Vater Buch Wort Frage Arbeit
    Morgen Abend Nacht Woche Ende Teil Platz Grund Name Bild Seite Spiel Tisch Fenster Tür Baum
    gehen kommen sehen machen sagen geben stehen finden bleiben liegen heißen denken nehmen tun
    dürfen glauben halten nennen zeigen führen sprechen bringen leben fahren meinen fragen kennen
    gut neu groß klein lang alt hoch jung schön schnell leicht klar früh spät gleich ganz viel
    heute immer schon wieder hier dort jetzt dann gern oft sehr bald unter zwischen gegen ohne
  `),
  pt: split(`
    de a o que e do da em um para é com não uma os no se na por mais as dos como mas foi ao ele das
    tem à seu sua ou ser quando muito há nos já está eu também só pelo pela até isso ela entre era
    depois sem mesmo aos ter seus quem nas me esse eles estão você tinha foram essa num nem suas meu
    às minha têm numa pelos elas havia seja qual será nós tenho lhe deles essas esses pelas este
    casa tempo dia ano vez homem mundo vida mão parte menino olho mulher lugar trabalho ponto governo
    país forma caso água noite cidade coisa pai mãe amigo escola livro palavra tarde manhã porta
    fazer dizer poder ir ver dar saber querer chegar passar dever pôr parecer ficar crer falar
    levar deixar seguir encontrar chamar vir pensar sair voltar tomar conhecer viver sentir olhar
    bom grande novo primeiro longo melhor último pequeno certo alto claro feliz rápido fácil
  `),
  it: split(`
    di e il la che a per un in è non una sono mi con si da del le al ma lo cosa ti no come io ha
    questo se qui hai bene tu ci gli più della mio ho anche era mia sei solo cosa tutto lei suo me
    nel così fatto lui ora quando molto sua noi alla chi fare essere stato voglio dove sto cui grazie
    casa tempo giorno anno volta uomo mondo vita mano parte bambino occhio donna luogo lavoro punto
    paese modo caso acqua notte città cosa padre madre amico scuola libro parola sera mattina porta
    dire potere andare vedere dare sapere volere arrivare passare dovere mettere parere restare
    credere parlare portare lasciare seguire trovare chiamare venire pensare uscire tornare prendere
    conoscere vivere sentire guardare buono grande nuovo primo lungo migliore ultimo piccolo certo
    alto chiaro felice veloce facile sempre ancora oggi domani subito spesso insieme presto tardi
  `),
  ja: split(`
    watashi anata kare kanojo hito tomodachi kazoku haha chichi ani ane otouto imouto sensei gakkou
    ie heya mado doa tsukue isu hon kami pen kuruma densha eki michi machi kuni yama kawa umi sora
    ame yuki kaze hana ki mori tori inu neko sakana mizu ocha gohan pan niku yasai kudamono ringo
    mikan asa hiru yoru kyou ashita kinou toshi tsuki shuu jikan ima mae ato ue shita naka soto
    migi hidari ookii chiisai atarashii furui takai yasui hayai osoi atsui samui ii warui tanoshii
    ureshii kanashii omoshiroi muzukashii yasashii kirei genki shizuka benri taisetsu suki
    taberu nomu miru kiku hanasu yomu kaku iku kuru kaeru neru okiru aruku hashiru oyogu asobu
    benkyou shigoto kaimono ryokou ongaku eiga shashin denwa tegami namae kotoba nihongo eigo
    arigatou sumimasen ohayou konnichiwa konbanwa sayounara hajimemashite yoroshiku daijoubu
  `),
};

/** Word pool for the typing test in this language; English for languages without their own list. */
export const testWordsFor = (lang: SupportedLocale): string[] => TEST_WORDS_BY_LANG[lang] ?? STANDARD_WORDS;
