#include "object.h"
#include "location.h"
#include "mobile.h"
#include "stack.h"
#include "stackObject.h"
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */
#include <stdbool.h> /* true , false*/


const StackObject* empty_stack = NULL;


//Fonction pour savoir si un stack est un empty stack
bool StackObjectIsEmpty(StackObject* stack)
{
return stack == empty_stack;
}

//Fonction insérant un pointeur sur une nouvelle Location sur la pile avec la création d'une nouvelle pile
StackObject* StacObjectPush(StackObject* stack, Location* loc)
{
    StackObject* newStack = (StackObject*)malloc(sizeof(StackObject*));

    newStack->loc = loc;
    newStack->next = (struct Stack*)stack;

    return newStack;
}

//Permet de récupérer une location sur la pile sans remonter la pile
Location* StackPushHead(StackObject* stack)
{
 
    if (StackIsEmpty(stack))
        return NULL;

    return stack->loc;
}

//Fonction détruisant la pile en haut et renvoie la pile suivante
StackObject* StackPushPop(StackObject* stack)
{
    if (StackIsEmpty(stack))
    return NULL;

    StackObject* frontStack = (StackObject* )stack->next;
    free(stack);
    return frontStack;
}