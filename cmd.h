#ifndef CMD_H
#define CMD_H

#include "game.h" /* for Game structure */

extern const char prompt[];
char *getInput(); // Function declaration


extern void processCommand(Game *g);


#endif // CMD_H