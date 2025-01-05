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
        // ret->num= 0;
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
    
    // globalLocationStack = lis_Location_depuis_csv("Location.csv", &nombre_locations , Objects);

    // if (globalLocationStack == NULL) {
    //     printf("Erreur lors de la lecture du fichier CSV\n");
    //     // Gérer l'erreur
    // } else {
    //     printf("Nombre de locations lues : %d\n", nombre_locations);
    //     // Utiliser globalLocationStack comme nécessaire
    // } 


    //Locations de notre maison
    Location* Chambre = LocationNew("chambre", "Vous voyez des meubles, un lit, une Nintendo Switch, une fenetre et une porte");
    Location* Salon = LocationNew("Salon", "Vous voyez un grand canape, un meuble tele avec une grande tele OLED 'magnifique',\n on peut voir egalement un grand tapis, 2 pots de fleurs et deux portes");
    Location* Cuisine = LocationNew("Cuisine", "Vous etes dans une cuisine assez impressionnante, elle est assez moderne contrairement au reste de la maison.\nEn premier lieu vous voyez une grande table en marbre derriere celle-ci sur tout le long les equipements de cuisines. \n En plus de cela il y a 2 petits meubles");
    Location* Hall = LocationNew("Hall", "Il y a un grand porte-manteau avec 2 vestes accrochees, un meuble a chaussures et egalement un tapis d'entree sur lequel est marque 'BONJOUR'");
    Location* Jardin = LocationNew("Votre jardin", "Un jardin bien entretenu avec des fleurs, une haie bien taillee, une cloture et une boite aux lettres");

    //Location de la rue
    Location* DevantMaison = LocationNew("Chemin devant votre maison", "Une rue plutot normale faite de terre et a double sens");
    Location* Rue_haute = LocationNew("Dans la rue au dessus de chez vous", "Il y a plusieurs lotissements et un grand manoir,\n vous voyez plus loin un carrefour. Vous ne souhaitez pas continuer vers le bas");
    Location* Rue_basse = LocationNew("Dans la rue en dessous de chez vous", "Il y a un petit cabanon et une foret, pour l'instant vous ne souhaitez pas aller vers la foret");

    //Manoir RDC
    Location* JardinManoir = LocationNew("Jardin du Manoir", "Un jardin luxuriant aux allees sinueuses, borde d'arbres centenaires et de parterres de fleurs exotiques");
    Location* HallManoirRDC = LocationNew("Hall du Manoir", "Un vestibule imposant aux murs lambrisses, orne de portraits ancestraux et d'un lustre en cristal scintillant");
    Location* CouloirManoirRDC = LocationNew("Couloir du Manoir RDC", "Un long corridor aux tapis moelleux, ponctue de niches abritant des sculptures mysterieuses");
    Location* ToiletteManoirRDC = LocationNew("Toilettes du Manoir RDC", "Des commodites elegantes au carrelage art deco, avec un miroir ancien au cadre dore");
    Location* CuisineManoirRDC = LocationNew("Cuisine du Manoir", "Une cuisine spacieuse alliant charme rustique et equipements modernes, embaumee d'aromes allechants");
    Location* SalonManoirRDC = LocationNew("Salon du Manoir", "Un salon somptueux aux meubles d'epoque, domine par une cheminee en marbre et des fenetres en ogive");

    //Manoir Sous-sol
    Location* EscalierSousSol = LocationNew("Escalier du Sous-sol", "Un escalier en colimaçon en pierre, plongeant dans les profondeurs obscures du manoir");
    Location* CouloirSousSol = LocationNew("Couloir du Sous-sol", "Un passage etroit aux murs suintants, eclaire par des lampes a gaz vacillantes");
    Location* Piece1SousSol = LocationNew("Piece 1 du Sous-sol", "Une cave voutee remplie d'etageres poussiereuses et de caisses mysterieuses");
    Location* Piece2SousSol = LocationNew("Piece 2 du Sous-sol", "Un ancien laboratoire alchimique, avec des fioles etranges et des instruments enigmatique");

    //Manoir 1er
    Location* HautEscalier1erManoir = LocationNew("Haut de l'Escalier du 1er Etage", "Un palier spacieux orne d'une tapisserie medievale et d'une fenetre en rosace");
    Location* CouloirManoir1er = LocationNew("Couloir du 1er Etage", "Un corridor aux murs tendus de soie, decoré de tableaux impressionnistes et de consoles anciennes, il y a egalement une trappe au plafond qui doit etre a 2m50 du sol");
    Location* Chambre1Manoir = LocationNew("Chambre 1 du Manoir", "Une suite luxueuse avec un lit a baldaquin, des tentures en velours et une vue imprenable sur le jardin");
    Location* Chambre2Manoir = LocationNew("Chambre 2 du Manoir", "Une chambre d'hotes elegante aux tons pastel, meuble dans un style Louis XV");
    Location* SalledeBainManoir = LocationNew("Salle de Bain du Manoir", "Une salle d'eau somptueuse avec une baignoire sur pieds en cuivre et des mosaiques art nouveau");

    //Manoir grenier
    Location* GrenierManoir = LocationNew("Grenier du Manoir", "Un vaste espace sous les combles, rempli d'objets anciens, de malles mysterieuses et de secrets oublies");



    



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
    LocationSetExit(DevantMaison, "ouest" , Rue_basse);
    LocationSetExit(DevantMaison, "est" , Rue_haute);
    
    //direction pour la rue basse
    LocationSetExit(Rue_basse, "est" , DevantMaison);
    LocationSetExit(Rue_basse, "ouest" , Rue_basse);

    //direction pour la rue haute
    LocationSetExit(Rue_haute, "est" , Rue_haute);
    LocationSetExit(Rue_haute, "nord" , JardinManoir);
    LocationSetExit(Rue_haute, "ouest" , DevantMaison);

    //direction du jardinManoir
    LocationSetExit(JardinManoir, "sud", Rue_haute);
    LocationSetExit(JardinManoir, "nord", HallManoirRDC);

    //direction du hall manoir
    LocationSetExit(HallManoirRDC, "sud", JardinManoir);
    LocationSetExit(HallManoirRDC, "nord", CouloirManoirRDC);
    LocationSetExit(HallManoirRDC, "bas", EscalierSousSol);
    LocationSetExit(HallManoirRDC, "ouest", ToiletteManoirRDC);

    //direction toilette
    LocationSetExit(ToiletteManoirRDC, "est", HallManoirRDC);

    //direction couloir rdc
    LocationSetExit(CouloirManoirRDC, "ouest", CuisineManoirRDC);
    LocationSetExit(CouloirManoirRDC, "sud", HallManoirRDC);
    LocationSetExit(CouloirManoirRDC, "est", SalonManoirRDC);

    //direction cuisine
    LocationSetExit(CuisineManoirRDC, "est", CouloirManoirRDC);
    
    //direction salon manoir
    LocationSetExit(SalonManoirRDC, "ouest", CouloirManoirRDC);
    LocationSetExit(SalonManoirRDC, "haut", HautEscalier1erManoir);
    
    //direction de l'escalier 1er étage manoir
    LocationSetExit(HautEscalier1erManoir, "bas", SalonManoirRDC);
    LocationSetExit(HautEscalier1erManoir, "ouest", Chambre2Manoir);
    LocationSetExit(HautEscalier1erManoir, "nord", CouloirManoir1er);

    //direction chambre2
    LocationSetExit(Chambre2Manoir, "est", HautEscalier1erManoir);
    
    //direction couloir manoir 1er
    LocationSetExit(CouloirManoir1er, "sud", HautEscalier1erManoir);
    LocationSetExit(CouloirManoir1er, "ouest", Chambre1Manoir);
    LocationSetExit(CouloirManoir1er, "haut", GrenierManoir);
    LocationSetExit(CouloirManoir1er, "est", SalledeBainManoir);

    //direction chambre1
    LocationSetExit(Chambre1Manoir, "est", CouloirManoir1er);
    
    //direction salle de bain manoir
    LocationSetExit(SalledeBainManoir, "ouest", CouloirManoir1er);

    //direction grenier manoir
    LocationSetExit(GrenierManoir, "bas", CouloirManoir1er);

    //direction escalier sous-sol
    LocationSetExit(EscalierSousSol, "haut", HallManoirRDC);
    LocationSetExit(EscalierSousSol, "bas", CouloirSousSol);

    //direction couloir sous-sol
    LocationSetExit(CouloirSousSol, "haut", EscalierSousSol);
    LocationSetExit(CouloirSousSol, "ouest", Piece1SousSol);
    LocationSetExit(CouloirSousSol, "est", Piece2SousSol);

    //direction des pieces du sous-sol
    LocationSetExit(Piece1SousSol, "est", CouloirSousSol);
    LocationSetExit(Piece2SousSol, "ouest", CouloirSousSol);

        

    //On parcourt tout notre liste d'object et on attribut les objects en fonction de leur nom aux location
  
    while (ObjectList)
    {
        StackObject* currentObject = ObjectList;
        ObjectList = ObjectList->next;
        
        if (strcmp(currentObject->object->name, "pokeball") == 0)
        {
            LocationAddObject(Chambre, currentObject);
        }
        else if (strcmp(currentObject->object->name, "hache") == 0)
        {
            LocationAddObject(Cuisine, currentObject); 
        }
        else if (strcmp(currentObject->object->name, "bol") == 0)
        {
            LocationAddObject(Cuisine, currentObject);   
        }
        else if (strcmp(currentObject->object->name, "cle") == 0)
        {
            LocationAddObject(Hall, currentObject);   
        }
        else if (strcmp(currentObject->object->name, "cle_usee") == 0)
        {
            LocationAddObject(GrenierManoir, currentObject);   
        }
        else if (strcmp(currentObject->object->name, "cle_doree") == 0)
        {
            LocationAddObject(Piece2SousSol, currentObject);   
        }
        else if (strcmp(currentObject->object->name, "echelle") == 0)
        {
            LocationAddObject(Jardin, currentObject);   
        }
         else if (strcmp(currentObject->object->name, "petite_echelle") == 0)
        {
            LocationAddObject(CuisineManoirRDC, currentObject);   
        }
        else if (strcmp(currentObject->object->name, "pied_de_biche") == 0)
        {
            LocationAddObject(JardinManoir, currentObject);   
        }
        else if (strcmp(currentObject->object->name, "balai-brosse") == 0)
        {
            LocationAddObject(ToiletteManoirRDC, currentObject);   
        }
        //ObjectList = ObjectList->next;
        // printf("object actuelle : %s\n", ObjectList->object->name);
    }
    
    

    globalLocationStack = StackPush(globalLocationStack, JardinManoir);
    globalLocationStack = StackPush(globalLocationStack, HallManoirRDC);
    globalLocationStack = StackPush(globalLocationStack, CouloirManoirRDC);
    globalLocationStack = StackPush(globalLocationStack, ToiletteManoirRDC);
    globalLocationStack = StackPush(globalLocationStack, CuisineManoirRDC);
    globalLocationStack = StackPush(globalLocationStack, SalonManoirRDC);
    globalLocationStack = StackPush(globalLocationStack, EscalierSousSol);
    globalLocationStack = StackPush(globalLocationStack, CouloirSousSol);
    globalLocationStack = StackPush(globalLocationStack, Piece1SousSol);
    globalLocationStack = StackPush(globalLocationStack, Piece2SousSol);
    globalLocationStack = StackPush(globalLocationStack, HautEscalier1erManoir);
    globalLocationStack = StackPush(globalLocationStack, CouloirManoir1er);
    globalLocationStack = StackPush(globalLocationStack, Chambre1Manoir);
    globalLocationStack = StackPush(globalLocationStack, Chambre2Manoir);
    globalLocationStack = StackPush(globalLocationStack, SalledeBainManoir);
    globalLocationStack = StackPush(globalLocationStack, GrenierManoir);
    
    
    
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