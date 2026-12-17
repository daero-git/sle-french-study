// Topic names + short rule cards ("fiches") shown when you miss a question in that topic.
window.TOPICS = {
  // ---------- Written ----------
  subjunctive: {name:`Subjonctif`, test:`written`, card:`
<b>Triggers (+ subjunctive):</b> il faut que, il est essentiel/important/nécessaire que, vouloir/souhaiter que, bien que, quoique, afin que, pour que, avant que, jusqu'à ce que, à condition que, pourvu que, à moins que, sans que, de peur que; je ne pense pas / ne crois pas que; quel(le)(s) que soi(en)t.<br>
<b>NOT subjunctive (indicative):</b> après que, pendant que, parce que, puisque, je pense que / je crois que (affirmative), il est certain/évident que, espérer que.<br>
<b>Past subjunctive:</b> avoir/être in the subjunctive + participle: qu'il <i>ait terminé</i>, qu'elle <i>soit partie</i>, que le projet <i>ait été</i> approuvé.<br>
<b>Same-subject rule:</b> afin de / avant de / sans / à condition de + INFINITIVE (no "que").<br>
<b>Tricky forms:</b> fasse, puisse, sache, veuille, aille, soit, ait, prenne, revoie, croie, voie.`},
  "si-clauses": {name:`Phrases avec « si »`, test:`written`, card:`
<b>Si + présent → futur</b>: Si le rapport est prêt, je l'enverrai.<br>
<b>Si + imparfait → conditionnel présent</b>: Si nous avions le budget, nous pourrions...<br>
<b>Si + plus-que-parfait → conditionnel passé</b>: Si j'avais su, je serais venu(e).<br>
<b>NEVER</b> conditional or future right after "si" (meaning "if"). (Exception: "si" meaning "whether", as in "je me demande s'il viendra".)`},
  conditional: {name:`Conditionnel`, test:`written`, card:`
Uses: politeness (je voudrais, pourriez-vous), unconfirmed information (une manifestation <i>serait</i> organisée = is reportedly), hypotheses.<br>
<b>Spelling trap:</b> je voudrai (future) ≠ je voudrais (conditional); je serai ≠ je serais. With "je", if you can swap in "nous" and get -ions, it's the conditional (voudrions); -ons means future (voudrons).`},
  tenses: {name:`Concordance des temps`, test:`written`, card:`
<b>Quand / lorsque / dès que / aussitôt que + FUTURE</b> when the action is in the future: Dès que je recevrai..., je vous informerai. (English uses the present here; French doesn't.)<br>
For a completed future action, use the futur antérieur: Quand vous aurez terminé, ...`},
  conjugation: {name:`Accord sujet–verbe`, test:`written`, card:`
Find the REAL subject. A noun like "le comité" or "la direction" is 3rd person singular, even when "nous" appears as an object: Le comité <i>nous</i> fournir<b>a</b>.<br>
"On" always takes the 3rd person singular: on a envoyé.<br>
Endings: tu -s (fourniras), nous -ons, vous -ez.`},
  "past-participle": {name:`Accord du participe passé`, test:`written`, card:`
<b>With ÊTRE:</b> agrees with the subject: Elles sont parties. Les dossiers ont été classés.<br>
<b>With AVOIR:</b> agrees ONLY with a DIRECT object placed BEFORE the verb (que, le/la/les, l'): Les lettres <i>que</i> j'ai écrit<b>es</b>. Je <i>les</i> ai reç<b>ues</b>. No agreement if the direct object comes after: J'ai reçu les lettres.<br>
<b>Never agrees:</b> with the subject (when the auxiliary is avoir), with indirect objects (lui, leur, vous = "to you"), or with "en".<br>
<b>FAIT + infinitive:</b> always invariable (je l'ai fait réviser).<br>
<b>Quick test for -é vs -er:</b> replace with prendre/pris. If "pris" fits, write -é; if "prendre" fits, write -er.`},
  "pronominal-verbs": {name:`Verbes pronominaux`, test:`written`, card:`
Auxiliary is always ÊTRE. Agreement: ask what "se" is.<br>
• If <b>se = direct object</b> (se laver, se rencontrer, se distinguer), it agrees: elles se sont rencontr<b>ées</b>.<br>
• If <b>se = indirect object</b> (verb + à qqn: se parler, se téléphoner, se succéder, se plaire, se nuire, se sourire, se ressembler, se mentir), there's <b>no agreement</b>: elles se sont parlé.<br>
• If a direct object comes AFTER the verb, there's no agreement: elles se sont posé des questions; elle s'est rendu compte.<br>
• Essentially pronominal verbs (s'évanouir, se souvenir, s'absenter) agree with the subject.`},
  agreement: {name:`Accords (adjectifs, verbes)`, test:`written`, card:`
Adjectives and participles used as adjectives agree with the noun: des mesures pris<b>es</b>, un lieu sûr et protégé.<br>
<b>La plupart des + plural noun</b> → plural verb. <b>Chacun / chaque</b> → singular.<br>
<b>Passive:</b> être + participle agreeing with the subject.<br>
<b>Collective nouns:</b> "un grand nombre de + plural" usually takes a plural verb.<br>
Watch for subjects separated from their verb by a long phrase. Find the real subject first.<br>
<b>Numbers:</b> vingt and cent take an -s when multiplied and not followed by another number (quatre-vingts, deux cents) but not otherwise (quatre-vingt-un, deux cent trois). Mille never takes an -s.`},
  relatives: {name:`Pronoms relatifs`, test:`written`, card:`
<b>qui</b> = subject · <b>que</b> = direct object · <b>où</b> = place/time<br>
<b>dont</b> = replaces DE + ...: parler de, avoir besoin de, être fier de, faire partie de, se servir de, s'occuper de; also possession (le rapport dont les conclusions...).<br>
<b>lequel / laquelle / lesquels / lesquelles</b> after a preposition (for things): sur lequel, avec laquelle, pour lesquels.<br>
<b>À + lequel</b> → auquel, à laquelle, auxquels, auxquelles (assister à, participer à, faire face à, s'intéresser à).<br>
<b>De + lequel</b> → duquel, etc., but ONLY after a compound preposition (près duquel, au sujet duquel). Otherwise use dont.<br>
<b>Ce qui / ce que / ce dont / ce à quoi</b> when there's no specific antecedent.`},
  prepositions: {name:`Prépositions`, test:`written`, card:`
Learn verbs together with their preposition:<br>
avoir besoin <b>de</b> · compter <b>sur</b> · participer <b>à</b> · assister <b>à</b> · se référer <b>à</b> · avoir droit <b>à</b> · relever <b>de</b> · être nommé <b>à</b> un poste · faire face <b>à</b> · s'intéresser <b>à</b> · donner son approbation <b>pour</b> · se servir <b>de</b> · informer qqn <b>de</b> qqch · remercier qqn <b>de/pour</b> · selon le principe · en matière de · devant un groupe (space) vs avant (time) · dans l'ensemble du ministère (not "à travers").`},
  pronouns: {name:`Pronoms (le, lui, y, en...)`, test:`written`, card:`
<b>le/la/les</b> = direct object · <b>lui/leur</b> = à + PERSON · <b>y</b> = à + THING / place · <b>en</b> = de + thing / quantity.<br>
<b>Order:</b> me/te/se/nous/vous → le/la/les → lui/leur → y → en: Je vous l'enverrai. Je le lui ai dit. Il y en a.<br>
"Leur" as a pronoun never takes an -s; "leurs" is a possessive determiner before a plural noun.<br>
Formal announcements: "je vous fais part de", "je vous informe que".`},
  determiners: {name:`Déterminants`, test:`written`, card:`
<b>mon/ton/son</b> before a feminine noun starting with a vowel: ton équipe, son adresse, mon amie.<br>
<b>leur</b> + singular noun / <b>leurs</b> + plural noun. <b>ses</b> = his/her (one owner).<br>
<b>Un vs le:</b> use the indefinite article for one example of a category: "dans un grand pays comme le Canada".`},
  tout: {name:`Tout / tous / toute(s)`, test:`written`, card:`
<b>As a determiner:</b> it agrees: tout le personnel, toute l'équipe, tous les membres, toutes les employées.<br>
<b>As an adverb (= entirely):</b> it's invariable (tout heureux, tout heureuse, tout étonnés), EXCEPT before a feminine adjective starting with a consonant or aspirated h: toute contente, toutes honteuses.<br>
<b>Tout récemment</b> = very recently.`},
  participles: {name:`Participe présent / adjectif verbal`, test:`written`, card:`
<b>Present participle (-ant)</b> = an action, usually with an object or complement. It's INVARIABLE: une étude évaluant les besoins; les employés ayant dix ans de service.<br>
<b>Verbal adjective</b> = a quality, often after être. It AGREES: des résultats convaincants, une étude intéressante.<br>
<b>Different spellings:</b> convainquant / convaincant, fatiguant / fatigant, différant / différent, négligeant / négligent, précédant / précédent, communiquant / communicant.<br>
"Une approche <i>permettant</i> de..." = "qui permet de...".`},
  negation: {name:`Négation`, test:`written`, card:`
Written French always uses <b>ne</b>.<br>
<b>With an infinitive, "ne pas" goes together before the verb:</b> de ne pas avoir été consultés; il est important de ne pas dépasser.<br>
<b>ne ... que</b> = only (il n'y a que 100 places). <b>ne ... aucun(e)</b> + singular noun.<br>
"Ne" without "pas" after avant que / à moins que / de peur que is the <b>ne explétif</b>, which is NOT negative.`},
  infinitive: {name:`Infinitif ou participe?`, test:`written`, card:`
After a preposition (de, à, pour, sans), after a conjugated verb (devoir, pouvoir, aller, faire, vouloir), and after "demander de", use the INFINITIVE: vous devez signer; les moyens qui vont nous permettre; la faire activer.<br>
<b>Test:</b> replace with prendre/pris. "Prendre" fits → -er. "Pris" fits → -é(e)(s).`},
  structure: {name:`Structure de phrase`, test:`written`, card:`
Every sentence needs a subject + a conjugated verb in a main clause. Watch for fragments ("Cette politique élaborée en collaboration..." has no conjugated verb).<br>
<b>Parallel infinitives:</b> repeat "de": est de rendre ... et de mettre en place.<br>
"Il y a" changes with tense: il y aura, il y avait, qu'il y ait.<br>
A conjunction like bien que / quoique needs a main clause after it.`},
  passive: {name:`Voix passive`, test:`written`, card:`
être (in any tense) + past participle agreeing with the subject: elles doivent être remplacées; le projet a été approuvé; que le rapport ait été remis.<br>
Don't drop "être": "devront remplacées" is wrong; it should be "devront ÊTRE remplacées".`},
  questions: {name:`Questions`, test:`written`, card:`
Yes/no question: <b>Est-ce que</b> + statement, or inversion (Pourriez-vous...?).<br>
Open question: Qu'est-ce que (what), Quand, Comment, Pourquoi + est-ce que.`},
  connectors: {name:`Connecteurs logiques`, test:`written`, card:`
<b>Cause:</b> comme, puisque, étant donné que, en raison de (+ noun), faute de (+ noun) = for lack of.<br>
<b>Consequence:</b> donc, par conséquent, ainsi, c'est pourquoi, de sorte que, ce qui a pour conséquence que.<br>
<b>Concession:</b> bien que / quoique (+ subjunctive), malgré (+ noun), même si (+ indicative), néanmoins, toutefois, cependant, pourtant, certes ... mais, il n'en demeure pas moins que.<br>
<b>Purpose:</b> afin de / pour (+ infinitive), afin que / pour que (+ subjunctive), en vue de.<br>
<b>Addition:</b> de plus, en outre, par ailleurs (also "on another note"), outre (+ noun) = besides.<br>
"Aussi" at the START of a sentence = therefore. "Malgré que" is avoided in formal writing.`},
  homophones: {name:`Homophones`, test:`written`, card:`
<b>quant à</b> (regarding) ≠ <b>quand</b> (when) ≠ qu'en<br>
<b>à</b> (preposition) ≠ <b>a</b> (avoir): à part, à cet effet<br>
<b>ce</b> (this/it) ≠ <b>se</b> (reflexive): ce sera / il se sera<br>
<b>peut-être</b> (maybe) ≠ <b>peut être</b> (can be)<br>
<b>leur</b> (pronoun) ≠ <b>leurs</b> (possessive + plural noun)<br>
<b>-ai</b> (future) ≠ <b>-ais</b> (conditional)<br>
<b>mise à jour</b> (update) ≠ mise au jour (uncovering)`},
  vocab: {name:`Vocabulaire et expressions`, test:`both`, card:`
<b>Administrative expressions to know:</b> en matière de · à cet effet · notamment · ayant pour titre / intitulé · la mise en œuvre (implementation) · mise en place · mise au point · faire parvenir (to send) · se procurer (to obtain) · je vous saurais gré de · je vous serais reconnaissant(e) de · à compter du · en vigueur · le cas échéant (if applicable) · il incombe à (it's the responsibility of) · à l'appui de (in support of) · faute de (for lack of) · à même (out of a budget) · or (yet) · sis (located) · fer de lance (spearhead) · aménagement (planning/management) · sensiblement (noticeably) · en service commandé (on official business) · à frais virés (collect call) · prendre une décision · lancer un appel d'offres · poser sa candidature.`},
  anglicisms: {name:`Anglicismes et faux amis`, test:`both`, card:`
effective → <b>efficace</b> (effectif = actual / headcount) · effective April 1 → <b>à compter du</b> 1er avril · address an issue → <b>aborder / régler / traiter</b> · apply for a job → <b>poser sa candidature / postuler</b> · schedule → <b>planifier / fixer</b> (not céduler) · minutes → <b>procès-verbal</b> · wait for → <b>attendre</b> (not attendre pour) · face difficulties → <b>faire face à</b> · participate in → <b>participer à</b> · across the department → <b>dans l'ensemble du</b> · change (currency) ≠ changement · in force → <b>en vigueur</b> · class ≠ cours · dédier ≠ destiner · supporter ≠ appuyer · up to date → <b>à jour</b> · make a decision → <b>prendre</b> une décision.<br>
<b>Reading false friends:</b> restauration (restoration, not restaurants) · prix de vente (selling price, not a sale) · reporter (postpone) · sensiblement (noticeably) · diffuser (broadcast) · éventuel (possible) · actuellement (currently) · librairie (bookstore) · formation (training).`},
  register: {name:`Registre soutenu`, test:`written`, card:`
Formal writing avoids spoken forms: <b>ça fait que</b> → de sorte que / ce qui a pour conséquence que; <b>pas</b> without ne → ne ... pas; <b>on</b> is acceptable but nous is more formal.<br>
<b>Formulas:</b> Nous accusons réception de votre lettre du 3 mai · Veuillez agréer, Madame, Monsieur, mes salutations distinguées · Je vous saurais gré de bien vouloir... · Nous vous remercions de votre compréhension.`},
  adverbs: {name:`Adverbes`, test:`written`, card:`
<b>Adverb vs adjective:</b> "ce n'est que récemment que" (adverb), not "récent".<br>
<b>Position:</b> short adverbs go after the conjugated verb (sont maintenant prêtes; a déjà été) or after the participle (découlant directement).<br>
-ment forms: récent → récemment, évident → évidemment, constant → constamment, incident → incidemment.`},
  "error-id": {name:`Repérer l'erreur`, test:`written`, card:`
<b>Strategy:</b> check each bold segment for: (1) agreement (subject–verb, participle, adjective); (2) mood (subjunctive / indicative / infinitive); (3) preposition; (4) word form (adverb vs adjective, -ant); (5) anglicism or homophone.<br>
About 1 in 4 or 5 items has <b>no error</b>, so don't force one. If all three segments are correct, choose "Aucun des choix offerts".`},
  // ---------- Reading ----------
  detail: {name:`Repérer un détail`, test:`reading`, card:`
Find the sentence that answers the question, then compare it word by word with the options.<br>
<b>Common traps:</b> reversed direction (to/from), past vs future (ont été distribués vs seront distribués), conditional statements presented as facts ("si vous deviez..."), a number taken out of context (per-unit vs total), and the right word attached to the wrong idea.`},
  "main-idea": {name:`Idée principale`, test:`reading`, card:`
The main idea is usually in a sentence with "il est essentiel", "donc", "il est recommandé", or the sentence after "toutefois" or "il n'en demeure pas moins".<br>
Options that are true but cover only part of the text, or that use a word from the text with a different meaning (développer les ressources humaines vs développer les forêts), are traps.`},
  purpose: {name:`But du texte`, test:`reading`, card:`
Ask: what does the writer want the reader to DO or KNOW? Look for: « Je vous prie de », « Veuillez », « Je vous saurais gré de », « La présente fait suite à », « Le présent document vise à ».<br>
Background and reasons are NOT the purpose.`},
  inference: {name:`Inférence`, test:`reading`, card:`
Level C tests what is IMPLIED: combine two statements, notice what is left unsaid, read the tone (« viable à court terme seulement » means it won't last).<br>
Reject options that go further than the text supports (seulement, tous, jamais, the only one...).`},
  paraphrase: {name:`Reformulation (« BEST DESCRIBES »)`, test:`reading`, card:`
The right paraphrase keeps ALL the elements AND their relationships. Check:<br>
• <b>Time:</b> which element "depuis deux ans" modifies; past vs future.<br>
• <b>Order and cause:</b> studies → plan (not plan → studies).<br>
• <b>Strength:</b> une personne ≠ un grand nombre; précise ≠ générale; un des moyens ≠ les seuls moyens.<br>
• <b>Dropped elements:</b> "le plan" missing from option 2 of PSC Q30.<br>
• <b>Invented elements:</b> mise à l'essai, originalité, qui connaissent la presse.`},
  cloze: {name:`Texte à compléter (lecture)`, test:`reading`, card:`
In the READING test, fill-in-the-blank items test MEANING more than grammar: which connector fits the logic (cause, contrast, consequence), which word fits the context. Read the sentence before and after the blank.`}
};
