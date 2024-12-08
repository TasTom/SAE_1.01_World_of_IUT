#include "game.h"
#include "mobile.h"
#include "location.h"
#include <stdlib.h> /* malloc, free, NULL */

/* Initialize everything that makes up the game: player and locations */
Game *GameInit()
{
    Game *ret=malloc(sizeof(Game));
    if(ret)
    {
        ret->player = MobileNew("You", "A very dynamic and adventurous young person!");
       
        Location *startLocation = LocationNew("On the road", "The road continues north and south. You can see a house on the west.");
        
        // Vérification que la création de la Location a réussi
        if (startLocation)
        {
            // Liaison du Mobile du joueur à la Location créée
            MobileMove(ret->player, startLocation);
        }

    }
    return ret;
}

/* correctly deallocate everythig that was dynamically allocated in GameInit */
Game *GameShutdown(Game *g)
{
    if (g)
    {
        g->player=MobileDelete(g->player);
        free(g);
    }
    return (Game*)NULL;
}