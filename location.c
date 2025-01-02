#include "location.h"
#include "mobile.h"
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */
#include "stack.h"
#include "object.h"
#include "stackObject.h"
#include <stddef.h>

// #define MAX_ROOMS 100
// #define LINE_SIZE 2000

//Création d'une location à partir de son nom et de sa description
Location *LocationNew(char *name, char *desc)
{
    Location *ret=(Location*)NULL;
    if (name && desc)
    {
        ret=malloc(sizeof(Location));
        if (ret == NULL) 
        {
            printf("Erreur : allocation memoire echouee\n");
        return NULL;
        }
        ret->num= 0;
        ret->name=strdup(name);
        ret->desc=strdup(desc);
        ret->object = NULL;
    }
        // Initialisation des directions à NULL
    for (int i = 0; i < 6; i++) {
        ret->direction[i] = NULL;
    }
    return ret; //retourne la location créer

}

//Libère la mémoire de la location et de ses attributs
void LocationDelete(Location *loc)
{
    if (loc)
    {
        if (loc->name) free(loc->name);
        if (loc->desc) free(loc->desc);
      
        free(loc);
    }
}


//Affiche dans la console les infos d'une location aves les objects attribués
void LocationPrint(Location *m)
{
    if (m) printf("%s\n%s\n",m->name,m->desc);

    if (m->object == NULL) printf("Il n'y a pas d'object ici");
    
    int object = 0;
    StackObject* listeObject = m->object;
    while (listeObject)
    {   
        if (object == 0)
        {
            
            printf("Vous pouvez voir egalement l'/les object(s) suivants : %s ", listeObject->object->name);
        }
        else
        {
            printf(", %s ", listeObject->object->name);
        }

        listeObject = listeObject->next;
        object++;
    }
    printf("\n");
}

static void LocationSetExit(Location* loc, char* direction,  Location* destination)
{
    if (loc == NULL || direction == NULL || destination == NULL)
    {
        printf("Parametres invalides\n");
        return;
    }

    int index = -1;
    if (strcmp(direction, "nord") == 0) index = 0;
    else if (strcmp(direction, "est") == 0) index = 1;
    else if (strcmp(direction, "sud") == 0) index = 2;
    else if (strcmp(direction, "ouest") == 0) index = 3;
    else if (strcmp(direction, "haut") == 0) index = 4;
    else if (strcmp(direction, "bas") == 0) index = 5;

    if (index != -1)
    {
        loc->direction[index] = destination; //sauvegarde une direction possible
    }
    else
    {
        printf("Direction invalide\n");
    }
}

void LocationAddObject(Location* loc, StackObject* obj)
{
    if (!loc || !obj) return; // Vérification des pointeurs NULL

    // Créer une nouvelle copie de l'objet
    StackObject* newObj = malloc(sizeof(StackObject));
    if (!newObj) return; // Gestion de l'échec d'allocation

    // Copier les données de l'objet
    newObj->object = obj->object;
    newObj->next = NULL;

    // Ajouter le nouvel objet au début de la liste
    newObj->next = loc->object;
    loc->object = newObj;
    
}


void LocationRemoveObject(Location* loc, StackObject* obj)
{
    if (!loc || !obj) return; // Vérification des pointeurs NULL

    StackObject** current = &(loc->object);
    while (*current && *current != obj)
    {
        current = &((*current)->next);
    }

    if (*current)
    {
        StackObject* temp = *current;
        *current = (*current)->next;
        free(temp);
    }
}

// StackObject* findObjectByName(StackObject* allObjects, const char* objName) {
//     StackObject* current = allObjects;
//     while (current) {
//         if (strcmp(current->object->name, objName) == 0) {
//             return current;
//         }
//         current = current->next;
//     }
//     return NULL;
// }



