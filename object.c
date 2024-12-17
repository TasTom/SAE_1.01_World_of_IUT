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
    Object* pokeball = ObjectNew("pokeball", "Une sphere avec un bouton , le dessus est rouge et le dessous blanc", "Capturer");
    Object* hache = ObjectNew("hache", "Une hache imposante , environ 80cm en acier , sert a fendre des buches ou autre chose", "couper");
    Object* bol = ObjectNew("bol", "Un bon typique pour un the ou des cereales , on peut voir des motifs reguliers blanc et brun", "contenir");


    globalObjectStack = StackObjectPush(globalObjectStack, pokeball);
    globalObjectStack = StackObjectPush(globalObjectStack, hache);
    globalObjectStack = StackObjectPush(globalObjectStack, bol);

    

return globalObjectStack;
}








StackObject* ObjectDestroy(StackObject* stack)
{
    
    while (stack != empty_Objectstack)
    {
        // printf("La location %s a ete detruit\n" ,stack->loc->name);
        // ObjectDelete(stack.);
        stack = StackObjectPop(stack);
    }
    return NULL;
}

// Stack* LocationDestroy(Stack* stack)
// {
    
//     while (stack != empty_stack)
//     {
//         // printf("La location %s a ete detruit\n" ,stack->loc->name);
//         LocationDelete(stack->loc);
//         stack = StackPop(stack);
//     }
//     return NULL;
// }