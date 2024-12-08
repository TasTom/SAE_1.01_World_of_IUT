#include <string.h>
#include <stdio.h>

#ifndef LOCATION_H
#define LOCATION_H



typedef struct Location
{
    char* name;
    char* desc;
    struct Location* direction[6]; //Stockage des pointeurs des cellules adjacentes si elles existent
}Location;

extern Location *LocationNew(char *name, char *desc);
extern Location *LocationDelete(Location *m);
extern void LocationPrint(Location *m);

extern Location* LocationInit();




#endif //Location_h