#ifndef OBJECT_H
#define OBJECT_H


typedef struct Object
{
    char* name;
    char* desc;
    struct Object* object; //Stockage des pointeurs des cellules adjacentes si elles existent
}Object;












#endif