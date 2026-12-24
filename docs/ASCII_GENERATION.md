# Generation des illustrations ASCII

Recherche initiale le 23 octobre 2026 ; reprise et reverification le 25 octobre 2026. La recherche portait initialement sur un modele generatif natif gratuit, avec des essais via **LM Studio**. Le 25 octobre, l'utilisateur confirme un nouveau flux : **images generees localement dans ComfyUI, puis conversion en ASCII avec Image to ASCII**. Ce choix remplace l'obligation precedente de generation native. Quatre illustrations colorees ont depuis ete integrees au prototype apres revue visuelle de Codex ; la validation artistique finale par l'utilisateur reste ouverte.

Le premier essai ComfyUI et une seconde passe plus detaillee ont ete executes, avec conversion sur le site. Les commandes, les reglages, les fichiers et les limites sont decrits dans [IMAGE_TO_ASCII_WORKFLOW.md](IMAGE_TO_ASCII_WORKFLOW.md). Les sections suivantes conservent l'historique des pistes et essais de generation native.

Le retour du 25 octobre porte sur **l'ensemble** du rendu : dessins trop simples et decors trop repetitifs. La qualite du generateur et la composition des cartes sont deux chantiers a traiter ensemble. Un meilleur portrait ne diversifie pas les motifs que le moteur repete dans les lieux.

## Candidat initial, ecarte apres essai

