#define _GNU_SOURCE

#include "cmd.h"
#include "mobile.h" /* Mobile type for player management */
#include "exits.h" /* getDir and DIRECTION type */
#include "location.h" /* locationprint */
#include "game.h"
#include "stackObject.h"
#include <stdio.h> /* printf and stdin */
#include <string.h> /* strtok, strlen */
#include <strings.h> /* strcasecmp */
#include <stdlib.h> /* exit and free */
#include <stdbool.h>

const char prompt[]="-->";
static const char sep[]="     \n";

/* 
    read a line from standard input and return it. 
    The returned string was allocated using malloc and free must be called for deallocation 
*/
char *getInput() {
    char *line = malloc(256);
    if (line == NULL) return NULL;

    printf("%s ", prompt);
    if (fgets(line, 256, stdin) == NULL) {
        free(line);
        return NULL;
    }

    size_t len = strlen(line);
    if (len > 0 && line[len - 1] == '\n') {
        line[len - 1] = '\0';
    }

    return line;
}



/* react to command "help": print the help message and return */
void cmdHelp()
{
    printf(
        "Guide du jeu textuel\n"
        "Pour jouer, Entrez une commande apres la saisie '-->'\n"
        "Commande possible:\n"
        "- help:              Pour avoir cette aide\n"
        "- quit:              Pour quitter le jeu\n"
        "- look <where>:      Pour regarder des endroits, des objets, etc. Utilisez 'look autour' pour regarder la\n"
        "                     pièce actuelle, 'look moi' pour vous regarder, etc\n"
        "                     'look <dir>' pour regarder dans la direction donnée (par exemple, 'look est' pour\n"
        "                     regarder vers l'est depuis la piece actuelle). Les directions autorisées sont le nord, le sud,\n"
        "                     l'est, l'ouest, le haut et le bas.\n"
        "- go <dir>:          Pour vous diriger dans la direction souhaitée\n"
        "- issues:            Pour vous indiquer les issues possibles et les directions associees\n"
        "- prendre <objets>:  Prend un objet dans votre inventaire\n"
        "- lacher <object>    Vous permet de lacher un object dans votre emplacement actuel\n "
        "- inventaire:        Liste vos items actuelles\n"
    );
}

/* react to command "quit": properly shuts the game down using GameShutdown and exit */
void cmdQuit(Game *game)
{
	game=GameShutdown(game);
    exit(0);
}

/* 
    react to command "look". What to look is provided by args. It may be:
    - me: have a look at yourselves
    - around: look at the place you're in
    - <direction>: take a peek in the given direction
    - else just print "You look at <args>"
 */
void cmdLook(Game *game, char *args)
{   
    Direction dir=strtodir(args);
    Mobile *player=game->player;
    StackObject* obj = NULL;
    StackObject* playerObject = game->player->object;
    StackObject* locObject = game->player->location->object;
    

    if (!args || strlen(args)==0) 
    {
        printf("Vous devez me dire quoi regarder (cf 'Help')\n");
        return;
    }
    else if (!strcasecmp(args,"moi"))
    {
        MobilePrint(player);
        return;
    }
    else if (!strcasecmp(args,"autour"))
    {
				LocationPrint(player->location); //on regarde le dernier changement de la localisation du joueur et on l'affiche
                return;
    }
    else if (player->location->direction[dir] != NULL && dirtostr(dir) != NULL)
    {
        Location* locationsuivante = player->location->direction[dir]; //récupération du nom de la cellule ciblé
        printf("Vous semblez apercevoir %s \n", locationsuivante->name); //affichage du nom
        return;
    }
    else if (locObject || playerObject)  //Affichage d'un objet dans une location ou sur le joueur avec look <objet>
    {
        if(locObject) //Pour les objets de la location
        {
            while (locObject || obj)
            {
                if (strcmp(args, locObject->object->name) == 0)
                {
                    obj = locObject;

                    printf("%s :\n %s \n", obj->object->name , obj->object->desc);
                    return;
                }
                // printf("%s\n",locObject->object->name);
                locObject = locObject->next;
            }
        }
        else if (playerObject)    //Pour les objets du joueur
        {
            // bool objetchercherPlayer = ;
            obj = NULL;
            while (playerObject || obj)
            {   
                
                if (strcmp(args, playerObject->object->name) == 0)
                {
                    obj = playerObject;

                    printf("%s :\n %s \n", obj->object->name , obj->object->desc);
                    return;
                }
        
                playerObject = playerObject->next;
            }
            
        }
    }
    printf("Vous regarder %s, vous remarquer rien. Je devrais peut-etre regarder ailleurs\n",args); // default message
}

