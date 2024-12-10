#ifndef STACK_H
#define STACK_H

#include "location.h"

typedef struct
{
    Location* loc;
    struct Stack* next;
    
} Stack;

//Définition des prototypages de fonction
bool StackIsEmpty(Stack stack)


#endif //STACK_H