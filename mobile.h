#ifndef MOBILE_H
#define MOBILE_H

typedef struct 
{
    char *name;
    char *desc;
    Location *location
} Mobile;

extern Mobile *MobileNew(char *name, char *desc);
extern Mobile *MobileDelete(Mobile *m);
extern void MobilePrint(Mobile *m);
extern void MobileMove(Mobile* dir, Location* loc);

#endif // MOBILE_H