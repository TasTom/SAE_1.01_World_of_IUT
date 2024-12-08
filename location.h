#ifndef LOCATION_H
#define LOCATION_H

typedef struct Location
{
    char *name;
    char *desc;
}Location;

extern Location *LocationNew(char *name, char *desc);
extern Location *LocationDelete(Location *m);
extern void LocaitonPrint(Location *m);

#endif //Location_h