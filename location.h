#ifndef LOCATION_H
#define LOCATION_H

#include <stdlib.h>  // For malloc and free
#include <string.h>
#include <stdio.h>



typedef struct Location
{
    char* name;
    char* desc;
    struct StackObject* object;
    struct Location* direction[6]; //Stockage des pointeurs des cellules adjacentes si elles existent
}Location;

typedef struct
{
    Location* loc;
    struct Stack* next;
    
} Stack;


extern Location *LocationNew(char *name, char *desc);
void LocationDelete(Location *loc);
extern void LocationPrint(Location *m);
extern Stack* LocationInit();
extern Stack* LocationDestroy(Stack* stack);



#endif //Location_h