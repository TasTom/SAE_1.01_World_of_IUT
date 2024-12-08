#include "location.h"
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */

Location *LocationNew(char *name, char *desc)
{
    Location *ret=(Location*)NULL;
    if (name && desc)/** && where)**/
    {
        ret=malloc(sizeof(Location));
        ret->name=strdup(name);
        ret->desc=strdup(desc);
    }
    return ret;

}


Location *LocationDelete(Location *m)
{
    if (m)
    {
        if (m->name) free(m->name);
        if (m->desc) free(m->desc);
        free(m);
    }
    return (Location *)NULL;
}

void LocaitonPrint(Location *m)
{
    if (m) printf("%s\n%s\n",m->name,m->desc);
}

