#ifndef MOBILE_H
#define MOBILE_H

#include "location.h"
#include "exits.h"
#include <stdbool.h>

typedef struct 
{
    char *name;
    char *desc;
    char *genre;
    Location *location;
    struct StackObject* object;
} Mobile;

extern Mobile *MobileNew(char *name, char *desc);
extern Mobile *MobileDelete(Mobile *m);
extern void MobilePrint(Mobile *m);
extern void MobileMove(Mobile* dir, Location* loc);

extern void directionVers(Mobile* player, Direction dir, char *args, bool memeEndroit);

#endif // MOBILE_H