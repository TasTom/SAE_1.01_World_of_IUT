

#include "pnj.h"


// Initialiser un PNJ
PNJ* creerPNJ(char* nom, char* description) {
    PNJ* nouveauPNJ = malloc(sizeof(PNJ));
    nouveauPNJ->nom = strdup(nom);
    nouveauPNJ->description = strdup(description);
    nouveauPNJ->dialogues = NULL;
    nouveauPNJ->nbDialogues = 0;
    return nouveauPNJ;
}

// Ajouter un dialogue au PNJ
void ajouterDialogue(PNJ* pnj, char* dialogue) {
    pnj->nbDialogues++;
    pnj->dialogues = realloc(pnj->dialogues, pnj->nbDialogues * sizeof(char*));
    pnj->dialogues[pnj->nbDialogues - 1] = strdup(dialogue);
}

// Afficher un dialogue aléatoire du PNJ
void parlerAvecPNJ(PNJ* pnj) {
    if (pnj->nbDialogues > 0) {
        int indexDialogue = rand() % pnj->nbDialogues;
        printf("%s dit : %s\n", pnj->nom, pnj->dialogues[indexDialogue]);
    } else {
        printf("%s n'a rien à dire.\n", pnj->nom);
    }
}


// Initialisation du générateur de nombres aléatoires
    srand(time(NULL));

    // Création d'un PNJ
    PNJ* marchand = creerPNJ("Marchand", "Un vieux marchand à la longue barbe blanche.");
    ajouterDialogue(marchand, "Bienvenue dans ma boutique !");
    ajouterDialogue(marchand, "J'ai de nombreux objets rares à vendre.");
    ajouterDialogue(marchand, "Faites votre choix, mais choisissez bien !");
