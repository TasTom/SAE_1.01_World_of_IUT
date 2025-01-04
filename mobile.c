#include "mobile.h"
#include "location.h"
#include "ascii_art.h"
#include "stackObject.h"
#include "object.h"
#include "exits.h" /* Direction */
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


//Fonction ajoutant à l'inventaire du joueur un object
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


//Fonction permettant de lacher à l'endroit actuel un objet donné
void MobileRemoveObject(Mobile* joueur, StackObject* obj)
{
    if (!joueur || !obj) return; // Vérification des pointeurs NULL

    // Créer une nouvelle copie de l'objet
    StackObject* objdrop = joueur->object;  //Object qu'on cherche à lacher dans l'inventaire du joueur
    StackObject* prev = NULL; //stockage de l'object suivant par défault null
    
    while (objdrop) // On navigue dans l'inventaire par une boucle while
    {
        if (strcmp(obj->object->name, objdrop->object->name)== 0) //Cherche l'objet par le nom
        {
            if (prev) {
                prev->next = objdrop->next; //Liaison de l'object précedent et suivant de l'object détruit
            } else {
                joueur->object = objdrop->next; //definition du nouvelle object actuelle
            }
            
            free (objdrop); //libération mémoire de l'object du joueur laché
            return;
            
        }
        prev = objdrop;
        objdrop = objdrop->next; //Objet suivant dans l'inventaire
        
    }
    printf("Je n'ai pas trouve l'objet a lacher\n");
    return;
}