Stack* LocationInit(StackObject* Objects)
{   
    
    Stack* globalLocationStack = NULL;

    //init d'un pointer temporaire pour parcourir notre pile
    StackObject* ObjectList =  Objects;
    int nombre_locations = 0;

    // globalLocationStack = lis_Location_depuis_csv("Location.csv", &nombre_locations , Objects);

    // if (globalLocationStack == NULL) {
    //     printf("Erreur lors de la lecture du fichier CSV\n");
    //     // Gérer l'erreur
    // } else {
    //     printf("Nombre de locations lues : %d\n", nombre_locations);
    //     // Utiliser globalLocationStack comme nécessaire
    // } 



    Location* Chambre = LocationNew("chambre", "Vous voyez des meubles, un lit, une Nintendo Switch, une fenetre et une porte");
    

    Location* Salon = LocationNew("Salon", "Vous voyez un grand canape, un meuble tele avec une grand tele OLED 'magnifique',\n on peut voir egalement un grand tapis , 2 pots de fleurs deux portes");
    Location* Cuisine = LocationNew("Cuisine", "Vous etes dans une cuisine assez impressionnante, elle assez moderne contrairement au reste de la maison.\nEn premier lieu vous voyez une grand table en marbre derriere celle ci sur tout le long les équipements de cuisines. \n En plus de cela il y a 2 petits meubles");
    Location* Hall = LocationNew("Hall", "Il y a un grand porte-manteau avec 2 vestes accrochees, un meuble a chaussures et egalement un tapis d'entree sur lequel est marque 'BONJOUR'");
    Location* Jardin = LocationNew("Votre jardin", "un jardin bien entretenue avec des fleurs, une haie bien taillee, une cloture et une boite aux lettres");
    Location* DevantMaison = LocationNew("Chemin devant votre maison", "Une rue plutot normale faite de terre et à double sens");
    Location* Rue_haute = LocationNew("Dans la rue au dessus de chez vous", "Il y a plusieurs lotissement et un grand manoir , \n vous voyez plus loin un carrefour. Vous souhaiter pas continuer vers la bas");
    Location* Rue_basse = LocationNew("Dans la rue en dessous de chez vous", "Il y a un petit cabanon et une foret, pour l'instant vous ne souhaitez pas allez vers la foret");


    //Direction pour la chambre
    LocationSetExit(Chambre, "bas" , Salon);


    //Direction pour le salon
    LocationSetExit(Salon, "nord" , Cuisine);
    LocationSetExit(Salon, "haut" , Chambre);
 
    //Direction pour la cuisine
    LocationSetExit(Cuisine, "sud" , Salon);
    LocationSetExit(Cuisine, "bas" , Hall);

    // //Direction pour hall
    LocationSetExit(Hall, "haut" , Cuisine);
    LocationSetExit(Hall, "sud" , Jardin);

    // //Direction pour le jardin
    LocationSetExit(Jardin, "nord" , Hall);
    LocationSetExit(Jardin, "sud" , DevantMaison);

    //direction pour l'avant de la maison
    LocationSetExit(DevantMaison, "nord" , Hall);
    LocationSetExit(DevantMaison, "est" , Rue_basse);
    LocationSetExit(DevantMaison, "ouest" , Rue_haute);
    
    //direction pour la rue basse
    LocationSetExit(Rue_basse, "ouest" , DevantMaison);
    LocationSetExit(Rue_basse, "est" , Rue_basse);

    //direction pour la rue haute
    LocationSetExit(Rue_haute, "ouest" , Rue_haute);
    LocationSetExit(Rue_haute, "est" , DevantMaison);

   

    //On parcourt tout notre liste d'object et on attribut les objects en fonction de leur nom aux location
  
    while (ObjectList)
    {
   
        if (strcmp(ObjectList->object->name, "pokeball") == 0)
        {
            LocationAddObject(Chambre, ObjectList);
            
        }
        else if (strcmp(ObjectList->object->name, "hache") == 0)
        {
            LocationAddObject(Cuisine, ObjectList);
            
        }
        else if (strcmp(ObjectList->object->name, "bol") == 0)
        {
            LocationAddObject(Cuisine, ObjectList);   
        }

        ObjectList = ObjectList->next;
        // printf("object actuelle : %s\n", ObjectList->object->name);
    }
    


    
    
    globalLocationStack = StackPush(globalLocationStack, Rue_basse);
    globalLocationStack = StackPush(globalLocationStack, Rue_haute);
    globalLocationStack = StackPush(globalLocationStack, DevantMaison);
    globalLocationStack = StackPush(globalLocationStack, Jardin);
    globalLocationStack = StackPush(globalLocationStack, Hall);
    globalLocationStack = StackPush(globalLocationStack, Cuisine);
    globalLocationStack = StackPush(globalLocationStack, Salon);
    globalLocationStack = StackPush(globalLocationStack, Chambre);
    

    

return globalLocationStack;
}

//Destruction de toute la pile et son contenu
Stack* LocationDestroy(Stack* stack)
{
    
    while (stack != empty_stack)
    {
        printf("La location %s a ete detruit\n" ,stack->loc->name);
        
        if (stack->loc->object)
        {
            
            ObjectDestroy(stack->loc->object);
        }
        
        LocationDelete(stack->loc);
        stack = StackPop(stack);
    }
    return NULL;
}