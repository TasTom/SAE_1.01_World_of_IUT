#include <stdio.h> /* for printf in Intro() */
#include "game.h" /* for Game structure and GameInit() */
#include "cmd.h" /* for processCommand() */
#include <locale.h>


void Intro()
{
    printf("Bienvenue sur WorldOfIUT !\n" 
           "Prepare-toi car tu es sur le point de vivre une aventure extraordinaire, effrayante, mais passionnante\n"
           "Cette aventure dependra de t'es choix et tu seras le seul responsable ou peut-etre pas du deroulement des evenements\n" 
           "Si vous etes nouveau dans le jeu, vous pouvez commencer par taper 'help'\n" 
           "Adieu, et que l'esprit des Vosges soit avec vous !\n");
}


int main(int argc, char *argv[])
{
    
    (void)argc;
    (void)argv;
    Intro();
    Game *g=GameInit();
    while(1) processCommand(g);

    return 0;
}
