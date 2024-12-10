CC=gcc
CFLAGS=-W -Wall -pedantic -std=c99 -g


SRCS= WorldOfIUT.c cmd.c mobile.c game.c exits.c location.c stack.c
OBJS=$(SRCS:.c=.o)
HEADERS= cmd.h game.h exits.h mobile.h location.h stack.h

all: RPG_TAS_SCHMITT

RPG_TAS_SCHMITT: $(OBJS)
			$(CC) -o $@ $^ $(CFLAGS)

%.o: %.c $(HEADERS)
	$(CC) -c $< $(CFLAGS)


clean:
	/bin/rm *.o RPG_TAS_SCHMITT

.PHONY: all clean