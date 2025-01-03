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


    globalObjectStack = StackObjectPush(globalObjectStack, pokeball);
    globalObjectStack = StackObjectPush(globalObjectStack, hache);
    globalObjectStack = StackObjectPush(globalObjectStack, bol);
    globalObjectStack = StackObjectPush(globalObjectStack, cleJoueur);
    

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