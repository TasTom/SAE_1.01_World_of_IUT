#ifndef STACKOBJECT_H
#define STACKOBJECT_H



#include "location.h"
#include <stdlib.h>
#include <stdbool.h> /* true , false*/



typedef struct StackObject
{
    Location* loc;
    struct StackObject* next;
    
} StackObject;


//Définition des prototypages de fonction et const
extern const StackObject* empty_stack;

bool StackObjectIsEmpty(StackObject* stack);
StackObject* StacObjectPush(StackObject* stack, Location* loc);
Location* StackPushHead(StackObject* stack);
StackObject* StackPushPop(StackObject* stack);






#endif