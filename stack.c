#include "location.h"
#include "mobile.h"
#include "stack.h"
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */
#include <stdbool.h> /* true , false*/

//EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS

const Stack* empty_stack = NULL;
Location loc;

//Fonction pour savoir si un stack est un empty stack
bool StackIsEmpty(Stack* stack)
{
return stack == empty_stack;
}

//Fonction insérant un pointeur sur une nouvelle Location sur la pile avec la création d'une nouvelle pile
Stack* StackPush(Stack* stack)
{
char* name,desc;
Location* newLoc = LocationNew(name, desc);
if (newLoc == NULL)
{
    return NULL;      // Gestion d'erreur si l'allocation échoue
}
Stack* newStack = malloc(sizeof(Stack));
    if (newStack == NULL) {
        free(newLoc);
        return NULL;    // Gestion d'erreur si l'allocation échoue
    }
    newStack->loc = newLoc;
    newStack->next = stack;


return newStack;
}


Location* StackHead(Stack stack)
{
LocationDelete(stack.loc);
return Location;
}

Stack* StackPop(Stack* stack)
{

return stack;
}

//EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS EN COURS