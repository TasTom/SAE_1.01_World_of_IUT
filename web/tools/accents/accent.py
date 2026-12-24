"""Gives the French texts of the game their accents back.

  python accent.py LEXICON review            list the doubtful words, in context
  python accent.py LEXICON write FILE...     rewrite the files

A word with one possible spelling is settled by the dictionary; the others by
the small grammar below, then by `choices.txt` (one `left context|word|right context|spelling`)."""
import sys, re, glob, pickle, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from prose import literals, is_prose
HERE = pathlib.Path(__file__).parent

ALWAYS = dict(p.split(':') for p in """ca:ça meme:même memes:mêmes apres:après pres:près tete:tête tetes:têtes foret:forêt forets:forêts etage:étage etages:étages
voila:voilà moitie:moitié quete:quête quetes:quêtes reve:rêve reves:rêves boite:boîte boites:boîtes chaine:chaîne chaines:chaînes poele:poêle ecorce:écorce fenetre:fenêtre
epaule:épaule epaules:épaules epingle:épingle epingles:épingles regle:règle regles:règles etes:êtes fosse:fossé pate:pâte ecoute:écoute ecume:écume etale:étale leve:lève levent:lèvent
arrete:arrête arretent:arrêtent repete:répète seche:sèche seches:sèches brule:brûle brulent:brûlent hesite:hésite protege:protège pese:pèse eclaire:éclaire gele:gèle ramene:ramène
lache:lâche lachent:lâchent enleve:enlève souleve:soulève acheve:achève releve:relève prete:prête pretes:prêtes entete:entête cede:cède possede:possède precede:précède espere:espère
prefere:préfère prefererait:préférerait regne:règne regnent:règnent eleve:élève mele:mêle fete:fête fetes:fêtes tempete:tempête guepe:guêpe pecheur:pêcheur pecheurs:pêcheurs peche:pêche
arete:arête aretes:arêtes creme:crème bete:bête betes:bêtes meche:mèche meches:mèches piece:pièce pieces:pièces siege:siège sieges:sièges piege:piège pieges:pièges college:collège
cle:clé cles:clés epee:épée epees:épées reserve:réserve reserves:réserves theatre:théâtre emergent:émergent etape:étape mere:mère pere:père frere:frère freres:frères oeuvre:œuvre
coeur:cœur coeurs:cœurs soeur:sœur soeurs:sœurs oeil:œil oeuf:œuf oeufs:œufs voeu:vœu voeux:vœux noeud:nœud noeuds:nœuds boeuf:bœuf choeur:chœur manoeuvre:manœuvre
epaisse:épaisse etrange:étrange etoile:étoile etoiles:étoiles echelle:échelle echelles:échelles eclat:éclat eclats:éclats etincelle:étincelle etincelles:étincelles ecaille:écaille ecailles:écailles
ecluse:écluse ecluses:écluses eponge:éponge etable:étable epave:épave epaves:épaves epine:épine epines:épines epice:épice epices:épices eveille:éveille evite:évite etouffe:étouffe
echange:échange echo:écho ecrase:écrase ecarte:écarte echappe:échappe etonne:étonne etire:étire edite:édite elance:élance emane:émane enerve:énerve epluche:épluche epuise:épuise
eteint:éteint eteigne:éteigne eteignent:éteignent epuisee:épuisée cape:cape cable:câble cables:câbles grele:grêle grace:grâce ame:âme ames:âmes ane:âne chateau:château gateau:gâteau baton:bâton
plait:plaît connait:connaît parait:paraît disparait:disparaît apparait:apparaît reconnait:reconnaît naitre:naître maitre:maître ile:île iles:îles diner:dîner fraiche:fraîche gout:goût
aout:août voute:voûte voutes:voûtes croute:croûte surement:sûrement mur:mur murs:murs mure:mûre jeune:jeune jeunes:jeunes tache:tache taches:taches hotel:hôtel cotes:côtes role:rôle controle:contrôle
trone:trône pole:pôle symbole:symbole rode:rôde drole:drôle bientot:bientôt plutot:plutôt tantot:tantôt aussitot:aussitôt tot:tôt depot:dépôt des:des metier:métier derriere:derrière
arriere:arrière riviere:rivière lumiere:lumière poussiere:poussière priere:prière matiere:matière maniere:manière premiere:première derniere:dernière entiere:entière barriere:barrière cuillere:cuillère
sorciere:sorcière bougre:bougre refere:réfère revele:révèle modele:modèle celebre:célèbre legere:légère severe:sévère siecle:siècle siecles:siècles reagit:réagit reussit:réussit reunit:réunit
desert:désert deserts:déserts repare:répare separe:sépare prepare:prépare presente:présente represente:représente recompense:récompense reponse:réponse reponses:réponses depose:dépose deplace:déplace
deborde:déborde demande:demande decoupe:découpe deplie:déplie depasse:dépasse depense:dépense defense:défense descend:descend dessine:dessine detaille:détaille determine:détermine deteste:déteste
deterre:déterre devore:dévore devoile:dévoile devine:devine debarque:débarque debarrasse:débarrasse debloque:débloque decide:décide declare:déclare decolle:décolle decouvre:découvre decroche:décroche
defait:défait defend:défend defile:défile degage:dégage demarre:démarre demonte:démonte denoue:dénoue depend:dépend derange:dérange derive:dérive deroule:déroule derobe:dérobe desigre:désigre designe:désigne
desire:désire deux:deux reclame:réclame recolte:récolte reconforte:réconforte redige:rédige reflechit:réfléchit regente:régente rejouit:réjouit repand:répand replique:réplique repond:répond reside:réside
resiste:résiste resonne:résonne respecte:respecte retablit:rétablit retrecit:rétrécit reveille:réveille revelent:révèlent revise:révise secrete:secrète complete:complète concrete:concrète inquiete:inquiète
melange:mélange memoire:mémoire memoires:mémoires merite:mérite metal:métal necessite:nécessite neglige:néglige penetre:pénètre periple:périple peril:péril prevoit:prévoit serre:serre serie:série
telephone:téléphone tenebres:ténèbres ulcere:ulcère veritable:véritable verite:vérité genereux:généreux geant:géant geants:géants heros:héros eclair:éclair eclairs:éclairs elan:élan email:émail ecran:écran
ecrit:écrit ecrits:écrits ecrite:écrite ecrivain:écrivain etat:état etats:états eau:eau ete:été etai:étai etau:étau etang:étang ebene:ébène egare:égare egal:égal etude:étude equipe:équipe esprit:esprit
trace:trace interprete:interprète bizarre:bizarre dela:delà deja:déjà celebre:célèbre hele:hèle bele:bêle zele:zèle modeles:modèles fidele:fidèle parallele:parallèle epele:épelle appele:appelé
etaient:étaient etiquette:étiquette etiquettes:étiquettes ecart:écart ecarts:écarts echec:échec echecs:échecs eloge:éloge eloigne:éloigne envoye:envoyé regulier:régulier interet:intérêt arret:arrêt
pret:prêt prets:prêts foudroye:foudroyé relevent:relèvent emporte:emporte achete:achète achetent:achètent jete:jeté jetee:jetée jetes:jetés cachee:cachée elegant:élégant epais:épais epoque:époque epoques:époques
eveil:éveil eventail:éventail evier:évier exces:excès proces:procès succes:succès acces:accès progres:progrès expres:exprès tres:très des_que:dès gres:grès cypres:cyprès cretes:crêtes crete:crête
crane:crâne cranes:crânes ecroule:écroule eboule:éboule ecoulent:écoulent ecoule:écoule ecoutent:écoutent emerge:émerge emietté:émietté eternue:éternue etreint:étreint evapore:évapore evoque:évoque
chene:chêne chenes:chênes grisatre:grisâtre pale:pâle pales:pâles male:mâle rale:râle rale:râle gache:gâche gachette:gâchette lacher:lâcher macher:mâcher mache:mâche tache:tache bucher:bûcher buche:bûche
buches:bûches brulure:brûlure flute:flûte affut:affût cout:coût coute:coûte coutent:coûtent gouter:goûter goute:goûte degout:dégoût aieul:aïeul naif:naïf mais:maïs""".split() if p.count(':') == 1)
for wrong in ('mais', 'ete', 'eau', 'des', 'deux', 'ile'): ALWAYS.pop(wrong, None)
ALWAYS.update(ete='été', ile='île', oublie='oublie')
AUX = set("ait aient ai as a avons avez ont avais avait avions aviez avaient aura aurai auras aurez auront aurait auraient auriez aurais eu suis est sommes etes êtes sont etait était etaient étaient etais étais sera serait seront seraient serez fut furent soit soient ete été etre être avoir ayant etant étant fût".split())
BETWEEN = set("pas plus jamais bien mal tout toute tous deja déjà encore rien trop tres très assez presque aussi toujours enfin souvent beaucoup si vraiment meme même mieux un peu longtemps ete été simplement seulement presque simplement soigneusement tellement vite ainsi donc juste tant surement".split())
SUBJECT = set("il elle on qui y n l m t s ne me te se ils elles nous vous je j ce ca ça c cela lui en".split())
STRICT = {'a', 'ou', 'la', 'du', 'des', 'sur', 'cote', 'mur', 'murs', 'des', 'eleve', 'peche', 'taches', 'tache'}

