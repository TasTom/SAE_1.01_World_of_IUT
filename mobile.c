#include "mobile.h"
#include "location.h"
#include <string.h> /* strdup */
#include <stdio.h> /* printf */
#include <stdlib.h> /* malloc, free */

//création et allocation mémoire d'un Mobile
Mobile *MobileNew(char *name, char *desc)
{
    Mobile *ret=(Mobile*)NULL;
    if (name && desc)/** && where)**/
    {
        ret=malloc(sizeof(Mobile));
        ret->name=strdup(name);
        ret->desc=strdup(desc);
    }
    return ret;
}

//suppresion d'un mobile en le désalouant
Mobile *MobileDelete(Mobile *m)
{
    if (m)
    {
        if (m->name) free(m->name);
        if (m->desc) free(m->desc);
        free(m);
    }
    return (Mobile *)NULL;
}

//affichage du mobile avec son nom et sa description
void MobilePrint(Mobile *m)
{
    if (m) printf("%s\n%s\n",m->name,m->desc);
}

//Déplace le mobile à une nouvelle position
void MobileMove(Mobile* dir, Location* newloc)
{
    if (dir != NULL)
    {
        if (dir->location != newloc)
        {
            dir->location = newloc;
        }
        else
        printf("Je suis deja dans cette endroit...\n");
        
    }
}