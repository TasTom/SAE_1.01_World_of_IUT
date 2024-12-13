#ifndef STACK_H
#define STACK_H

#include "location.h"
#include <stdlib.h>
#include <stdbool.h> /* true , false*/



//Définition des prototypages de fonction
bool StackIsEmpty(const Stack* stack);
Stack* StackPush(Stack* stack, Location* loc);
Location* StackHead(Stack* stack);
Stack* StackPop(Stack* stack);

#endif //STACK_H