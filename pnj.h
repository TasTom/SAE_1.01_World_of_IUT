#ifndef OBJECT_H
#define OBJECT_H

#include "location.h"

typedef struct {
    char* nom;
    char* description;
    char** dialogues;
    int nbDialogues;
    
} PNJ;


#endif //OBJECT_H