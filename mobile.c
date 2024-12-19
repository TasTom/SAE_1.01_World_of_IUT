#include "mobile.h"
#include "location.h"
#include "ascii_art.h"
#include "stackObject.h"
#include "object.h"
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */

//création et allocation mémoire d'un Mobile
Mobile *MobileNew(char *name, char *desc)
{
    Mobile *ret=(Mobile*)NULL;
    if (name && desc)/** && where)**/
    {
        ret=malloc(sizeof(Mobile));
        ret->name=strdup(name);
        ret->desc=strdup(desc);
        ret->genre = NULL;
        ret->object = NULL;
    }
    return ret;
}

//suppresion d'un mobile en le désalouant
Mobile *MobileDelete(Mobile *m)
{
    if (m)
    {
        if (m->name) free(m->name);
        if (m->desc) free(m->desc);
        if (m->genre) free(m->genre);
        if (m->object) ObjectDestroy(m->object);
        printf("La memoire du joueur a bien ete liberer\n");
        free(m);
    }
    return (Mobile *)NULL;
}


int genrenum;
//affichage du mobile avec son nom et sa description
void MobilePrint(Mobile *m)
{
    
    // char genre[10] = "";
    if (m->genre == NULL)
    {
    while ( genrenum < 1  ||  genrenum > 2)
    {
        printf("Veuillez indiquer votre genre par '1' pour un homme ou par '2' pour une femme\n");
        scanf("%d", &genrenum);
        printf("\n");
    }
    }
    
    if (genrenum == 1)
    {
        m->genre = "homme";
        afficherPerso(1);
    }
    else 
    {
    m->genre = "femme";
    afficherPerso(2);
    }

    if (m) printf("%s\n%s\n",m->name,m->desc);

}

//Déplace le mobile à une nouvelle position
void MobileMove(Mobile* dir, Location* newloc)
{
    if (dir != NULL)
    {
        dir->location = newloc;
    }
}

void MobileAddObject(Mobile* joueur, StackObject* obj)
{
    if (!joueur || !obj) return; // Vérification des pointeurs NULL

    // Créer une nouvelle copie de l'objet
    StackObject* newObj = malloc(sizeof(StackObject));
    if (!newObj) return; // Gestion de l'échec d'allocation

    // Copier les données de l'objet
    newObj->object = obj->object;
    newObj->next = NULL;

    // Ajouter le nouvel objet au début de la liste
    newObj->next = joueur->object;
    
    joueur->object = newObj;
}
