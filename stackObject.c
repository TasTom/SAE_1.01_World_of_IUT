
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */
#include <stdbool.h> /* true , false*/

#include "mobile.h"
#include "stack.h"
#include "stackObject.h"
#include "location.h"



const StackObject* empty_Objectstack = NULL;


//Fonction pour savoir si un stack est un empty stack
bool StackObjectIsEmpty(StackObject* stack)
{
return stack == empty_Objectstack;
}

//Fonction insérant un pointeur sur une nouvelle Location sur la pile avec la création d'une nouvelle pile
StackObject* StackObjectPush(StackObject* stack, Object* object)
{
    StackObject* newStack = malloc(sizeof(StackObject));
    newStack->object = object;
    newStack->next = stack;
    newStack->loc = NULL;

    return newStack;
}

//Permet de récupérer un object sur la pile sans remonter la pile
Object* StackObjectHead(StackObject* stack)
{
 
    if (StackObjectIsEmpty(stack))
        return NULL;

    return stack->object;
}

//Fonction détruisant la pile en haut et renvoie la pile suivante
StackObject* StackObjectPop(StackObject* stack)
{
    if (StackObjectIsEmpty(stack))
    return NULL;

    StackObject* frontStack = (StackObject* )stack->next;
    free(stack);
    return frontStack;
}