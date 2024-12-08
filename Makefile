CC=gcc
CFLAGS=-W -Wall -pedantic -std=c99 -g


SRCS= WorldOfIUT.c cmd.c mobile.c game.c exits.c location.c
OBJS=$(SRCS:.c=.o)
HEADERS= cmd.h game.h exits.h mobile.h location.h

all: WorldOfIUT

WorldOfIUT: $(OBJS)
			$(CC) -o $@ $^ $(CFLAGS)

%.o: %.c $(HEADERS)
	$(CC) -c $< $(CFLAGS)


clean:
	/bin/rm *.o WorldOfIUT

.PHONY: all clean