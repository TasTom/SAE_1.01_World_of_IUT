#ifndef GAME_H
#define GAME_H

#include "mobile.h"


typedef struct
{
    Mobile *player;
    struct Stack* debut;
} Game;

extern Game *GameInit();
extern Game *GameShutdown(Game *g);
#endif // GAME_H
