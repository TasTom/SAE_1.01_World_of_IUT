#include <stdio.h> /* for printf in Intro() */
#include "game.h" /* for Game structure and GameInit() */
#include "cmd.h" /* for processCommand() */
#include <Windows.h>

void Intro()
{
    printf("Bienvenue sur WorldOfIUT !\n" 
           "Prépare-toi car tu es sur le point de vivre une aventure extraordinaire, tu es sur le point de vivre extraordinaire, effrayant, mais passionnant\n"
           "aventures...\n" 
           "Si vous êtes nouveau dans le jeu, vous pouvez commencer par taper 'aide'\n" 
           "Adieu, et que l'esprit des Vosges soit avec vous !\n");
}


int main(int argc, char *argv[])
{
    SetConsoleOutputCP(65001);
    (void)argc;
    (void)argv;
    Intro();
    Game *g=GameInit();
    while(1) processCommand(g);
    return 0;
}
