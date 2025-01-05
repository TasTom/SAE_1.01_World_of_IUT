CC=gcc
CFLAGS=-W -Wall -pedantic -std=c99 -g -D _POSIX_C_SOURCE=200809L


SRCS= WorldOfIUT.c cmd.c mobile.c game.c exits.c stack.c location.c object.c stackObject.c askii_art.c
OBJS=$(SRCS:.c=.o)
HEADERS= stack.h cmd.h game.h exits.h mobile.h location.h object.h stackObject.h askii_art.h

all: RPG_TAS_SCHMITT

RPG_TAS_SCHMITT: $(OBJS)
			$(CC) -o $@ $^ $(CFLAGS)

%.o: %.c $(HEADERS)
	$(CC) -c $< $(CFLAGS)


clean:
	/bin/rm *.o RPG_TAS_SCHMITT

.PHONY: all clean