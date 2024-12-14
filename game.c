#include "game.h"
#include "mobile.h"
#include "location.h"
#include "stack.h"
#include <stdlib.h> /* malloc, free, NULL */

/* Initialize everything that makes up the game: player and locations */
Game *GameInit()
{
    Game *ret=malloc(sizeof(Game));
    if(ret)
    {
        ret->player = MobileNew("Vous", "Quelle belle personne que vous etes, grand et fort");
       
        Stack* initLoc = LocationInit() ;
        Location* startLocation = StackHead(initLoc);
        ret->debut = (struct Stack*)initLoc;
        // Vérification que la création de la Location a réussi
        if (startLocation)
        {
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
        g->player=MobileDelete(g->player);
        Stack* stack = (Stack*)g->debut;
        LocationDestroy(stack);
    }
    return (Game*)NULL;
}