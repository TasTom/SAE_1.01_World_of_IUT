#ifndef OBJECT_H
#define OBJECT_H

struct StackObject;

typedef struct
{
    char* name;
    char* desc;
    char* utilisation;
}Object;



extern Object* ObjectNew(char *name, char *desc, char* utilisation);
extern void ObjectDelete(Object* Obj);
extern void ObjectPrint(Object* m);








#endif