#include "game.h"
#include "mobile.h"
#include "location.h"
#include "stack.h"
#include "object.h"
#include "stackObject.h"
#include <stdlib.h> /* malloc, free, NULL */

/* Initialize everything that makes up the game: player and locations and object*/
Game *GameInit()
{
    Game *ret=malloc(sizeof(Game));
    if(ret)
    {
        ret->player = MobileNew("Vous", "Quelle belle personne que vous etes, grand et fort");
        
        StackObject* stackObject = ObjectInit();
        Stack* initLoc = LocationInit(stackObject) ;
        Location* startLocation = StackHead(initLoc);
        ret->debut = (struct Stack*)initLoc;
        // Vérification que la création de la Location a réussi
        if (startLocation)
        {
            // startLocation->object = stackObject;
            // Liaison du Mobile du joueur à la Location créée
            MobileMove(ret->player, startLocation);
        }
        else
        printf("Une erreur a eu lieu lors de la creation des zones\n");
    }
    return ret;
}

/* correctly deallocate everythig that was dynamically allocated in GameInit */
Game *GameShutdown(Game *g)
{   

    if (g)
    {
        Stack* stack = (Stack*)g->debut;
        StackObject* object = g->player->object;
        g->player=MobileDelete(g->player);
        // printf("########WORKING############\n");
        ObjectDestroy(object);
        // printf("########WORKING############\n");
        
        
        LocationDestroy(stack);
    }
    return (Game*)NULL;
}