/* react to command "go". The direction to move in is given by args */
void cmdGo(Game *game,char *args)
{
    if (!args || strlen(args)==0) 
    {
        printf("Vous devez indiquer une direction (cf 'Help')\n");
        return;
    }

    Mobile *player=game->player; //definition de notre mobile de travail
    Direction dir=strtodir(args);
    Location* locationsSuivante = player->location->direction[dir];
    bool memeEndroit = (locationsSuivante == player->location);

    if (dir == WRONGDIR || dirtostr(dir) == NULL) printf("Vous ne pouvez pas allez vers %s...\n",args);
    
    else if ( locationsSuivante != NULL && !memeEndroit) //Exclusion des cas NULL et si la direction et si la location pointé est la même
    {
        if ((strcmp(locationsSuivante->name, "Votre jardin") == 0 && strcmp(player->location->name, "Hall") == 0) || (strcmp(locationsSuivante->name, "Hall") == 0 && strcmp(player->location->name, "Votre jardin") == 0)) //Condition pour les deux sens
        {
            if (findObjectFonction(player->object, "ouvrir votre maison") != NULL) //Utilisation de l'objet cle qui possède l'utilisation ouvrir votre maison
            {
                StackObject* ObjectUtilise = findObjectFonction(player->object, "ouvrir votre maison"); //récupère l'objet utilisé
                MobileMove(player, locationsSuivante);
                printf("Vous utiliser votre %s pour %s et vous vous deplacez vers %s\n", ObjectUtilise->object->name, ObjectUtilise->object->utilisation, player->location->name); // Affichage avec les paramètres nom et utilisation
            }
            else
            printf("Je ne peux pas y acceder, il me manque quelque chose...\n");
            
        }
        else
        {
        MobileMove(player, locationsSuivante); //Nouvelle position du player
        printf("Vous vous deplacez vers %s\n", player->location->name);
        }
    }
    else if (memeEndroit)
    {
        printf("Je ne pense pas que ce soit une bonne idee de continuer dans cette direction... Je devrais peut-etre allez ailleurs\n");
    }
    else
    {
        printf("Vous ne pouvez pas aller dans cette direction depuis votre position actuelle.\n");
    }
    
}

//Fonction pour déterminer les chemins possibles et les indiquer aux joueurs
void cmdIssues(Game *game)
{
    Location** possibilite = game->player->location->direction;  //Utilisation d'un double pointeur pour un pointeur d'un tableau de plusieurs chaine de caractère.
    int destination = 0;
    char* direction;
    while (destination < 6)
    {
        direction = dirtostr(destination); //transform un int en direction(char) fonction dans exits.c
        if (possibilite[destination]) //SI un chemin existe != NULL
            printf("Vous pouvez possiblement aller vers %s (%s)\n", possibilite[destination]->name, direction); //Affichage sur la console de l'endroit possible et de la direction de cette dernière

        destination++; //passage aux autres chemins
    }
}

