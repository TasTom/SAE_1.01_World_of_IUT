#ifndef EXITS_H
#define EXITS_H

/* 
    directions encoded as int. Used as indices in the array of exits for each location 
    NORD==0
    EST==1
    SUD==2
    OUEST==3
    HAUT==4
    BAS==5
    anything other than a correct direction can be encoded as WRONGDIR==-1
    The number of directions can be computed as DOWN-NORTH+1
    A look over all directions can be written as
    for (int i=NORD; i<=BAS; i++)
*/
typedef enum {WRONGDIR=-1,NORD=0,EST=1,SUD=2,OUEST=3,HAUT=4,BAS=5} Direction;
/* translate a string into a DIRECTION. Letter case does not matter */
extern Direction strtodir(char *name);

/* return the direction as a string. Return NULL if the direction is invalid */
extern char *dirtostr(Direction d);

#endif // EXITS_H