void directionVers(Mobile* player, Direction dir, char *args, bool memeEndroit)
{
    Location* locationsSuivante = player->location->direction[dir];
    static bool CleManoirUtilise = false;
    StackObject* ObjectUtilise = NULL;

    if (dir == WRONGDIR || dirtostr(dir) == NULL) printf("Vous ne pouvez pas allez vers %s...\n",args);
    
    else if ( locationsSuivante != NULL && !memeEndroit) //Exclusion des cas NULL et si la direction et si la location pointé est la même
    {
        if ((strcmp(locationsSuivante->name, "Votre jardin") == 0 && strcmp(player->location->name, "Hall") == 0) || (strcmp(locationsSuivante->name, "Hall") == 0 && strcmp(player->location->name, "Votre jardin") == 0)) //Condition pour les deux sens
        {
            if (findObjectFonction(player->object, "ouvrir votre maison") != NULL) //Utilisation de l'objet cle qui possède l'utilisation ouvrir votre maison
            {
                ObjectUtilise = findObjectFonction(player->object, "ouvrir votre maison"); //récupère l'objet utilisé
                MobileMove(player, locationsSuivante);
                printf("Vous utiliser votre %s pour %s et vous vous deplacez vers %s\n", ObjectUtilise->object->name, ObjectUtilise->object->utilisation, player->location->name); // Affichage avec les paramètres nom et utilisation
            }
            else
            printf("Je ne peux pas y acceder, il me manque quelque chose...\n");
        }
        
        else if ((strcmp(locationsSuivante->name, "Hall du Manoir") == 0 && strcmp(player->location->name, "Jardin du Manoir") == 0) || (strcmp(locationsSuivante->name, "Jardin du Manoir") == 0 && strcmp(player->location->name, "Hall du Manoir") == 0)) //Condition pour les deux sens
        {
            if (findObjectFonction(player->object, "ouvrir manoir") != NULL && CleManoirUtilise == false) //Utilisation de l'objet cle_doree qui possède l'utilisation ouvrir manoir
            {
                CleManoirUtilise = true;
                ObjectUtilise = findObjectFonction(player->object, "ouvrir manoir"); //récupère l'objet utilisé
                MobileMove(player, locationsSuivante);
                printf("Vous utiliser votre %s pour %s et vous vous deplacez vers %s\n", ObjectUtilise->object->name, ObjectUtilise->object->utilisation, player->location->name); // Affichage avec les paramètres nom et utilisation
                printf("Bravo vous avez reussi a sortir du manoir !!!\n");
            }
            else if ((findObjectFonction(player->object, "ouvrir") != NULL && (strcmp(locationsSuivante->name, "Jardin du Manoir")) != 0) && CleManoirUtilise == false)//Utilisation de l'objet pied de biche qui possède l'utilisation ouvrir 
            {
                ObjectUtilise = findObjectFonction(player->object, "ouvrir"); //récupère l'objet utilisé
                MobileMove(player, locationsSuivante);
                printf("Vous utiliser votre %s pour %s et vous vous deplacez vers %s.\n\nVous avancez doucement dans le hall et tout d'un coup un courant d'air vient claquer la porte du Manoir\n", ObjectUtilise->object->name, ObjectUtilise->object->utilisation, player->location->name); // Affichage avec les paramètres nom et utilisation
            }
            else if (findObjectFonction(player->object, "ouvrir") != NULL && CleManoirUtilise != true)
            {
                ObjectUtilise = findObjectFonction(player->object, "ouvrir"); //récupère l'objet utilisé
                printf("Vous essayer d'utiliser votre %s pour %s et malgre toute la force utiliser vous observer aucune reaction.\nJe devrais chercher la cle ouvrant la porte\n ", ObjectUtilise->object->name, ObjectUtilise->object->utilisation);
            }
            else if (CleManoirUtilise == true)
            {
                MobileMove(player, locationsSuivante);
                printf("Vous vous deplacez vers %s\n", player->location->name);
            }
            else 
            printf("Je ne peux pas y acceder, il me manque quelque chose...\n");
        }

        else if ((strcmp(locationsSuivante->name, "Grenier du Manoir") == 0 && strcmp(player->location->name, "Couloir du 1er Etage") == 0) || (strcmp(locationsSuivante->name, "Couloir du 1er Etage") == 0 && strcmp(player->location->name, "Grenier du Manoir") == 0)) //Condition pour les deux sens
        {
            if (((strcmp(player->location->name, "Couloir du 1er Etage") == 0) && findObjectFonction(player->location->object, "acceder en hauteur") != NULL) || ((strcmp(locationsSuivante->name, "Couloir du 1er Etage") == 0) && findObjectFonction(locationsSuivante->object, "acceder en hauteur") != NULL)) //Utilisation de l'objet cle qui possède l'utilisation ouvrir votre maison
            {
                
                if (findObjectFonction(player->location->object, "acceder en hauteur") != NULL)
                {
                ObjectUtilise = findObjectFonction(player->location->object, "acceder en hauteur");
                }
                else
                {
                ObjectUtilise = findObjectFonction(locationsSuivante->object, "acceder en hauteur");
                }
                MobileMove(player, locationsSuivante);
                printf("Vous utilisez %s pour acceder vers %s\n", ObjectUtilise->object->name, locationsSuivante->name); // Affichage avec les paramètres nom et utilisation
            }
            else
            printf("Je ne peux pas y acceder, c'est trop haut\n");
        }
        else if ((strcmp(locationsSuivante->name, "Escalier du Sous-sol") == 0 && strcmp(player->location->name, "Hall du Manoir") == 0) || (strcmp(locationsSuivante->name, "Hall du Manoir") == 0 && strcmp(player->location->name, "Escalier du Sous-sol") == 0)) //Condition pour les deux sens
        {
            if (findObjectFonction(player->object, "ouvrir cave manoir") != NULL) //Utilisation de l'objet cle qui possède l'utilisation ouvrir votre maison
            {
                ObjectUtilise = findObjectFonction(player->object, "ouvrir cave manoir"); //récupère l'objet utilisé
                MobileMove(player, locationsSuivante);
                printf("Vous utiliser votre %s pour %s et vous vous deplacez vers %s\n", ObjectUtilise->object->name, ObjectUtilise->object->utilisation, player->location->name); // Affichage avec les paramètres nom et utilisation
            }
            else
            printf("Je ne peux pas y acceder, il me manque quelque chose...\n");
        }


        else
        {
        MobileMove(player, locationsSuivante); //Nouvelle position du player
        printf("Vous vous deplacez vers %s\n", player->location->name);
        }
    }
    else if (memeEndroit)
    {
        printf("Je ne pense pas que ce soit une bonne idee de continuer dans cette direction... Je devrais peut-etre allez ailleurs\n");
    }
    else
    {
        printf("Vous ne pouvez pas aller dans cette direction depuis votre position actuelle.\n");
    }
}