//Fonction permettant de transférer un object de la pile d'object de la location dans la pile d'object du joueur
void cmdPrendre(Game* game , char* object)
{
    StackObject* obj = NULL;
    StackObject* objloc = game->player->location->object;
    if (!object)
    {
        printf("Je dois savoir quoi prendre ?\n");
    }

    while (objloc || obj)
    {
        // printf("###################");
        
        if (strcmp(object, objloc->object->name)== 0)
        {
            obj = objloc;

            printf("Vous prenez sur vous : %s \n", obj->object->name);
            MobileAddObject(game->player, obj);
            LocationRemoveObject(game->player->location, obj);
            return;
        }
       
        objloc = objloc->next;
    }
    if (!objloc)
    {
        printf("Il ne semble pas y avoir l'object '%s' ici\n",object);
    }
}

void cmdLacher(Game* game , char* object)
{
    StackObject* obj = NULL;
    StackObject* objplayer = game->player->object;
    if (!object)
    {
        printf("Je dois savoir quoi lacher ?\n");
        return;
    }
    while (objplayer || obj)
    {
        
        
        if (strcmp(object, objplayer->object->name)== 0)
        {
            obj = objplayer;

            printf("Vous lacher l'objet suivant : %s \n", obj->object->name);
            MobileRemoveObject(game->player, obj);
            // printf("###################\n");
            LocationAddObject(game->player->location, obj);
            return;
        }
       
        objplayer = objplayer->next;
    }
    if (!objplayer)
    {
        printf("Je n'ai pas sur moi l'object '%s' \n",object);
    }

}




void cmdInventaire(Game* game)
{
    StackObject* objectsJoueur = game->player->object;

    printf("Voici votre inventaire :\n");

    while (objectsJoueur != NULL)
    {
        printf("- %s .\n", objectsJoueur->object->name);
        objectsJoueur = objectsJoueur->next;
    }
}

/* 
    parse the input line in two words: the first word is the command and the second is the argument
    line and game must be non-null pointers for anything to happen 
*/
void parseAndExecute(char *line, Game *game)
{
    if (line && game) /* check pointers validity */
    {
        char *name=strtok(line,sep); /* extract first word = command */
        if (name) // null pointer if line just contains a return (empty line)
        {
            char *args=strtok(NULL,sep); /* extract the second word = argument. The rest of the line is disregarded */
            /* call the appropriate function, depending on the command */
            if (!strcasecmp(name,"help")) cmdHelp(); /* cmd=="help" -> call cmdHelp() */
            else if (!strcasecmp(name,"quit")) cmdQuit(game); /* cmd=="quit" -> call cmdQuit(). Also properly shuts the game down */
            else if (!strcasecmp(name,"look")) cmdLook(game,args); /* cmd=="look" -> call cmdLook(). args specify where/what to look. game contains the necessary info about stuff to look at */
            else if (!strcasecmp(name,"go")) cmdGo(game,args); /* cmd="go" -> call cmdGo(). args specify where to go. game contains info about locations and will update the player's location */
            else if (!strcasecmp(name,"issues")) cmdIssues(game); /* cmd="issues" -> Appel de cmdIssues. Indique sur le terminal ce qu'on peut faire / ou sortir à partir de notre emplacement */
            else if (!strcasecmp(name,"prendre")) cmdPrendre(game,args); /* cmd="prendre" prends un objet dans la location et le place dans le stackobjet du joueur */ 
            else if (!strcasecmp(name,"lacher")) cmdLacher(game,args); /* cmd="lacher" lache un objet dans le stack objet de la location actuelle depuis la stackobjet du joueur */
            else if (!strcasecmp(name,"inventaire")) cmdInventaire(game); /* cmd="inventaire" Lis simplement tous les objets du joueur */
            else printf("Commande non trouve. Essayez 'help'\n");
        }
        else printf("Commande non trouve. Essayez 'help'\n");
    }
}

/* reads a user input command line and process to progress in the game */
void processCommand(Game *g)
{
    char *s=getInput(); /* reads a user input line */
    parseAndExecute(s,g); /* process it, and move in the game */
    if (s) free(s); /* deallocate the string from getInput() */
}