def load(path): return pickle.load(open(path, 'rb'))
def like(word, model):
    if model.isupper() and len(model) > 1: return word.upper()
    return word[0].upper() + word[1:] if model[0].isupper() else word

class Accents:
    def __init__(self, lexicon):
        self.lex = load(lexicon); self.choices = {}
        kept = HERE / 'choices.txt'
        for line in kept.read_text(encoding='utf8').splitlines() if kept.exists() else []:
            if line.count('|') == 3: a, w, b, to = line.split('|'); self.choices.setdefault(w, []).append((a.split(), b.split(), to))
        self.doubts = []
    def chosen(self, w, left, right):
        before = left[::-1]
        return next((to for a, b, to in self.choices.get(w, ()) if before[len(before) - len(a):] == a and right[:len(b)] == b), None)
    def done(self, left):
        k = 0
        while k < len(left) and left[k] in BETWEEN: k += 1
        return k < len(left) and left[k] in AUX
    def forms(self, w): return {x.lower() for v in {w, w.capitalize()} for x in self.lex.get(v, ())}
    def text(self, s, where=''):
        tokens = [(m[0], m.start(), m.end()) for m in re.finditer(r"\\.|[A-Za-zÀ-ÿœŒ]+|[^A-Za-zÀ-ÿœŒ\\]", s)]
        words = [k for k, t in enumerate(tokens) if re.match(r"[A-Za-zÀ-ÿœŒ]", t[0])]
        flat = lambda k: tokens[k][0].lower()
        out = [t[0] for t in tokens]
        for n, k in enumerate(words):
            w = flat(k)
            if not w.isascii(): continue
            clause = lambda i, j: re.search(r'[.!?;:()"/|]|,', ''.join(t[0] for t in tokens[i + 1:j])) is not None
            left, right = [], []
            for p in range(n - 1, max(-1, n - 6), -1):
                if clause(words[p], words[p + 1]): break
                left.append(flat(words[p]))
            for p in range(n + 1, min(len(words), n + 4)):
                if clause(words[p - 1], words[p]): break
                right.append(flat(words[p]))
            forms = self.forms(w)
            key = (' '.join(reversed(left[:3])), w, ' '.join(right[:2]))
            chosen = self.chosen(w, left, right)
            sharp = sorted((f for f in forms if f.endswith(('é', 'és'))), key=len)
            if chosen: new = chosen
            elif w in NAMES: new = NAMES[w]
            elif w in PLAIN: continue
            elif w in ALWAYS: new = sharp[0] if sharp and w.endswith(('e', 'es')) and self.done(left) else ALWAYS[w]
            elif not forms or forms == {w}: continue
            elif len(forms) == 1: new = next(iter(forms))
            else: new = self.judge(w, forms, left, right, key, tokens[k][0], where)
            out[k] = like(new, tokens[k][0])
        return ''.join(out)
    def judge(self, w, forms, left, right, key, raw, where):
        doubt = lambda guess: (self.doubts.append((w, guess, key, where)), guess)[1]
        before, after = (left + [''])[0], (right + [''])[0]
        if w == 'a':
            if raw == 'A' and not left: return doubt('à')
            if before in ('il', 'elle', 'on', 'qui', 'y', 'n', 'l', 'm', 't', 's', 'nous', 'vous', 'lui', 'ca', 'ça', 'cela', 'en', 'personne', 'quelqu', 'tout', 'jamais'): return 'a' if before in ('il', 'elle', 'on', 'qui', 'y', 'n', 'l', 'm', 't') else doubt('a')
            # What a noun has, or has done; anything else is a place, a time, a manner.
            k = next((r for r in right if r not in BETWEEN), '')
            done = any(f.endswith(('é', 'és', 'ée', 'ées')) for f in self.forms(k)) and k not in THINGS or k in DONE
            if left and (before, after) in HAS or done and left and not before.endswith(('er', 'ir')) and before not in TOWARD: return doubt('a')
            return 'à' if left else doubt('à')
        if w == 'ou':
            if before in ('d', 'la', 'jour', 'soir', 'moment', 'endroit', 'par', 'vers', 'partout', 'nuit', 'savoir', 'sait', 'c') : return 'où'
            return doubt('ou')
        if w == 'la': return doubt('là') if not right or before in ('de', 'par', 'ce', 'celui', 'celle', 'ceux', 'est', 'sont', 'jusque', 'etait') and after in ('', 'ou', 'que', 'qui', 'et', 'depuis', 'pour', 'dedans', 'dessous', 'haut', 'bas') else 'la'
        if w == 'du': return doubt('dû') if before in AUX and before not in ('a',) or before == 'a' and after.endswith(('er', 'ir', 're')) else 'du'
        if w == 'des': return doubt('dès') if after in ('que', 'qu', 'le', 'la', 'l', 'demain', 'lors', 'maintenant') else 'des'
        if w == 'sur': return doubt('sûr') if before in ('bien', 'est', 'suis', 'es', 'pas', 'tres', 'etre', 'etes') and not (after in ('le', 'la', 'les', 'un', 'une', 'l', 'votre', 'son', 'sa', 'ses', 'vos', 'ce', 'cette', 'ces', 'de')) else 'sur'
        if w == 'cote': return 'côté' if before in ('a', 'de', 'du', 'l', 'autre', 'un', 'ce', 'le', 'son', 'chaque', 'mauvais', 'bon', 'aucun', 'd', 'votre', 'leur') else doubt('côte')
        if w == 'cotes': return doubt('côtés')
        if w in COMMON or (w in forms and not w.endswith(('e', 'es'))): return w
        if w in ('fosse', 'fosses'): return 'fossé' if before in ('le', 'un', 'du', 'au') else w
        if w == 'retrouve' and not right and left: return doubt('retrouvé')
        sharp = sorted((f for f in forms if f.endswith(('é', 'és'))), key=len)
        stem = sorted(f for f in forms if not f.endswith(('é', 'és')))
        if sharp and stem and w.endswith(('e', 'es')):
            if self.done(left): return doubt(sharp[0])
            plain = w if w in stem else stem[0]
            return doubt(plain) if len(stem) > 1 and w not in stem or left and before not in DET else plain
        return doubt(w if w in forms else sorted(forms)[0])
