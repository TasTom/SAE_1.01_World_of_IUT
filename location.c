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
        ret->name=strdup(name);
        ret->desc=strdup(desc);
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
        printf("Paramètres invalides\n");
        return;
    }
    else if (strcmp(direction, "north") == 0)
    {
        loc->direction[0] = destination;
    }
    else if (strcmp(direction, "south")== 0)
    {
        loc->direction[1] = destination;
    }
    else if (strcmp(direction, "west")== 0)
    {
        loc->direction[2] = destination;
    }
    else if (strcmp(direction, "east")== 0)
    {
        loc->direction[3] = destination;
    }
    else
    printf("direction invalide");
}



Location* LocationInit()
{
 
    Location* Chambre = LocationNew("Dans la chambre", "Vous voyez des meubles, un lit, une Nintendo Switch, une fenetre et une porte");
    

    Location* Salon = LocationNew("Salon", "Vous voyez un grand canape, un meuble tele avec une grand tele OLED 'magnifique',\n on peut voir également un grand tapis , 2 pots de fleurs et une porte menant vers une autre pièce");
    Location* Cuisine = LocationNew("Cuisine", "Vous etes dans une cuisine assez impressionnante, elle assez moderne contrairement au reste de la maison.\nEn premier lieu vous voyez une grand table en marbre derrière celle ci sur tout le long les équipements de cuisines. \n En plus de cela il y a 2 petits meubles");
    Location* Hall = LocationNew("Hall", "Il y a un grand porte-manteau avec 2 vestes accrochees, un meuble à chaussures et également un tapis d'entrée sur lequel est marqué 'BONJOUR'");
    // Location* Jardin = LocationNew("Votre jardin", "un jardin bien entretenue avec des fleurs, une haie bien taillee, une cloture et une boite aux lettres");
    // Location* DevantMaison = LocationNew("Chemin devant votre maison", "Une rue plutôt normale faite de terre et à double sens");
    // Location* Rue = LocationNew("Dans la rue", "Il y a plusieurs lotissement plutôt calme pour cette heure ci");


    //Direction pour la chambre
    LocationSetExit(Chambre, "south" , Salon);
    LocationSetExit(Chambre, "north" , NULL);
    LocationSetExit(Chambre, "east" , NULL);
    LocationSetExit(Chambre, "west" , NULL);

    //Direction pour le salon
    LocationSetExit(Salon, "south" , NULL);
    LocationSetExit(Salon, "north" , Cuisine);
    LocationSetExit(Salon, "east" , Chambre);
    LocationSetExit(Salon, "west" , NULL);

    //Direction pour le salon
    LocationSetExit(Cuisine, "south" , Salon);
    LocationSetExit(Cuisine, "north" , NULL);
    LocationSetExit(Cuisine, "east" , Hall);
    LocationSetExit(Cuisine, "west" , NULL);

    // //Direction pour le salon
    // LocationSetExit(Salon, "south" , NULL);
    // LocationSetExit(Salon, "north" , Cuisine);
    // LocationSetExit(Salon, "east" , Chambre);
    // LocationSetExit(Salon, "west" , NULL);

    // //Direction pour le salon
    // LocationSetExit(Salon, "south" , NULL);
    // LocationSetExit(Salon, "north" , Cuisine);
    // LocationSetExit(Salon, "east" , Chambre);
    // LocationSetExit(Salon, "west" , NULL);

return Chambre;
}

