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
    Object* ret=(Object *)NULL;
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




StackObject* ObjectInit()
{   

    StackObject* globalObjectStack = NULL;
    Object* pokeball = ObjectNew("Poke ball", "Une sphere avec un bouton , le dessus est rouge et le dessous blanc", "Capturer");

    globalObjectStack = StackObjectPush(globalObjectStack, pokeball);
    // globalLocationStack = StackPush(globalLocationStack, Rue_haute);
    // globalLocationStack = StackPush(globalLocationStack, DevantMaison);
    // globalLocationStack = StackPush(globalLocationStack, Jardin);
    // globalLocationStack = StackPush(globalLocationStack, Hall);
    // globalLocationStack = StackPush(globalLocationStack, Cuisine);
    // globalLocationStack = StackPush(globalLocationStack, Salon);
    // globalLocationStack = StackPush(globalLocationStack, Chambre);
    

    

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