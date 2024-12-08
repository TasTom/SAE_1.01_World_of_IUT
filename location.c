#include "location.h"
#include "mobile.h"
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */

Location *LocationNew(char *name, char *desc)
{
    Location *ret=(Location*)NULL;
    if (name && desc)/** && where)**/
    {
        ret=malloc(sizeof(Location));
        if (ret == NULL) 
        {
            printf("Erreur : allocation mémoire échouée\n");
        return NULL;
        }
        ret->name=strdup(name);
        ret->desc=strdup(desc);
    }
        // Initialisation des directions à NULL
    for (int i = 0; i < 6; i++) {
        ret->direction[i] = NULL;
    }
    return ret;

}


Location *LocationDelete(Location *m)
{
    if (m)
    {
        if (m->name) free(m->name);
        if (m->desc) free(m->desc);
        free(m);
    }
    return (Location *)NULL;
}

void LocationPrint(Location *m)
{
    if (m) printf("%s\n%s\n",m->name,m->desc);
}

static void LocationSetExit(Location* loc, char* direction,  Location* destination)
{
    if (loc == NULL || direction == NULL || destination == NULL)
    {
        printf("Parametres invalides\n");
        return;
    }

    int index = -1;
    if (strcmp(direction, "north") == 0) index = 0;
    else if (strcmp(direction, "east") == 0) index = 1;
    else if (strcmp(direction, "south") == 0) index = 2;
    else if (strcmp(direction, "west") == 0) index = 3;
    else if (strcmp(direction, "up") == 0) index = 4;
    else if (strcmp(direction, "down") == 0) index = 5;

    if (index != -1)
    {
        loc->direction[index] = destination; //sauvegarde une direction possible
    }
    else
    {
        printf("Direction invalide\n");
    }
}


Location* LocationInit()
{
 
    Location* Chambre = LocationNew("Dans la chambre", "Vous voyez des meubles, un lit, une Nintendo Switch, une fenetre et une porte");
    

    Location* Salon = LocationNew("Salon", "Vous voyez un grand canape, un meuble tele avec une grand tele OLED 'magnifique',\n on peut voir egalement un grand tapis , 2 pots de fleurs deux portes");
    Location* Cuisine = LocationNew("Cuisine", "Vous etes dans une cuisine assez impressionnante, elle assez moderne contrairement au reste de la maison.\nEn premier lieu vous voyez une grand table en marbre derriere celle ci sur tout le long les équipements de cuisines. \n En plus de cela il y a 2 petits meubles");
    Location* Hall = LocationNew("Hall", "Il y a un grand porte-manteau avec 2 vestes accrochees, un meuble a chaussures et egalement un tapis d'entree sur lequel est marque 'BONJOUR'");
    Location* Jardin = LocationNew("Votre jardin", "un jardin bien entretenue avec des fleurs, une haie bien taillee, une cloture et une boite aux lettres");
    Location* DevantMaison = LocationNew("Chemin devant votre maison", "Une rue plutot normale faite de terre et à double sens");
    // Location* Rue = LocationNew("Dans la rue", "Il y a plusieurs lotissement plutot calme pour cette heure ci");
    Location* Rue_haute = LocationNew("Dans la rue au dessus de chez vous", "Il y a plusieurs lotissement et un grand manoir , \n vous voyez plus loin un carrefour. Vous souhaiter pas continuer vers la bas");
    Location* Rue_basse = LocationNew("Dans la rue en dessous de chez vous", "Il y a un petit cabanon et une foret, pour l'instant vous ne souhaitez pas allez vers la foret");


    //Direction pour la chambre
    LocationSetExit(Chambre, "down" , Salon);
    // LocationSetExit(Chambre, "north" , NULL);
    // LocationSetExit(Chambre, "east" , NULL);
    // LocationSetExit(Chambre, "west" , NULL);

    //Direction pour le salon
    // LocationSetExit(Salon, "south" , NULL);
    LocationSetExit(Salon, "north" , Cuisine);
    LocationSetExit(Salon, "up" , Chambre);
    // LocationSetExit(Salon, "west" , NULL);

    //Direction pour la cuisine
    LocationSetExit(Cuisine, "south" , Salon);
    // LocationSetExit(Cuisine, "north" , NULL);
    LocationSetExit(Cuisine, "down" , Hall);
    // LocationSetExit(Cuisine, "west" , NULL);

    // //Direction pour hall
    // LocationSetExit(Salon, "south" , NULL);
    LocationSetExit(Hall, "up" , Cuisine);
    LocationSetExit(Hall, "south" , Jardin);
    // LocationSetExit(Salon, "west" , NULL);

    // //Direction pour le jardin
    // LocationSetExit(Salon, "south" , NULL);
    LocationSetExit(Jardin, "north" , Hall);
    LocationSetExit(Jardin, "south" , DevantMaison);
    // LocationSetExit(Salon, "west" , NULL);


    //direction pour l'avant de la maison
    LocationSetExit(DevantMaison, "north" , Hall);
    LocationSetExit(DevantMaison, "east" , Rue_basse);
    LocationSetExit(DevantMaison, "west" , Rue_haute);
    
    //direction pour la rue basse
    LocationSetExit(Rue_basse, "west" , DevantMaison);
    LocationSetExit(Rue_basse, "east" , Rue_basse);

    //direction pour la rue haute
    LocationSetExit(Rue_haute, "west" , Rue_haute);
    LocationSetExit(Rue_haute, "east" , DevantMaison);

return Chambre;
}