[Nemotron 3 Nano 4B ASCII Art, version communautaire de sayshara](https://huggingface.co/sayshara/nemotron-3-nano-4b-ascii-art-GGUF) : adaptation entrainee pour produire directement du texte ASCII. Des [fichiers GGUF sont effectivement disponibles](https://huggingface.co/sayshara/nemotron-3-nano-4b-ascii-art-GGUF/tree/main), dont Q4_K_M (2,84 Go), Q5_K_M (3,09 Go) et Q8_0 (4,23 Go).

Ce candidat est experimental. Il n'existe pas ici de comparaison visuelle sur nos besoins qui permette de le declarer « meilleur generateur ». Le telechargement des poids permet de viser une utilisation locale sans appel a une API payante. Les conditions du modele de base et de l'adaptation restent a verifier avant une redistribution du modele ; le depot communautaire ne fournit pas de licence explicite pour l'adaptation.

Dans les essais reels documentes plus bas, ses sorties Q4_K_M et Q5_K_M ne sont pas exploitables. Il reste un resultat negatif tant que l'origine precise du probleme n'est pas isolee.

Le PC inspecte lors des essais du 23 octobre possedait une NVIDIA GeForce RTX 4070 avec 12282 Mio de VRAM. Ollama 0.34.0 etait installe mais son service n'etait pas actif lors de la verification. L'utilisateur indique le 25 octobre avoir change de PC : ces caracteristiques ne doivent pas etre attribuees au nouveau materiel.

Le modele peut etre recherche et telecharge dans LM Studio, qui expose ensuite une API locale compatible OpenAI. Le runtime CUDA llama.cpp doit etre selectionne pour exploiter la RTX 4070. Avec le CLI de LM Studio :

```sh
lms get https://huggingface.co/sayshara/nemotron-3-nano-4b-ascii-art-GGUF --gguf --yes
lms server start --port 1234 --bind 127.0.0.1
```

Le telechargement choisit automatiquement Q4_K_M sur le materiel constate. Un premier essai le 23 octobre 2026 a ete interrompu par un delai reseau apres environ 38 Mo ; LM Studio permet de reprendre ce transfert. Le Nemotron 4B generaliste est un autre modele : ne pas le presenter comme l'adaptation ASCII.

## Autres pistes examinees

- [LLaMA 3 8B ASCII Art Gen](https://huggingface.co/nonetrix/llama-3-8b-ascii-art-gen) : modele 8B sous Apache 2.0 avec un GGUF Q4_K_M. Il est plus stable avec des prompts tres courts et fournit un croquis de loup valide, mais echoue sur trois des quatre sujets et reste trop sommaire.
- Les fine-tunes ASCII de [PetarKal](https://huggingface.co/PetarKal/Qwen3.5-4B-ascii-art-full-e5-lr3e-5-ga16-ctx4096-val) ne proposent pas de GGUF publie et leur fiche ne montre pas d'exemples verifiables. Aucune conversion lourde n'a ete engagee.
- [LLaMA-ASCII-Art](https://huggingface.co/AvaLovelace/LLaMA-ASCII-Art) : petit adaptateur specialise sur Llama 3.2 1B ; autre candidat experimental, sans preuve de superiorite sur nos illustrations.
- [SVE-ASCII](https://arxiv.org/abs/2603.14505) : recherche recente sur la generation native d'ASCII. Le [depot de poids annonce](https://huggingface.co/SVE-ASCII/SVE-ASCII-7B/tree/main) ne contenait qu'un `.gitattributes` lors de la verification. Ne pas promettre une installation locale de ce modele en l'etat.
- [Chafa](https://github.com/hpjansson/chafa) : convertisseur local d'images en caracteres, pas un modele texte-vers-ASCII. Il fournit un point de comparaison pour les illustrations colorees. La [documentation de ses options](https://github.com/hpjansson/chafa/blob/master/docs/chafa.xml) permet de forcer le mode `symbols`, le jeu `ascii` et la couleur. Les modes graphiques, braille et blocs Unicode ne correspondent pas a notre contrainte ASCII stricte.

## Essais reproductibles prepares dans le depot

Quatre sujets identiques pour tous les candidats : un loup, une veilleuse de village, une abbaye et une clairiere vue du dessus. Le script appelle un serveur de modele local, LM Studio par defaut, sans telecharger de modele ni remplacer automatiquement les illustrations du jeu.

Une fois le modele present dans LM Studio :

```sh
lms ls
node web/tools/generate-ascii.mjs --model <identifiant-installe> --case wolf
```

Autres cas : `keeper`, `abbey`, `forest`. Les sorties brutes et les rapports sont enregistres dans `web/artifacts/ascii-tests/`, dossier ignore par Git. Les rapports conservent le modele, la graine, les dimensions, les erreurs de format et les metadonnees de duree disponibles.

Une seconde passe peut repartir d'un croquis valide avec `--input <fichier.txt>`. Le nouveau prompt demande de redessiner ce croquis sans depasser les limites du sujet. Le rapport conserve le chemin du dessin de reference et marque la generation comme un affinage.

Le fournisseur par defaut est LM Studio (`http://127.0.0.1:1234/v1/chat/completions`). `--provider ollama` et `--base-url` restent disponibles pour comparer un autre serveur local. `--timeout-ms` permet d'allonger le delai d'une generation lente.

Le modele Qwen 3.5 peut produire un raisonnement interne qui consomme toute la fenetre avant le dessin. L'outil demande donc `reasoning_effort: none` et `enable_thinking: false` a LM Studio. Si la generation atteint malgre tout sa limite de jetons, le rapport recoit `finish_reason: "length"` et le dessin est refuse comme potentiellement incomplet.

## Premiers resultats reels dans LM Studio

Essais executes le 23 octobre 2026 avec LM Studio 0.4.23 et le runtime CUDA llama.cpp 2.63.0 sur une RTX 4070 :

- `sayshara/nemotron-3-nano-4b-ascii-art`, Q4_K_M : plusieurs essais avec des prompts de complexite differente, puis le prompt d'entrainement `make a cute kitten sitting down`, produisent des fragments ou repetitions au lieu d'un sujet lisible. Les sorties de loup mesurent notamment 15x356, 16x374 et 11x222 caracteres, avec plusieurs blocs ou caracteres non ASCII. La limite de jetons n'est pas la cause unique puisque le modele echoue aussi avec de petites demandes.
- La quantification Q5_K_M du meme modele ne corrige pas le probleme dans l'installation testee : elle produit principalement des espaces et des caracteres invisibles, puis un dessin de 99x82 hors limites.
- `nonetrix/llama-3-8b-ascii-art-gen`, Q4_K_M : avec des demandes courtes proches de son format d'entrainement, le loup passe les controles en 19x23 et ressemble a un quadrupede sommaire. La veilleuse, l'abbaye et la clairiere depassent les hauteurs maximales avec respectivement 75, 250 et 37 lignes. Ce modele est le plus prometteur pour la geometrie de base, mais ne produit pas encore des illustrations riches et stables.
- `qwen/qwen3.5-4b`, Q4_K_M : apres desactivation du raisonnement, la requete aboutit, mais le loup teste est rendu comme un visage de chat puis se degrade en lignes repetees. Certaines reponses plus simples sont reconnaissables, mais ne correspondent pas au sujet demande.
- `qwen/qwen3.8-27b`, Q4_K_M : en generation directe, le loup passe les controles en 23x27 mais ressemble a une chouette ou a un chat. Une demande plus precise produit un triangle. En affinage du croquis du modele 8B, le resultat atteint 26x39, depasse la hauteur et ne conserve pas le loup.

Ces essais ne permettent pas encore de valider un generateur pour les assets du jeu. L'affinage en deux passes n'a pas ameliore le loup. L'echec du modele Nemotron doit encore etre attribue avec certitude au modele, a son export GGUF ou a son integration `nemotron_h` ; ne pas affirmer qu'il echouera toujours dans un autre moteur.

Le controleur retire uniquement un bloc externe texte equilibre. La sortie brute est conservee dans un fichier `.raw.txt` lorsqu'un bloc est retire. Une sortie finale ne peut etre approuvee que si elle reste entierement ASCII, tient dans les dimensions du sujet et porte la mention de validation visuelle.

Les controles automatiques refusent les caracteres non ASCII, les controles terminal, les tabulations, les dessins vides, les blocs Markdown et les dimensions excessives. Ils preservent l'alignement ; ils ne tronquent pas les silhouettes pour masquer les erreurs.

## Choisir a partir des dessins

Comparer les sorties dans la meme police monospace et aux dimensions reelles du jeu. Evaluer la reconnaissance du sujet, le detail utile, les proportions, la coherence du style fantasy, la lisibilite et le temps de generation. La validation des caracteres ne prouve pas la qualite artistique.

La couleur et les materiaux demandent ensuite une passe distincte et une verification visuelle. Aucun resultat du modele ne garantit a lui seul un bon decoupage des materiaux.

Les cartes jouables conservent leur geometrie, leurs collisions et leurs points d'interet dans le moteur. Une illustration generee ne remplace pas automatiquement une carte de gameplay.

Le modele sert a produire des assets pendant le developpement. Le jeu distribue doit continuer a fonctionner sans modele, sans compte et sans carte graphique particuliere chez le joueur.

## Audit de reprise du 25 octobre 2026

### Le corpus Nemotron ne correspond pas au niveau de detail recherche

La [fiche du modele Nemotron ASCII](https://huggingface.co/sayshara/nemotron-3-nano-4b-ascii-art-GGUF) indique un entrainement sur [PinkPixel/ASCII-Art](https://huggingface.co/datasets/PinkPixel/ASCII-Art). L'audit du fichier deja present dans le projet, `web/artifacts/ascii-dataset.jsonl`, donne :

| Mesure | Resultat |
| --- | --- |
| Exemples | 1 221 |
| Reponses d'assistant distinctes, avant retrait des blocs Markdown | 236 |
| Hauteur mediane des dessins, apres retrait du bloc externe | 3 lignes |
| Hauteur maximale | 11 lignes |
| Dessins de huit lignes ou moins | 1 220 |
| Reponses contenant au moins un caractere hors ASCII | 60 |

Les doublons reprennent notamment de petits animaux et objets avec des variations de consigne. Ce corpus ne constitue pas une base convaincante pour produire les illustrations de 26 a 40 lignes de notre comparaison. C'est une limite de pertinence du candidat, pas une demonstration de la cause technique de ses repetitions dans LM Studio. Augmenter la quantification ne remplace pas un apprentissage sur des compositions detaillees.

### Disponibilite et fausses pistes

- Le [depot SVE-ASCII-7B](https://huggingface.co/SVE-ASCII/SVE-ASCII-7B/tree/main) ne contient toujours que `.gitattributes`. Les annonces du projet ne suffisent pas a permettre un essai local.
- Les variantes [Qwen ASCII-Condensed](https://huggingface.co/bsaleh03/Qwen3.8-27B-ASCII-Condensed) reduisent le vocabulaire d'un modele generaliste. Leur fiche precise que les poids ne sont pas reentraines : ce ne sont pas des specialisations apprenant a dessiner de l'ASCII.
- [darwASCIInGPT](https://huggingface.co/tinycrops/darwASCIInGPT) est bien un modele de caracteres specialise, mais sa fiche decrit un apprentissage proche de la memorisation d'oeuvres existantes, avec signatures preservees. Il ne fournit pas un candidat GGUF pour notre protocole LM Studio ni une preuve de generation originale adaptee a Vaeloria ; aucun essai realise.

### Limites du protocole actuel a resoudre avant la prochaine comparaison

- Les prompts directs sont volontairement courts pour le modele 8B ; ils ne transmettent pas les dimensions pourtant controlees ensuite. Une prochaine comparaison doit distinguer ce format historique d'une consigne explicite sur le sujet, les dimensions et la composition.
- La [fiche du modele nonetrix](https://huggingface.co/nonetrix/llama-3-8b-ascii-art-gen) publie un format de prompt particulier. Le client utilise actuellement le chat standard de LM Studio. Comparer ce format avec une completion brute est une hypothese d'essai ; aucun gain n'est encore demontre.
- Les rapports sauvegardent le modele et la graine, mais pas encore le prompt final ni l'integralite des parametres envoyes. Les conserver rendrait les prochains essais plus faciles a reproduire.
- Un dessin reconnu comme ASCII valide ne doit jamais etre classe comme visuellement reussi pour cette seule raison. Le loup 8B conserve ne constitue toujours pas un asset approuve.

### Etat local constate

L'API `http://127.0.0.1:1234/v1/models` refuse actuellement la connexion. Le CLI LM Studio reste sur « Waking up LM Studio service... », puis signale un delai d'attente. Le dossier configure `C:\Users\tomta\.lmstudio\models` ne contient plus les anciens modeles ASCII specialises. Aucun nouveau modele n'a ete telecharge et aucune nouvelle generation n'a ete executee pendant cet audit.

Prochaine comparaison proposee : une creature, un personnage, un lieu bati et un lieu naturel, tous presentes dans la meme police et aux dimensions du jeu. Pour les lieux, evaluer aussi les differences de composition et de silhouettes afin d'eviter de reproduire le probleme actuel des motifs interchangeables. Aucun style precis ni remplacement d'asset n'est encore valide.

## Piste en ligne apres le changement de PC

L'utilisateur demande le 25 octobre d'examiner un outil en ligne. La preference precedente pour LM Studio ne doit pas bloquer cette piste. Le lieu d'execution ne garantit pas la qualite artistique : il permet surtout de tester des modeles distants sans les installer. Les fichiers retenus restent integres au jeu pour que les joueurs n'aient pas besoin de ce service.

- **Generation directe de texte a essayer : [Google AI Studio](https://aistudio.google.com/).** La [documentation de prise en main](https://ai.google.dev/gemini-api/docs/ai-studio-quickstart) permet de tester des prompts et d'ajuster les parametres des modeles Gemini. La [page tarifaire officielle](https://ai.google.dev/gemini-api/docs/pricing) indique un acces gratuit limite a certains modeles. Ce sont des modeles generalistes, pas des modeles specialises ASCII ; aucun resultat n'a encore ete teste ou declare superieur pour Vaeloria. Le protocole doit demander du texte ASCII brut, aux dimensions convenues, puis verifier le rendu.
- **Alternative distincte : [Image to ASCII](https://imagetoascii.app/).** Le site annonce une conversion gratuite d'images dans le navigateur, la copie du texte et des exports HTML/ANSI. Il propose aussi une generation d'image par IA avant conversion ; la gratuite de cette fonction optionnelle n'a pas ete validee. Ce n'est pas de la generation native d'ASCII. Le jeu de caracteres et la recuperation des couleurs doivent etre verifies avant integration.
- **Faux ami pour nos besoins : [asciiart.com](https://asciiart.com/).** Sa FAQ indique que le resultat est une image haute resolution, pas du texte copiable. Son apparence ASCII ne fournit donc pas directement les assets texte attendus par le moteur.

Il s'agit d'une selection de pistes d'essai, pas d'un classement de qualite. Aucun compte cree, aucun paiement, aucune nouvelle generation ni integration dans le jeu realisee lors de cette recherche.