THINGS = set("proximite portee maree cote force cause linge petrole cle soupe musique mailles pommes ouvrage manche brioche braise plume chutes table moitie charge place page reserve forge perruques demi chaque nourrice celle toute toutes leur leurs droite gauche deux trois quatre".split())
DONE = set("ete eu fait dit pris mis vu perdu rendu rendus rendues peint suivi ecrit repondu repris eteint sorti refait ri etendu remis entendu voulu tenu rempli servi dormi fondu appris defait connu perdus recousu recousus attendu vieilli grandi compris souri cru lu bu su pu du recu disparu promis vecu couru tenu battu cousu decousu ouvert offert couvert mort horreur mal peur faim froid chaud raison tort besoin envie".split())
HAS = {tuple(p.split('-')) for p in "voisin-un robe-les sphinx-mille mael-deux zephyrin-les perlette-les hibou-une melchior-une pays-une coussin-un coussin-la terrain-l chacun-son chacun-un chaise-maintenant lame-maintenant kovak-voulu aubergiste-point personne-n".split()}
TOWARD = set("jusqu tout est mene mise va revenir parler rentrer pret prete".split())
PLAIN = set("calme braise brioche branche branches chose choses coffre corne cuisine graine graines lampe ligne lignes linge liquide longue lourde maille mailles meule mise mousse musique neige ombre orange ouvrage perle phrases poivre pommes sauce seconde sucre surface terre triple usage vague vanille envie cause peine prise prises grise le de que ne niveaux compte_rendu".split())
NAMES = dict(p.split(':') for p in "eusebie:eusébie leocadie:léocadie zephyrin:zéphyrin ferreol:ferréol zelie:zélie noe:noé eloi:éloi eli:éli ysee:ysée cesaire:césaire gaetan:gaétan barnabe:barnabé theophile:théophile clemence:clémence celestine:célestine leopold:léopold leonce:léonce leontine:léontine amelie:amélie mael:maël aelis:aélis evenement:événement evenements:événements different:différent precedent:précédent centimetre:centimètre regravee:regravée gene:gêne meme:même memes:mêmes greve:grève greves:grèves mats:mâts mat:mât ne:ne".split())
DET = SUBJECT | set("le la les un une des du de d au aux ce cet cette ces son sa ses mon ma mes votre vos notre nos leur leurs chaque quelque aucun aucune sans en dans sur sous par pour avec et ou a à deux trois quatre cinq six sept huit dix toute petite grande vieille belle bonne seule autre meme même premiere première derniere dernière comme entre contre vers chez jusqu qu que quand si plus tout".split())
COMMON = set("le de les ne que dit votre ai mais oui te rue bat finit devient crois croit sais dites faites rit suffit tenu vu fut une plus tous les te je se me ce page place code contre bruit entre soupe lune lanterne route poche plume encre table feuille feuilles pages lame verre livre livres ligne pierre pierres matin vide".split())

