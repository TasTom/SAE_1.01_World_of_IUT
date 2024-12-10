#ifndef STACK_H
#define STACK_H

#include "location.h"
#include <stdbool.h> /* true , false*/

typedef struct
{
    Location* loc;
    struct Stack* next;
    
} Stack;

//Définition des prototypages de fonction
bool StackIsEmpty(const Stack* stack);
Stack* StackPush(Stack* stack);
Location* StackHead(Stack* stack);
Stack* StackPop(Stack* stack);
#endif //STACK_H