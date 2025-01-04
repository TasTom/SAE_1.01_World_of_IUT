#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */
#include "location.h"
#include "mobile.h"
#include "object.h"
#include "stack.h"
#include "stackObject.h"
#include <stddef.h>

Object* ObjectNew(char *name, char *desc, char* utilisation)
{
    Object* ret= (Object *)NULL;
    if (name && desc)
    {
        ret=malloc(sizeof(Object));
        if (ret == NULL) 
        {
            printf("Erreur : allocation memoire echouee\n");
        return NULL;
        }
        ret->name=strdup(name);
        ret->desc=strdup(desc);
        ret->utilisation=strdup(utilisation);
    }
        // Initialisation des directions à NULL
   
    return ret;

}


void ObjectDelete(Object* Obj)
{
    if (Obj)
    {
        if (Obj->name) free(Obj->name);
        if (Obj->desc) free(Obj->desc);
        if (Obj->utilisation) free(Obj->utilisation);
        free(Obj);
    }
}

void ObjectPrint(Object* m)
{
    if (m) printf("%s\n%s\n",m->name,m->desc);
}



//Initialisation des objects dans la stack d'objects
StackObject* ObjectInit()
{   

    StackObject* globalObjectStack = NULL;
    Object* pokeball = ObjectNew("pokeball", "Une sphere avec un bouton , le dessus est rouge et le dessous blanc", "capturer");
    Object* hache = ObjectNew("hache", "Une hache imposante , environ 80cm en acier , sert a fendre des buches ou autre chose", "couper");
    Object* bol = ObjectNew("bol", "Un bol typique pour un the ou des cereales , on peut voir des motifs reguliers blanc et brun", "contenir");
    Object* cleJoueur = ObjectNew("cle", "ca l'air d'etre la cle de votre maison, la cle est argente et legerement usee", "ouvrir votre maison");
    Object* cleCave = ObjectNew("cle_usee", "Elle peut peut-etre ouvrir le manoir ou autre chose, la cle est clairement usee et semble ancienne", "ouvrir cave manoir");
    Object* cleManoir = ObjectNew("cle_doree", "Une cle magnifique doree incrustee d'un rubis, elle semble pouvoir ouvrir une porte solide", "ouvrir manoir");
    Object* echelle = ObjectNew("echelle", "Une echelle de type escabeau a 5 marches en aluminium, ca peut etre utile", "acceder en hauteur");
    Object* petiteEchelle = ObjectNew("petite_echelle", "Une echelle de type escabeau a 3 marches en aluminium, ca peut etre utile", "acceder en hauteur");
    Object* piedBiche = ObjectNew("pied_de_biche", "Un pied de biche de 50cm en acier", "ouvrir");
    Object* balaiBrosse = ObjectNew("balai-brosse", "Un balai-brosse de bonne facture en verre trempé avec une brosse en acier", "arme");

    globalObjectStack = StackObjectPush(globalObjectStack, pokeball);
    globalObjectStack = StackObjectPush(globalObjectStack, hache);
    globalObjectStack = StackObjectPush(globalObjectStack, bol);
    globalObjectStack = StackObjectPush(globalObjectStack, cleJoueur);
    globalObjectStack = StackObjectPush(globalObjectStack, cleCave);
    globalObjectStack = StackObjectPush(globalObjectStack, cleManoir);
    globalObjectStack = StackObjectPush(globalObjectStack, echelle);
    globalObjectStack = StackObjectPush(globalObjectStack, petiteEchelle);
    globalObjectStack = StackObjectPush(globalObjectStack, piedBiche);
    globalObjectStack = StackObjectPush(globalObjectStack, balaiBrosse);
  
    

return globalObjectStack;
}


StackObject* ObjectDestroy(StackObject* stack)
{
    if (StackObjectIsEmpty(stack))
    {
        return (StackObject*)NULL;
    }
    
    while (stack != empty_Objectstack)
    {
        printf("L'objet %s a ete detruit\n" ,stack->object->name);

        stack = StackObjectPop(stack);

        
    }
    return (StackObject*)NULL;
}

//Fonction permettant de chercher dans une stackObject si un objet existe renvoie un booléen
bool findObject(StackObject* allObjects, const char* objName) 
{
    StackObject* current = allObjects;
    while (current) 
    {
        if (strcmp(current->object->name, objName) == 0) 
        {
            return true;
        }
        current = current->next;
    }
    return false;
}

//Fonction permettant de chercher dans une stackObject si un objet à une fonction particulière renvoie un booléen
StackObject* findObjectFonction(StackObject* allObjects, const char* objFonction) 
{
    StackObject* current = allObjects;
    while (current) 
    {
        if (strcmp(current->object->utilisation, objFonction) == 0) 
        {
            return current;
        }
        current = current->next;
    }
    return NULL;
}