# Drawing code, and the interface whose words were always spelled in full.
SKIP = re.compile(r'/(app|audio|music|save)\.mjs|/gfx/|review|canvas|scene|pilot|raster|playable|tile-|local-ascii|converted|illustrations|sprite|actor-poses|/art\.mjs|game-map|water-|item-art|surface|region-art|world-ground')
def names(files):
    out = []
    for f in files:
        s = open(f, encoding='utf8', newline='').read()
        yield f, s, [(a, b) for a, b in literals(s) if is_prose(s, a, b)]

if __name__ == '__main__':
    tool = Accents(sys.argv[1]); mode = sys.argv[2]
    files = sys.argv[3:] or [f for f in glob.glob('src/**/*.mjs', recursive=True) if pathlib.Path(f).stat().st_size < 400000 and not SKIP.search(f.replace('\\', '/'))]
    for f, s, spots in names(files):
        for a, b in reversed(spots): s = s[:a] + tool.text(s[a:b], f) + s[b:]
        if mode == 'write': open(f, 'w', encoding='utf8', newline='').write(s)
    if mode == 'review':
        seen = {}
        for w, guess, key, where in tool.doubts: seen.setdefault((w, guess, key), where)
        for (w, guess, key), where in sorted(seen.items(), key=lambda e: (e[0][0], e[0][1])): print(f"{key[0]} [{guess}] {key[2]}")
