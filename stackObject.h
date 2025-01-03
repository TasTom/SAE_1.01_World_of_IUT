#ifndef STACKOBJECT_H
#define STACKOBJECT_H


#include "location.h"
#include <stdlib.h>
#include <stdbool.h> /* true , false*/
#include "object.h"



typedef struct StackObject
{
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
// Stack* lis_Location_depuis_csv(const char* filename, int* location_count, StackObject* allObjects);
extern void LocationAddObject(Location* loc, StackObject* obj);
extern void LocationRemoveObject(Location* loc, StackObject* obj);
// StackObject* findObjectByName(StackObject* allObjects, const char* objName);

extern void MobileAddObject(Mobile* joueur, StackObject* obj);
extern void MobileRemoveObject(Mobile* joueur, StackObject* obj);

extern bool findObject(StackObject* allObjects, const char* objName);
extern StackObject* findObjectFonction(StackObject* allObjects, const char* objFonction);


#endif