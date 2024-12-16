#ifndef STACKOBJECT_H
#define STACKOBJECT_H


#include "location.h"
#include <stdlib.h>
#include <stdbool.h> /* true , false*/
#include "object.h"



typedef struct StackObject
{
    Location* loc;
    Object* object;
    struct StackObject* next;
} StackObject;


//Définition des prototypages de fonction et const
extern const StackObject* empty_Objectstack;

bool StackObjectIsEmpty(StackObject* stack);
StackObject* StackObjectPush(StackObject* stack, Object* object);
Object* StackObjectHead(StackObject* stack);
StackObject* StackObjectPop(StackObject* stack);
extern StackObject* ObjectInit();
extern StackObject* ObjectDestroy(StackObject* stack);
extern Stack* LocationInit(StackObject* Objects);
void LocationAddObject(Location* loc, StackObject* obj);



#endif