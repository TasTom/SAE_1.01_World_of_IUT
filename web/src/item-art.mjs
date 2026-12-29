// One small coloured drawing per object. Each entry: the colour of its lines, the
// colours of some characters, then the drawing itself, in ASCII only.
// How to add one: docs/EQUIPMENT.md.
import { TALE_PIECES } from './tales/index.mjs';
const art = {};
const draw = (id, base, tint, raw) => {
  const lines = raw.replace(/^\n/, '').replace(/\n$/, '').split('\n');
  art[id] = { base, tint, lines };
};
const r = String.raw;

// --- Start of the road
draw('rustblade', 'copper', { '=': 'wood', '|': 'wood' }, r`
        /
      _/
    _/
 =_/
 |=
`);
draw('ironblade', 'steel', { '=': 'gold', '#': 'wood' }, r`
     /\
     ||
     ||
   ==++==
     ##
`);
draw('cinderblade', 'grey', { '*': 'orange', '=': 'red', '#': 'wood', "'": 'gold' }, r`
   ' /\ '
     |*|
   '|*|
   ==*==
     #
`);
draw('coat', 'wood', { ':': 'grey', o: 'gold' }, r`
   _/--\_
  / : o  \
 /| : o  |\
  | :    |
  |_/\/\_|
`);
draw('mail', 'steel', { o: 'grey' }, r`
   _/  \_
  /ooooooo\
 /|ooooooo|\
  |ooooooo|
  |_______|
`);
draw('tonic', 'ice', { '~': 'red', '+': 'white', '=': 'wood' }, r`
     ==
     ||
    /  \
   /~~~~\
   \_+__/
`);
draw('elixir', 'gold', { '~': 'violet', '*': 'white', '=': 'wood' }, r`
    _==_
    \  /
    /~~\
   |~~*~|
   |~*~~|
    \__/
`);
draw('abbeykey', 'gold', { '+': 'white' }, r`
   .--.
  | ++ |
   '--'
    ||
    ||=
    ||==
`);
draw('key', 'wood', { '*': 'green', o: 'ice' }, r`
   _.--._
  / *  * \
 |  \oo/  |
 |  /oo\  |
  \_*__*_/
`);
draw('moonleaf', 'green', { '(': 'white', '.': 'ice' }, r`
       /\
      / /
   . ( / .
    \(/
     | .
`);
draw('ember', 'orange', { '*': 'gold', '.': 'red', '#': 'grey' }, r`
   . .
    * .
   (**)
  (****)
  ##..##
`);
draw('coast.lair.key', 'steel', { '~': 'blue', o: 'gold' }, r`
   __
  /o \___
  \__/-+-+
   ~~  ' '
  ~~~~
`);
draw('bone.lair.key', 'bone', { '#': 'wood', '.': 'grey' }, r`
   ####
   |  |
   | .|
    \ .\
     \  \
      '-.\
`);
draw('hour.lair.key', 'gold', { '*': 'white' }, r`
  /\    /\
 (  \**/  )
  \_/||\_/
     ||
     []
`);

// --- Prizes of the dungeons
draw('fen.lair.prize', 'green', { '~': 'blue', '|': 'wood', o: 'copper' }, r`
  _/|  |\_
 /~o|  |o~\
 \~~|~~|~~/
  |~|~~|~|
  |_|__|_|
`);
draw('peaks.lair.prize', 'copper', { '|': 'wood', '*': 'gold', "'": 'gold' }, r`
 ' ______ '
  |  **  |
  |__**__|
 '   ||   '
     ||
     ||
`);
draw('coast.lair.prize', 'blue', { o: 'gold', '#': 'steel', '~': 'sea' }, r`
   /####\
  /| oo |\
 / | oo | \
 \ | oo | /
   |~~~~|
`);
draw('dunes.lair.prize', 'dark', { '.': 'white', '=': 'gold', '#': 'wood' }, r`
        /)
      /./
    / /
  / ./
 =\/
 #=
`);
draw('frost.lair.prize', 'ice', { v: 'green', '*': 'white', '"': 'green' }, r`
    \  /
   _|--|_
  / *v * \
 |  \|/ * |
 |*  |  " |
  \_"|"__/
`);
draw('wild.lair.prize', 'wood', { '*': 'pink', o: 'green' }, r`
   *o  /*
    \ / o
   o \/
  *-_/
     \
      \
`);
draw('ash.lair.prize', 'grey', { x: 'red', o: 'orange' }, r`
   _/xx\_
  /oxoxoxo\
 |xo o  xox|
  |xo xoxo|
   \oxoxo/
`);
draw('veil.lair.prize', 'steel', { '"': 'violet', '=': 'violet', o: 'gold' }, r`
      /|
     / |
    / /  ""
   /_/   "
  =o=   ""
   =
`);
draw('moor.lair.prize', 'violet', { '^': 'white', '*': 'gold', '#': 'red' }, r`
   ^^^^^^
  ^^/**\^^
  /#|  |#\
 /##|  |##\
 ^^^^  ^^^^
`);
draw('gold.lair.prize', 'wood', { o: 'steel', '#': 'gold' }, r`
     oo____
    o     |
   ##     |
   ##     |
   ##     |
          |
`);
draw('bone.lair.prize', 'bone', { '|': 'grey', o: 'white' }, r`
   __oo__
  /==||==\
 /==(oo)==\
  \==||==/
   ==oo==
    -||-
`);
draw('spore.lair.prize', 'wood', { '(': 'blue', '<': 'blue', ')': 'violet', '>': 'violet', '.': 'white' }, r`
  . (( )) .
   ((<>))
     ||
     ||
     ||
     ''
`);
draw('rust.lair.prize', 'orange', { '|': 'wood', J: 'wood', '.': 'ice', '*': 'red' }, r`
  .  *  .
   /\*/\
  /  *  \
 '-'-|-'-'
     |
     J
`);
draw('reef.lair.prize', 'sea', { '(': 'pink', ')': 'pink', '~': 'blue', o: 'white' }, r`
  _\ ~~ /_
 ( ( o  ) )
 (( (oo) ))
  \( ~~ )/
   \_~~_/
`);
draw('hour.lair.prize', 'gold', { '|': 'steel', '/': 'steel', '\\': 'steel', o: 'white' }, r`
     /\
    /  \
    \||/
     ||
    (oo)
     ||
`);

// --- Marches noyees
draw('fen.material', 'dark', { '"': 'green', '@': 'wood' }, r`
   "    "
  _"____"_
 /@)______)
 \@)______)
`);
draw('fen.relic', 'wood', { '~': 'blue', o: 'gold' }, r`
    .-|-.
   / \|/ \
  |---o---|
   \ /|\ /
  ~~'-|-'~~
`);
draw('fen.weapon', 'sea', { '=': 'wood', '#': 'wood', '~': 'blue' }, r`
     ___
    |  /
    | /
    |/~
   ==~
    #
`);
draw('fen.armor', 'green', { '=': 'wood', '"': 'gold' }, r`
   "" ""
  /||||||\
  |======|
  ||||||||
  |======|
  ''''''''
`);
// --- Monts de Fer
draw('peaks.material', 'grey', { '*': 'copper', '+': 'orange' }, r`
     __
   _/* \_
  / +  * \
 /_*__+___\
`);
draw('peaks.relic', 'copper', { o: 'gold' }, r`
     __
    (  )
     ||
     ||
    /oo\
    \__/
`);
draw('peaks.weapon', 'steel', { '|': 'wood', '#': 'copper' }, r`
   ____##
  |    ##|
  |____##|
     ||
     ||
`);
draw('peaks.armor', 'copper', { o: 'gold', '-': 'orange' }, r`
   __  __
  /o \/ o\
 / ------ \
  |------|
   \o__o/
`);
// --- Cote des lanternes
draw('coast.material', 'sea', { '.': 'white', '#': 'green' }, r`
   __
  /. \  _
  \__/ /#\
    _  \_/
   (.)
`);
draw('coast.relic', 'ice', { '*': 'gold', '=': 'copper' }, r`
   =====
  /  *  \
 |  ***  |
  \  *  /
   =====
`);
draw('coast.weapon', 'steel', { ')': 'gold', '#': 'wood', '*': 'gold' }, r`
      _.-'
    .' /
   / /
  //  *
 #))
`);
draw('coast.armor', 'blue', { '~': 'white', '.': 'ice' }, r`
   .\__/.
  /  ||  \
 / ~ || ~ \
 |~ ~||~ ~|
 '~~~''~~~'
`);
// --- Sables de verre
draw('dunes.material', 'gold', { '.': 'white', '/': 'amber' }, r`
     /|
    /.| /\
   / .|/. \
  /___\____\
`);
draw('dunes.relic', 'red', { '*': 'gold', '_': 'amber' }, r`
      *
     /|
    / |
   /  |
  (o  /
 __'-'____
`);
draw('dunes.weapon', 'amber', { '|': 'wood', '.': 'white' }, r`
   .-----.
  /  .--.|
 /_-'    |
         |
         |
         |
`);
draw('dunes.armor', 'amber', { v: 'red', V: 'gold' }, r`
   _/  \_
  /VvVvVv\
  |vVvVvV|
  |VvVvVv|
   \VvVv/
`);
// --- Couronne de givre
draw('frost.material', 'ice', { '*': 'white' }, r`
    \ | /
   --\*/--
   --/*\--
    / | \
`);
draw('frost.relic', 'wood', { '*': 'white', v: 'green' }, r`
      v
     (|
    /  \
   | *  |
    \__/
`);
draw('frost.weapon', 'ice', { '|': 'bone', '~': 'green', '=': 'violet' }, r`
     /\
    /  \
    \  /~
   ==||==
   ~ ||
     ||
`);
draw('frost.armor', 'ice', { '~': 'green', '=': 'violet', o: 'white' }, r`
   _/oo\_
  /~~~~~~\
 / ====== \
  |~~~~~~|
  |======|
`);
// --- Sylve des geants
draw('wild.material', 'wood', { '~': 'amber', '|': 'copper' }, r`
   /|~~|\
  / |~ | \
  | |~~| |
  \ | ~| /
   \|__|/
`);
draw('wild.relic', 'amber', { a: 'wood', '.': 'white' }, r`
    ____
   /.   \
  | aAa  |
  |  a a |
   \____/
`);
draw('wild.weapon', 'wood', { '|': 'white', '/': 'steel', '\\': 'steel' }, r`
    /)
   / |)
  <  | )>
   \ |)
    \)
`);
draw('wild.armor', 'copper', { o: 'green', '(': 'wood', ')': 'wood' }, r`
  o_/  \_o
  /(()())\
 | )(())( |
  |(())()|o
  o\_)(_/
`);
// --- Terres de scories
draw('ash.material', 'dark', { '.': 'orange', '/': 'violet' }, r`
     /\_
   _/ / \
  / .\ . \
  \__/\__/
    . .
`);
draw('ash.relic', 'grey', { o: 'orange', '=': 'orange' }, r`
  ._______.
  | (o)== |
  |    '' |
  | (o)=  |
  '-------'
`);
draw('ash.weapon', 'dark', { '*': 'orange', '#': 'wood', '=': 'red' }, r`
    /\_
   <*  \
    \ * >
    /* <
    \==/
     ##
`);
draw('ash.armor', 'grey', { '~': 'orange', '#': 'dark' }, r`
  /##\/##\
 |##~##~##|
  |~##~##|
  |##~##~|
   \~##~/
`);
// --- Hautes brumes
draw('veil.material', 'violet', { '(': 'ice', ')': 'ice' }, r`
      /\
  (( /  \ ))
  (( \  / ))
      \/
`);
draw('veil.relic', 'bone', { '~': 'dark', o: 'violet', '|': 'gold' }, r`
   ______
  |~~ ~o|\
  |~~~~ o|
  |~ ~~~o|
  |______|
`);
draw('veil.weapon', 'ice', { ')': 'violet', '=': 'violet', '#': 'dark' }, r`
    /\ ) )
    || ) )
    || ) )
   ==== )
    ##
`);
draw('veil.armor', 'violet', { '"': 'ice', o: 'white' }, r`
   _/""\_
  / " o" \
 |  "" "  |
  | o  " |
  '-.,.,-'
`);
// --- Hautes-Landes
draw('moor.material', 'wood', { '~': 'grey', '.': 'orange' }, r`
    ~  ~
   ~  ~
  _[__]__
 [._][__.]
 [__][._]
`);
draw('moor.relic', 'orange', { '^': 'ice', '>': 'ice', '<': 'ice', v: 'ice', '*': 'gold' }, r`
      ^
    .***.
  < *(@)* >
    '***'
      v
`);
draw('moor.weapon', 'steel', { '|': 'wood', '-': 'wood', '"': 'green' }, r`
 __.--''|
'--''   |
       -|
     " -|
   " " "|
`);
draw('moor.armor', 'violet', { '*': 'pink', '"': 'green' }, r`
    _/\_
   /*"" \
  / " *" \
 / *"  "* \
 '-"-*-"--'
`);
// --- Terrasses blondes
draw('gold.material', 'gold', { '|': 'green' }, r`
    \\//
    \\//
    \\//
     ||
     ||
`);
draw('gold.relic', 'amber', { '*': 'white', '.': 'gold' }, r`
   . | .
    .-.
 - ( * ) -
    '-'
   . | .
`);
draw('gold.weapon', 'wood', { o: 'grey', '=': 'gold' }, r`
  o======
  o
  |
  |
  |
`);
draw('gold.armor', 'gold', { X: 'amber', '|': 'wood' }, r`
   _    _
  |X\__/X|
  |XX||XX|
  |XX||XX|
  |XX||XX|
`);
// --- Grand Ossuaire
draw('bone.material', 'bone', { '.': 'grey' }, r`
  _
 ( )___
  \_  ./
    \./_
     '( )
`);
draw('bone.relic', 'red', { '~': 'orange', '.': 'gold' }, r`
    ~  ~
    ____
   / .. \
   \ .. /
    \  /
     \/
`);
draw('bone.weapon', 'bone', { '=': 'red', '|': 'grey' }, r`
      _
     / )
    / /
   ==/
   ||
   ||
`);
draw('bone.armor', 'red', { U: 'copper', '=': 'bone' }, r`
   _=  =_
  /UUUUUU\
  \UUUUUU/
   |UUUU|
    \UU/
`);
// --- Lueurs profondes
draw('spore.material', 'blue', { o: 'white', '|': 'bone', '.': 'ice' }, r`
   . __ .
   _/o \_
  /o   o \
  '--||--'
     ||
`);
draw('spore.relic', 'violet', { '*': 'white', '.': 'blue' }, r`
    . .  .
  .  (**) .
   .(****)
  .  (**) .
   .  .  .
`);
draw('spore.weapon', 'blue', { '#': 'bone', '.': 'violet' }, r`
    .--.
  .'  . \
      | |
     .//
    ##
   ##
`);
draw('spore.armor', 'blue', { '.': 'white', '=': 'violet' }, r`
   ./==\.
  /. || .\
 / . ||.  \
 |.  || . |
 '-='''=--'
`);
// --- Futaie rousse
draw('rust.material', 'orange', { '|': 'copper', '-': 'copper' }, r`
     /\
   /\||/\
  <--||-->
   \/||\/
     ||
`);
draw('rust.relic', 'wood', { v: 'green', '(': 'pink', ')': 'pink', '*': 'white' }, r`
     ()
    (**)
    v()v
     ||
  ---''---
`);
draw('rust.weapon', 'steel', { '|': 'wood', '*': 'orange' }, r`
   __||
  /  ||
 (   ||
  \__||
   * ||
     ||*
`);
draw('rust.armor', 'orange', { v: 'red', w: 'gold', '-': 'wood' }, r`
    _--_
   /vwvw\
  /wvwvwv\
 /vwvwvwvw\
 'v'w'v'w''
`);
// --- Mer partie
draw('reef.material', 'pink', { o: 'white' }, r`
  o  o  o
  \_ | _/
 o_ \|/ _o
   \_|_/
     |
`);
draw('reef.relic', 'blue', { '*': 'white', '~': 'sea' }, r`
     /\
    /  \
   / *  \
  | ~~~~ |
   \_~~_/
`);
draw('reef.weapon', 'white', { '|': 'pink', '=': 'sea' }, r`
     /\
    /||\
   ' || '
    '||'
    ==
     ||
`);
draw('reef.armor', 'pink', { ')': 'white', '~': 'sea' }, r`
   _/~~\_
  /)))))))\
  |)))))))|
  |)))))))|
   \_~~~_/
`);
// --- Ville arretee
draw('hour.material', 'gold', { o: 'dark', '#': 'copper' }, r`
    _#_#_
   #/ _ \#
  #| (o) |#
   #\___/#
     # #
`);
draw('hour.relic', 'ice', { '|': 'gold', '*': 'white' }, r`
    _____
   ( .|  )
  (  .*-- )
   ( ... )
    '---'
`);
draw('hour.weapon', 'steel', { o: 'gold', '#': 'gold' }, r`
      /
     //
    //
   (o)
   ##
  #
`);
draw('hour.armor', 'dark', { S: 'steel', o: 'gold' }, r`
   _\\//_
  / S||S \
 /| So|S |\
  | So|S |
  |_/ \__|
`);

// --- Rings
draw('ronce', 'green', { '*': 'red', "'": 'bone' }, r`
   '.*-.'
  '/   \
  *     *'
  '\   /
   '-*-'
`);
draw('fondeur', 'copper', { '#': 'orange', '~': 'red' }, r`
    ~~~
   .###.
  / ### \
  \     /
   '---'
`);
draw('cachet', 'gold', { '@': 'red', o: 'white' }, r`
   .@@@.
   @@o@@
   '@@@'
  /     \
  \_____/
`);
draw('chaine', 'grey', { '=': 'steel', '.': 'copper' }, r`
    ____
 ==/ .. \
 ==| .. |==
   \____/==
`);
draw('ecuyer', 'steel', { '+': 'blue', '|': 'white' }, r`
   ._|_.
   | + |
   '\|/'
  /     \
  \_____/
`);
draw('dent', 'bone', { '=': 'red' }, r`
   .===.
  /     \
  \     /
   '=.='
     \\
      '
`);
draw('mousse', 'wood', { '"': 'green', '*': 'violet' }, r`
   ""*"".
  "/   \"
  |     "
  "\   /
   '-""'
`);
draw('perle', 'steel', { '(': 'pink', ')': 'pink', '.': 'white' }, r`
     __
    (. )
   .-''-.
  /      \
   '----'
`);
draw('etain', 'grey', { u: 'red' }, r`
   .---.
  / uUu \
 |       |
  \     /
   '---'
`);
draw('mineur', 'copper', { '<': 'steel', '>': 'steel', '-': 'steel', '*': 'gold' }, r`
   <-+->
   . | .
  /  *  \
  \     /
   '===' 
`);
draw('usurier', 'gold', { S: 'dark', '$': 'dark', o: 'amber' }, r`
   _____
  [ $S$ ]
  [_____]
  /     \
  \ooooo/
`);
draw('pecheur', 'sea', { '>': 'steel', '<': 'steel', '~': 'white' }, r`
   ><(~>
   .---.
  /     \
  \~~~~~/
`);
draw('vide', 'dark', { '.': 'violet', '#': 'violet' }, r`
   .-#-.
  /. . .\
 # . . . #
  \. . ./
   '-#-'
`);
draw('affame', 'red', { v: 'white', '^': 'white', o: 'gold' }, r`
   .o-o.
  /vvvvv\
  |     |
  \^^^^^/
   '---'
`);
draw('jumeau', 'gold', { ')': 'steel', ']': 'steel' }, r`
   .--.--.
  /  ) \  )
 (  (   ) ]
  \  ) /  )
   '--'--'
`);
draw('passeur', 'steel', { '~': 'blue', '_': 'wood', '|': 'wood' }, r`
      |
   \__|__/
  ~~~~~~~~
  /      \
   '----'
`);

// --- Charms
draw('plume', 'white', { '/': 'bone', '.': 'blue' }, r`
       _.
     .//'
    ///'
   //'
  / ...
`);
draw('oeuf', 'grey', { '.': 'white', '~': 'dark' }, r`
     __
    / .\
   / .  \
  | ~  ~ |
   \_~~_/
`);
draw('boucle', 'gold', { o: 'ice', J: 'steel' }, r`
     _J
    ( 
     |
    /o\
    \o/
     '
`);
draw('grelot', 'gold', { '=': 'red', o: 'dark', ')': 'white', '(': 'white' }, r`
    ====
    .--.
 ( /    \ )
 ( |-oo-| )
    \__/
`);
draw('miel', 'amber', { '.': 'white', '|': 'wood' }, r`
     |
     |
    / \
   / . \
  | .   |
   \___/
`);
draw('marquepage', 'red', { '/': 'steel', '\\': 'steel', '=': 'gold' }, r`
   _==_
   |  |
   |  |
   |/\|
   /  \
   \  /
`);
draw('poids', 'copper', { '?': 'white', '=': 'gold' }, r`
     ()
   .====.
   | 1? |
   /    \
  /______\
`);
draw('graine', 'wood', { v: 'green', '.': 'gold' }, r`
    v v
     v
    .|.
   ( : )
    '-'
`);
draw('montre', 'gold', { '|': 'red', '-': 'red', '.': 'white', o: 'steel' }, r`
     oo
    .==.
   /.| .\
  (. '--.)
   \.  ./
    '=='
`);
draw('medaille', 'steel', { '#': 'blue', '?': 'white' }, r`
   \#  #/
    \##/
    .--.
   ( ?? )
    '--'
`);
draw('mitaine', 'red', { '*': 'white', '=': 'white' }, r`
   _____
  |  *  |_
  | *** | )
  |  *  |/
  |=====|
`);
draw('epi', 'gold', { X: 'amber', '=': 'red' }, r`
   \\|//
    \X/
     X
    /X\
    === 
`);
draw('filtre', 'white', { ':': 'grey', '"': 'violet' }, r`
  _______
  \:::::/
   \:::/
    \"/
    " "
`);
draw('gauche', 'wood', { '|': 'bone', '=': 'red' }, r`
   _||||
  | ||||_
  \     /
   |   |
   =====
`);
draw('oeil', 'white', { '#': 'violet', '@': 'dark', '~': 'red' }, r`
   ~.--.~
  ~/ ## \~
  | #@@# |
  ~\ ## /~
   ~'--'~
`);
draw('bougie', 'dark', { '*': 'red', '(': 'orange', ')': 'orange', '~': 'grey' }, r`
     (
    (*)
    _|_
   |~  |
   | ~ |
  _|___|_
`);
draw('craie', 'white', { '.': 'grey', '/': 'bone' }, r`
   _   _
  / \_/ \
  \  /  /
   \ \ /
  . \_/ .
   . .  .
`);

// --- Left at the heart of the depths, one per region that lacked a piece
draw('battant', 'copper', { 'O': 'gold', '|': 'wood', '.': 'grey' }, r`
     _
    (_)
     |
     |
    (O)
   . ' .
`);
draw('treizieme', 'copper', { '*': 'white', '~': 'gold', '#': 'copper' }, r`
     _
    ( )
   /###\
   |~*~|
   |~~~|
   [###]
`);
draw('louche', 'grey', { '|': 'wood', '~': 'orange', '(': 'white', ')': 'white' }, r`
    _
   ( |
     |
  .__|
 (~~~)
  '-'
`);
draw('ombrelle', 'blue', { '|': 'wood', '^': 'gold', '~': 'violet' }, r`
     ^
   .~~~.
  /~~~~~\
     |
     |
     j
`);
draw('sabots', 'red', { '~': 'green', '*': 'green', '-': 'wood', 'v': 'wood' }, r`
  .~~**~~.
 .-.   .-.
 | \_  | \_
 |   ) |   )
 'v-v' 'v-v'
`);
draw('moufles', 'red', { '~': 'white', '*': 'white', '-': 'bone' }, r`
   .-----.
  _|     |_
 /~~\   /~~\
 |**|)_(|**|
 |* |   |* |
 '--'   '--'
`);
draw('verrier', 'amber', { '*': 'white', '~': 'orange' }, r`
     *
    /~\
   _\~/_
  /  _  \
  \_/ \_/
`);
draw('bourgeon', 'wood', { '^': 'green', '%': 'green', '.': 'ice' }, r`
   .  ^  .
     (%)
   ___|__
  /  __  \
  \__\/__/
`);
draw('alveole', 'gold', { '.': 'amber', '=': 'copper' }, r`
     ____
    / .. \
   /  ..  \
   \  ..  /
    \____/
    =\__/=
`);
draw('parjure', 'bone', { '~': 'dark', '*': 'red', '\\': 'grey' }, r`
   _______
  |\  ~  /|
  | \ ~ / |
  |  \*/  |
  |___V___|
`);
draw('souffleur', 'violet', { ')': 'white', '"': 'pink' }, r`
    "  "
     )))
   __))__
  /  __  \
  \  \/  /
   \____/
`);
draw('bouillotte', 'red', { '=': 'gold', '~': 'pink', 'w': 'bone' }, r`
     ==
    _||_
   / ww \
  |  ~~  |
  |  ~~  |
   \____/
`);
draw('gerbe', 'gold', { '=': 'wood', "'": 'amber' }, r`
   ' ' ' '
    \\|//
    =====
    //|\\
   / / \ \
`);
draw('osselet', 'bone', { '.': 'grey', '-': 'white' }, r`
   _      _
  ( )----( )
   )  ..  (
  (_)----(_)
      .
`);
draw('feuille', 'orange', { '|': 'wood', '-': 'red', '@': 'copper' }, r`
     /\
    /-|\
   <--|->
    \-|/
   __@|@__
   \_____/
`);
draw('coquillage', 'pink', { '@': 'sea', '~': 'white' }, r`
    ____
   / ~~ \__
  | ~@@~   \
  | ~@~   _/
   \____~/
`);
draw('remontoir', 'steel', { 'o': 'gold', '#': 'violet' }, r`
   __   __
  (  )o(  )
   ~~ | ~~
     _|_
    |###|
    |___|
`);

// --- Le Pays Cousu
draw('quilt.material', 'white', { '#': 'steel', '=': 'wood', '~': 'steel' }, r`
   ______
   =====
    ###~~
    ###  ~
   =====~
`);
draw('quilt.relic', 'steel', { '*': 'gold', '~': 'red' }, r`
        __
      _/ /
    _/ _/~~
  _/ _/   ~
 /_/     ~
 *
`);
draw('quilt.weapon', 'steel', { O: 'red', '+': 'gold' }, r`
   \    /
    \  /
     +
   _/ \_
  O     O
`);
draw('quilt.armor', 'bone', { '#': 'red', '%': 'blue', '&': 'green', ':': 'gold' }, r`
   __ __
  /##:%%\
 /_|&:#|_\
   |:::|
   |%:&|
`);
draw('quilt.lair.prize', 'violet', { o: 'gold' }, r`
   _\ /_
  /  o  \
 |_|oo|_|
   |oo|
   |oo|
`);
draw('quilt.lair.key', 'gold', { '~': 'pink', '&': 'pink' }, r`
  ~&~ __
   ~ /  \
  ___\__/
  | |
  ~
`);
draw('quilt.lair2.prize', 'steel', { '~': 'ice', '*': 'white' }, r`
 *
  \\
   \\
    \\ ~~
     \O  ~
       ~~
`);
draw('de', 'steel', { '.': 'grey', '=': 'gold' }, r`
    ____
   /.  .\
  | .  . |
  |. .. .|
  =======
`);
draw('bouton', 'pink', { o: 'dark', '~': 'white' }, r`
    ____
  /      \
 |  o~~o  |
 |  o~~o  |
  \ ____ /
`);
draw('epingle', 'steel', { O: 'gold', '#': 'red' }, r`
   ______
  /      )
 O_____##)
  \
   '---
`);

// --- Le Delta d'Encre
draw('ink.material', 'dark', { '*': 'blue', "'": 'white' }, r`
    _____
   /'  */|
  /____/ |
  | *  | /
  |____|/
`);
draw('ink.relic', 'bone', { K: 'gold', '-': 'grey' }, r`
   ______
  / ---- \
  |  K-  |
  | ---- |
  |___ __|
      V
`);
draw('ink.weapon', 'white', { '#': 'dark', '*': 'blue', '=': 'steel' }, r`
      ,//
     ////
    ///'
   =/
  ##
 *
`);
draw('ink.armor', 'wood', { '=': 'gold', '#': 'bone' }, r`
   __ __
  /=| |=\
  | |#| |
  |=|#|=|
   \|#|/
`);
draw('ink.lair.prize', 'steel', { K: 'dark', V: 'dark', O: 'dark', A: 'dark', '#': 'wood' }, r`
  _________
 |K|O|V|A|K
 |_|_|_|_|_
      ##
      ##
`);
draw('ink.lair2.prize', 'red', { '=': 'gold', ':': 'bone' }, r`
    ______
   /=    /|
  /=____/:|
  |=    |:|
  |=____|/
`);
draw('buvard', 'wood', { '~': 'blue', '#': 'bone' }, r`
      ()
   ___||___
  (________)
   \ #~#~ /
    '----'
`);
draw('signet', 'gold', { '|': 'red', v: 'red' }, r`
    ____
   / __ \
  ( (  ) )
   \ -- /
    '||'
     vv
`);
draw('plumier', 'wood', { '/': 'white', '-': 'steel', '*': 'gold' }, r`
     / /
  __/_/___
 |  - -   |
 |___*____|
`);

// --- La Table des Geants
draw('feast.material', 'white', { '*': 'ice', ':': 'grey' }, r`
     /\
  /\/ *\
 / *\  :\
 \ : \_ /
  \__/ '
`);
draw('feast.relic', 'gold', { '*': 'white', '~': 'amber' }, r`
    .--.
   / *~ \
  ( ~  ~ )
   \ ~~ /
    '--'
`);
draw('feast.weapon', 'steel', { '#': 'wood', '=': 'gold' }, r`
   | | | |
   | | | |
    \_=_/
      #
      #
`);
draw('feast.armor', 'grey', { '*': 'gold', "'": 'white' }, r`
   __   __
  /  \*/  \
 |_|' * |_|
   \  *  /
    '---'
`);
draw('feast.lair.prize', 'dark', { o: 'steel', '~': 'white' }, r`
    \   /
    _\_/_
   |~    |
  =|~ oo |=
   |_____|
`);
draw('feast.lair.key', 'amber', { '%': 'gold', '.': 'bone' }, r`
   .  __
     (%%)
   ___()
  |_|_. .
`);
draw('feast.lair2.prize', 'steel', { '#': 'bone', '*': 'pink' }, r`
     /\
    /* \
   /____\
     ##
     ##
     ##
`);
draw('saliere', 'dark', { '.': 'white', '=': 'steel' }, r`
   .====.
    \. /
   .|  |
   /_. _\
  . .  . .
`);
draw('rond', 'steel', { '~': 'white', '@': 'gold' }, r`
   ~~  ~~~
   _\~~/__
  (___@___)
   ~/  \~
  ~~    ~~
`);
draw('bavoir', 'white', { '^': 'gold', o: 'dark', '~': 'red' }, r`
   ~\  /~
  /  ''  \
 |  _o^   |
 |  \_)   |
  \~~~~~~/
`);

// --- The isles and the Court of Kovak
draw('isle.turtle.ember', 'green', { '*': 'orange', '~': 'amber', 'o': 'dark' }, r`
   .---.
 _/_|*|_\_
(o_|_~_|__)>
  ''   ''
`);
draw('isle.atoll.ember', 'ice', { '*': 'orange', '@': 'white', '~': 'pink' }, r`
   .-~~-.
  / *@   \
  \~____~/
   \\__//
`);
draw('isle.ice.ember', 'ice', { '*': 'orange', '|': 'wood', '.': 'white' }, r`
  .  *  .
    /|\
  . \|/ .
   __|__
  /_____\
`);
draw('isle.wrecks.ember', 'copper', { '*': 'orange', 'O': 'dark', '=': 'steel' }, r`
     O
   .===.
   |\*/|
   |_*_|
   '==='/
`);
draw('isle.tree.ember', 'wood', { '*': 'orange', '"': 'green', '~': 'amber' }, r`
   "  *
  "\ /~  "
    Y___/
    |
   _|_
`);
draw('isle.furnace.ember', 'dark', { '*': 'orange', '^': 'red', '#': 'grey' }, r`
     *
    /^\
   /^*^\
  /_###_\
 ##########
`);
draw('court.material', 'ice', { '*': 'white', '/': 'violet' }, r`
    /|
  /* |___
  \  *  /
   \ | /
    \|/
`);
draw('court.dawn', 'gold', { 'o': 'orange', '_': 'pink', '.': 'amber' }, r`
   . \|/ .
  -- (o) --
   __/_\__
  _________
    _____
`);
draw('court.blade', 'steel', { '#': 'violet', '=': 'gold', '*': 'white' }, r`
       /*
      //
    =//
   /#=
  /#
`);
draw('court.coat', 'violet', { '.': 'grey', 'o': 'gold', '~': 'dark' }, r`
   __.-.__
  / |o  | \
 /_/|o  |\_\
    |o_~|
    |/ \|
`);
draw('court.shear', 'steel', { 'O': 'gold', '*': 'violet' }, r`
  \\   //
   \\*//
    )X(
   // \\
  (O) (O)
`);
draw('court.mail', 'ice', { '@': 'violet', '.': 'white' }, r`
   _/\_/\_
  |.\@@/. |
   \ .@  /
    |  . |
     \__/
`);
draw('nageoire', 'green', { '~': 'sea', 'o': 'gold' }, r`
    __o__
   / ~|~ \
  ( ~ | ~ )
   \~_|_~/
`);
draw('secret', 'ice', { '?': 'pink', '@': 'gold' }, r`
    .@@.
   /_??_\
  (  ..  )
   \_..._/
    '..'
`);
draw('glacon', 'ice', { '*': 'white', '!': 'blue' }, r`
    ____
   /*  /|
  /___/ |
  | *| !/
  |__|/
    !
`);
draw('boussole', 'copper', { 'N': 'red', '|': 'dark', '*': 'gold' }, r`
     (*)
   .--^--.
  ( N |   )
  (   /   )
   '--v--'
`);
draw('gland', 'wood', { '"': 'green', '=': 'gold' }, r`
     ""|
   .=""=.
  /  /\  \
 (  (__)  )
  \_____ /
`);
draw('scorie', 'dark', { '*': 'orange', '%': 'grey' }, r`
    %%*%
   % __ %
  * /  \ *
  % \__/ %
   %%_*%%
`);
draw('parapluie', 'wood', { '~': 'dark', 'o': 'gold' }, r`
     ~~
     ||
     ||
  (o_||
   \__/
`);
draw('etiquette', 'bone', { 'o': 'dark', '~': 'pink', '-': 'grey' }, r`
  ~~.
    \o----.
    /     |
   | ---- |
    \_____|
`);
draw('the', 'white', { '~': 'grey', '@': 'amber' }, r`
    ~  ~
   .----. _
   |@@@@|/ \
    \  /\_/
    .--.
`);
draw('epoussette', 'grey', { '*': 'pink', '|': 'wood' }, r`
   \*|*/
  \\*|*//
    \|/
     |
     |
`);
draw('chaussette', 'red', { '=': 'white', '.': 'pink' }, r`
    ____
   |====|
   | .  |__
   |  .   =)
    \____=/
`);

// --- The finest of each country (trades.mjs)
draw('valombre.fine', 'grey', { '*': 'orange', '~': 'amber' }, r`
    ____
   / ~  \
  | ~** ~|
   \__~_/
`);
draw('fen.fine', 'sea', { 'O': 'white', '.': 'grey' }, r`
     .  .
    ( O )
  ~~~\_/~~~
  ~ ~~~~~ ~
`);
draw('peaks.fine', 'dark', { '*': 'white', '|': 'green' }, r`
   \ | /
  -- * --
   / | \
     |
     |
`);
draw('coast.fine', 'green', { '~': 'sea', '.': 'white' }, r`
   \|/\|/
    \|/|
  __.|_|.__
  ~~~~~~~~~
`);
draw('dunes.fine', 'violet', { '|': 'wood', '.': 'dark' }, r`
      |
     /|\
    / .  \
   ( . .  )
    \____/
`);
draw('frost.fine', 'blue', { '|': 'green', '*': 'white' }, r`
    .--.
   (    \
    \/\/ |
   *     |
  * * *  |*
`);
draw('wild.fine', 'amber', { 'x': 'dark', '"': 'white' }, r`
    /\
   / "\
  |  x |
  | ~x~|
   \__/
`);
draw('ash.fine', 'red', { '*': 'orange', '_': 'dark', "'": 'gold' }, r`
   '  *  '
   * ' * '
  (*(*)*)*)
  _________
`);
draw('veil.fine', 'violet', { 'o': 'ice', '~': 'white' }, r`
    o ~
     o  ~~
  (~)(~)(~)
   \_\|/_/
`);
draw('moor.fine', 'green', { 'o': 'white' }, r`
   o  o  o
  o|o/ \o|o
   |/ o |/
    \_|_/
      |
`);
draw('gold.fine', 'gold', { '=': 'wood', '*': 'white' }, r`
     __ *
    /  \_
   ( .   )
  ==\___/==
  =========
`);
draw('bone.fine', 'white', { '|': 'green', '-': 'bone' }, r`
    \*/
   \*|*/
    \|/
     |
  ---|---
`);
draw('spore.fine', 'grey', { '<': 'blue', '>': 'violet', '*': 'white' }, r`
    _____
   / <|> \
  ( <<*>> )
   \ <|> /
    -----
`);
draw('rust.fine', 'red', { '.': 'orange', '~': 'wood' }, r`
  ~~~~~~~~~
    /\/\
   / . .\
   \ .  /
    \__/
`);
draw('reef.fine', 'dark', { 'o': 'violet', ')': 'sea', '(': 'sea' }, r`
    _____
   (( ( ))
  (( ( ) ))
   \\ o //
    \___/
`);
draw('hour.fine', 'green', { 'o': 'copper', '-': 'gold' }, r`
   12 ~<>
   o--.<>
  <>  |  <>
   <>~o~<>
     <>
`);
draw('quilt.fine', 'dark', { ':': 'white', '~': 'red' }, r`
   .---.
  /     \
 |  : :  |~
 |  : :  | ~
  \_____/ ~
`);
draw('ink.fine', 'green', { '/': 'bone', '.': 'blue', '~': 'blue' }, r`
      \  //
       \//
       //
      //
  ~~ .~~~~
`);
draw('feast.fine', 'orange', { '|': 'red', '.': 'gold' }, r`
   \  |  /
    \ | /
     \|/
   . .| . .
    . . .
`);
// --- Les A-Peu-Pres
draw('mimic.material', 'orange', { "'": 'bone', '.': 'copper' }, r`
    .---.
  /' o o \
 (    u   )
  \_ . . /
    .---'
`);
draw('mimic.relic', 'gold', { '#': 'copper', '|': 'steel' }, r`
  .---.
 ( ### )==||
 ( ### )==||
  '---'   ||
          ||
`);
draw('mimic.weapon', 'steel', { '#': 'wood', '=': 'gold' }, r`
     #
    =#=
     ||
     ||
    =#=
     #
`);
draw('mimic.armor', 'orange', { '*': 'pink', "'": 'bone', '~': 'copper' }, r`
   __   __
  /  \*/  \
 |_|~ ' |_|
   | ' ~|
   \_~__/
`);
draw('mimic.lair.prize', 'gold', { '#': 'blue', '|': 'steel' }, r`
   #######
   # (_) #
   ##| |##
     | |
     | |
     (_)
`);
draw('mimic.lair.key', 'bone', { '=': 'steel', 'z': 'blue' }, r`
          z
        z
  .-----.
 (  ==o  )
  '-----'
`);
draw('mimic.lair2.prize', 'copper', { '.': 'bone', '*': 'gold', '~': 'orange' }, r`
    _/ \_
   / * . \
  /| . * |\
   | *  .|
   |~~~~~|
   /     \
`);
draw('empreinte', 'orange', { '@': 'bone', '.': 'copper' }, r`
    .@@.
   ( @@ )
  ( .  . )
   \ __ /
`);
draw('noyau', 'wood', { '#': 'copper', "'": 'green' }, r`
      '
     ''
   +----+
   |#  #|
   | ## |
   +----+
`);
draw('sifflet', 'pink', { '~': 'bone', 'o': 'gold' }, r`
  ______
 |      \__
 |  ()   __|
  \____/  o
    ~  ~
`);
draw('mimic.fine', 'green', { '*': 'pink', '|': 'wood' }, r`
    _  _
   (_*(_)
  (_)*(_)
    (_|
      |
`);

// The great game of hide-and-seek: what was put somewhere safe, and stayed there.
draw('cache.material', 'ice', { '*': 'red', "'": 'white', '~': 'gold' }, r`
    .---.
   / ' ~ \
  |  ~*~  |
   \ ~   /
    '---'
`);
draw('cache.relic', 'blue', { '*': 'white', '~': 'gold' }, r`
   __
  |~~|
  |  |__
  |  * *\
  (______)
`);
draw('cache.weapon', 'wood', { '~': 'red', '=': 'pink' }, r`
      /=~~
     /=  ~~
    /
   /
  /
 /
`);
draw('cache.armor', 'copper', { u: 'gold', ':': 'bone' }, r`
   _/ \_
  /u : u\
 /|u : u|\
  |u : u|
  |u : u|
  |__|__|
`);
draw('cache.lair.prize', 'red', { '#': 'gold', '+': 'blue', o: 'white' }, r`
     ___
    /o o\
   /#+#+#\
  /+#+#+#+\
 /#+#+#+#+#\
`);
draw('cache.lair.key', 'gold', { '~': 'white', ',': 'blue' }, r`
     __
    (  )
  ,~~||~~,
   ~~||~~
     |=
`);
draw('cache.lair2.prize', 'wood', { '~': 'red', '*': 'gold' }, r`
     /\
     ||
     ||
     ||
  *~=++=~
    ~##
`);
draw('cache.lair2.key', 'bone', { o: 'gold', '.': 'pink' }, r`
   .--.
  ( oo )
   '.-'
    |.
    |_)
    |)
`);
draw('tringle', 'gold', { '|': 'red', '~': 'pink' }, r`
     __
    /  \
    \__/
    _||_
   |~|~|
   |~|~|
`);
draw('calot', 'blue', { '~': 'white', '*': 'gold', "'": 'white' }, r`
    .--.
  /' ~~ \
 |  ~**~ |
 | ~**~  |
  \ ~~  /
    '--'
`);
draw('lampe', 'steel', { '*': 'gold', '=': 'red' }, r`
         *
  _____/ *
 |==o==| *
 |_____| *
       \ *
         *
`);
draw('cache.fine', 'green', { o: 'white', '|': 'green' }, r`
    __o
   /  o
  /\ o
 |  \|
  \ |/
   \|
`);

// The long goodbye: what one takes along, and what one leaves on the platform.
draw('quai.material', 'red', { '*': 'grey', '|': 'green', '~': 'green', '.': 'steel', ':': 'steel' }, r`
    .-~-.
   ( (*) )
    '-|-'
     ~|
      |~
  .:..|.:.
`);
draw('quai.relic', 'bone', { '~': 'blue', E: 'red' }, r`
   ________
  /_______/|
  |~~~~~~| |
  |~    ~| |
  |~  E ~|/
  |~~~~~~|
`);
draw('quai.weapon', 'steel', { '|': 'wood', '=': 'red' }, r`
   ______
  <______]
     ||
     ||
     ||
     ==
`);
draw('quai.armor', 'bone', { o: 'gold', '=': 'wood' }, r`
   _/\/\_
  / |o | \
 /| |o | |\
  |=====|
  | |o | |
  |_|__|_|
`);
draw('quai.lair.prize', 'blue', { '|': 'steel', '~': 'gold', J: 'gold' }, r`
     .^.
   .' | '.
  /___|___\
      |
     ~~~
      J
`);
draw('quai.lair.key', 'gold', { '#': 'wood', '~': 'red' }, r`
    __
   /  \~~.
   \__/  |#|
    ||   '-'
    |=
    |=
`);
draw('quai.lair2.prize', 'red', { o: 'gold', '#': 'gold' }, r`
   ##__##
  /|o  o|\
 / |o  o| \
 |_|o  o|_|
   |o  o|
   |_/\_|
`);
draw('rondelle', 'gold', { '*': 'white', "'": 'copper' }, r`
   ______
 .'      '.
(  * 5 *   )
 '.______.'
    ''''
`);
draw('billet', 'bone', { '#': 'red', o: 'grey', '>': 'blue' }, r`
  _________
 |#  ALLER |
 |#  --->> |
 )         (
 |# 14   o |
 '---------'
`);
draw('thermos', 'green', { '=': 'steel', '~': 'white', u: 'red' }, r`
     ~ ~
    [==]
    |  |
    |  | u_
    |  | \_)
    [==]
`);
draw('quai.fine', 'blue', { '*': 'white', "'": 'orange' }, r`
     ' '
    .--.
   / *  \_
  /   /   \
  \__/_*__/
`);

// The country that whispers: things for the night, and what was put away so as to sleep.
draw('murmure.material', 'gold', { '|': 'green', '\\': 'green', '/': 'green', '*': 'bone' }, r`
     __/\
   _/  \/
    \ |
   * \|  *
  (*)|(*)
     *
`);
draw('murmure.relic', 'bone', { '*': 'blue', '~': 'red' }, r`
      (*)
     .-|-.
    /     \
   |  ~ ~  |
   [=======]
    \     /
`);
draw('murmure.weapon', 'bone', { '=': 'red', '|': 'wood', '#': 'steel' }, r`
  .=------=.
  |= #### =|
  '=------='
      ||
      ||
      ==
`);
draw('murmure.armor', 'blue', { '=': 'red', o: 'gold', '~': 'bone' }, r`
   _~~~~_
  /|\  /|\
 / | \/ | \
 |_|=o==|_|
   | || |
   |_||_|
`);
draw('murmure.lair.prize', 'gold', { '|': 'wood', '~': 'red' }, r`
        __/|
   ___--   |
  [___     |
   || --__ |
   ||     \|
   ~~
`);
draw('murmure.lair.key', 'gold', { '*': 'red', '~': 'blue' }, r`
      (*)
     /~~~\
     \_|_/
       |
       |=
       |==
`);
draw('murmure.lair2.prize', 'blue', { '@': 'bone', o: 'gold' }, r`
   _/\/\_
  / @||@ \
 /@| o  |@\
 |_|@ @ |_|
   | o  |
   |_@_@|
`);
draw('sansbille', 'gold', { '*': 'red', "'": 'bone' }, r`
     _||_
   .' '' '.
  (  ____  )
   '. -- .'
     '--'
    *    *
`);
draw('sachet', 'bone', { '*': 'gold', '~': 'red' }, r`
     \||/
     ~~~~
   .'    '.
  /  100g  \
  |  * * * |
   '-.__.-'
`);
draw('pelote', 'red', { '/': 'steel', '\\': 'steel', '~': 'red' }, r`
  \   __  /
   \.'==/.
   /\=//==\
  | =\/=== |
   \=/\==/~
    '--'  ~~
`);
draw('murmure.fine', 'blue', { '*': 'white', '.': 'white' }, r`
     ____
    /\  /\
   / .\/* \
   \ * . ./
    \ .* /
     \__/
`);

// The country walked backwards: what a bakery takes back.
draw('rebours.material', 'bone', { '*': 'white', '.': 'blue' }, r`
    . * .
   *  .  *
   . _/\_ .
    / *  \
   '------'
`);
draw('rebours.relic', 'gold', { o: 'bone' }, r`
    _.--.
   /    /
  |  o  \
  |     /
   \___/_
`);
draw('rebours.weapon', 'wood', { '=': 'gold' }, r`
         __
       _/ /
     _/ _/
    / _/
   /_/
  ==
`);
draw('rebours.armor', 'bone', { '=': 'red', o: 'gold' }, r`
    o   o
    \___/
   /|===|\
    |   |
    |_o_|
`);
draw('rebours.lair.prize', 'gold', { '/': 'bone' }, r`
          /)
        ///
      ///
    ///
   (/
`);
draw('rebours.lair.key', 'gold', { o: 'bone' }, r`
      ___
     ( o )
     (___)
       |
       |_
       |__
`);
draw('rebours.lair2.prize', 'blue', { '=': 'red', o: 'gold', '.': 'white' }, r`
  _.    ._
 / o\__/o \
/_|  ..  |_\
  | ==== |
  |  ..  |
  |______|
`);
draw('alliancepate', 'gold', { '*': 'white' }, r`
     ____
   .'    '.
  (  .--.  )
  (  '--'  )
   '.____.'
     *  *
`);
draw('timbre', 'blue', { '*': 'red', '~': 'bone' }, r`
  .v.v.v.v.
  >  ~~~  <
  >  (*)  <
  >  ~~~  <
  '^'^'^'^'
`);
draw('pincee', 'bone', { '*': 'white', '~': 'red' }, r`
      *  *
    .  *
    \    /
    \~~~~/
     \  /
      \/
`);
draw('rebours.fine', 'gold', { '|': 'green', '\\': 'green', '/': 'green' }, r`
     \ | /
    \\|//
     \|/
      |
      |
     '^'
`);
// The country that keeps everything for later: linen, silver, and a ball not yet held.
draw('housse.material', 'bone', { '*': 'white', o: 'blue' }, r`
     .--.
    / *  \
   (  *   )
    \____/
     o  o
`);
draw('housse.relic', 'gold', { '=': 'red', o: 'bone' }, r`
   ________
  |o BAL   |
  |========|
  |_______o|
`);
draw('housse.weapon', 'blue', { '=': 'wood', '~': 'white' }, r`
     ====
    ||  ||
   _||__||_
  /  ~~   \
 |_________|
`);
draw('housse.armor', 'violet', { '.': 'white', o: 'gold' }, r`
    _     _
   / \_o_/ \
   |. |o| .|
   |  |o|  |
   |__|_|__|
`);
draw('housse.lair.prize', 'blue', { '*': 'white', '=': 'gold' }, r`
         __
        ||
       ==
      //
   __//
  (*__)
`);
draw('housse.lair.key', 'gold', { o: 'bone', '*': 'violet' }, r`
      ___
     (*o*)
      \_/
       |
       |=
       |=
`);
draw('housse.lair2.prize', 'red', { '.': 'white', o: 'gold', '=': 'bone' }, r`
   __   __
  /  \o/  \
 /| =.|.= |\
  | o | o |
  |/\_|_/\|
`);
draw('ecrin', 'violet', { '*': 'white', o: 'gold' }, r`
     _____
    / * * \
   |  (o)  |
   |_______|
    \_____/
`);
draw('boutonniere', 'red', { '*': 'gold', '|': 'green', '\\': 'green', '/': 'blue' }, r`
      .-.
     ( * )
      '-'
      \|
       |/
       /
`);
draw('reluire', 'bone', { '*': 'wood', '~': 'gold' }, r`
    __  __
   /  \/  \
  |  *~~*  |
   \  ~~  /
    \/\/\/
`);
draw('housse.fine', 'bone', { '.': 'blue', o: 'white' }, r`
     ____
   .' o  '.
  (  o  o  )
   '.____.'
`);
// The country that knows everything: labels, chalk, and one question worth keeping.
draw('savoir.material', 'bone', { o: 'gold', '~': 'red' }, r`
 ~~.
   '~.___
   / o    |
   \______|
`);
draw('savoir.relic', 'gold', { '(': 'white', ')': 'white' }, r`
     ___
    / _ \
      _/ |
     |__/
      _
     (_)
`);
draw('savoir.weapon', 'wood', { "'": 'gold', _: 'red' }, r`
         /|
       /'/
     /'/
   /'/
  |_/
`);
draw('savoir.armor', 'blue', { o: 'white', '[': 'gold', ']': 'gold' }, r`
    __ __
   /  V  \
  /|  o  |\
   |[]o[]|
   |__o__|
`);
draw('savoir.lair.prize', 'wood', { '#': 'red', '=': 'gold' }, r`
     _____
    |=====|
    |#####|
      ||
      ||
      []
`);
draw('savoir.lair.key', 'gold', { o: 'bone', '?': 'blue' }, r`
      ___
     ( ? )
      \o/
       |
       |=
       |=
`);
draw('savoir.lair2.prize', 'violet', { '*': 'gold', '^': 'white' }, r`
    __^__
   / * * \
  /| *|  |\
   |  | *|
   |*_|__|
`);
draw('loupe', 'gold', { '~': 'blue', '*': 'white' }, r`
    .--.
   (* ~ )
    '--'\
         \
`);
draw('bille', 'blue', { '?': 'gold', '*': 'white' }, r`
    .--.
   / *  \
  |  ??  |
   \    /
    '--'
`);
draw('craieecole', 'white', { '=': 'wood', '~': 'bone' }, r`
      __
     /  /
    /==/
   /  /
  /__/ ~~
`);
draw('savoir.fine', 'amber', { '*': 'white' }, r`
     ___
   .' * '.
  (   *   )
   '.___.'
`);
// The country where everybody wins: rosettes, silks, and one wooden spoon.
draw('bravo.material', 'red', { '@': 'gold', '~': 'blue' }, r`
    .-~-.
   ( (@) )
    '-~-'
     /|\
`);
draw('bravo.relic', 'red', { o: 'white', '~': 'wood' }, r`
        __
     __/o |
  ~~|   __|
    |_  _|
    |_||_|
`);
draw('bravo.weapon', 'wood', { '#': 'red', '=': 'blue' }, r`
   __
  |#=|__
  |#=| /
    //
   //
`);
draw('bravo.armor', 'red', { '#': 'gold', '1': 'white' }, r`
    __ __
   /##V  \
  /| [1]#|\
   |##  ##|
   |__##__|
`);
draw('bravo.lair.prize', 'gold', { '|': 'wood', '*': 'white', '=': 'red' }, r`
   \_**_/
   (\__/)
     ||
     =|
     ||
`);
draw('bravo.lair.key', 'gold', { o: 'white', '=': 'wood' }, r`
      __
     (oo)
      ||
      |=
      |=
`);
draw('bravo.lair2.key', 'gold', { o: 'white', '~': 'bone' }, r`
     __
    (o )~~
     ||
     |=
     |
`);
draw('bravo.lair2.prize', 'white', { '*': 'gold', v: 'grey' }, r`
     __*__
    /vv*vv\
   /|vvvvv|\
    |vvvvv|
    ^vvvvv^
`);
draw('dernier', 'wood', { '=': 'bone', '.': 'white' }, r`
     ___
   .=====.
  (  ...  )
   '.___.'
`);
draw('pionbois', 'grey', { '_': 'wood', '.': 'white' }, r`
      ( )
      ) (
     /.  \
    (_____)
`);
draw('bonpoint', 'gold', { '*': 'red', '-': 'blue' }, r`
    .-----.
   |  *    |
   |  ***  |
   |-------|
`);
draw('bravo.fine', 'wood', { '.': 'bone' }, r`
     ___
    / . \
    \___/
      |
      |
`);
// The country where everyone agrees: a neck spring, the salt cellar, a washing beetle.
draw('accord.material', 'steel', { o: 'amber' }, r`
     (oo)
     <__
     __>
    <__
     __>
`);
draw('accord.relic', 'wood', { ':': 'white', o: 'gold' }, r`
     _o_
    (:::)
     ) (
    /   \
    \___/
`);
draw('accord.weapon', 'wood', { '~': 'blue' }, r`
     ___
    |===|
    |===|~
    |___|~ ~
     | |
     |_|
`);
draw('accord.armor', 'red', { '#': 'green', o: 'gold' }, r`
    __  __
   /##\/  \
   |##|o  |
   |##|o  |
   |##|___|
`);
draw('accord.lair.prize', 'wood', { '=': 'gold' }, r`
    _____
   [=___=]
   [_____]
      ||
      ||
`);
draw('accord.lair.key', 'grey', { o: 'bone' }, r`
     ___
    (o o)
     \_/
      |=
      |==
`);
draw('accord.lair2.key', 'copper', { '~': 'bone' }, r`
     __
    (  )
     ||~
    =||
     |=
`);
draw('accord.lair2.prize', 'violet', { '#': 'white', o: 'gold' }, r`
     _o_
    /# #\
   /| # |\
    |# #|
    ^^^^^
`);
draw('entetement', 'copper', { '*': 'red' }, r`
     _*_
   .'   '.
   |     |
    '._.'
`);
draw('petitnon', 'ice', { '#': 'white', o: 'wood' }, r`
     _o_
    (___)
    |###|
    |   |
    '---'
`);
draw('grossel', 'white', { '~': 'wood' }, r`
      ~
      ~
     /\
    /  \
    \__/
`);
draw('accord.fine', 'grey', { '*': 'white' }, r`
      __
    _/ *\_
   /      \
   \______/
`);
// The country where nothing breaks: a tuft of stuffing, a signed cast, a glazier's diamond.
draw('coque.material', 'white', { '~': 'amber' }, r`
     ~ ~
    (~(~)
   (~~(~~)
    (~~~)
     ~ ~
`);
draw('coque.relic', 'white', { '*': 'red', o: 'blue' }, r`
     ___
    |o *|
    | * |
    |o o|
    (___)
`);
draw('coque.weapon', 'wood', { '=': 'grey' }, r`
    =___=
    =___=
      |
      |
      |
`);
draw('coque.armor', 'amber', { o: 'gold', '=': 'blue' }, r`
    __  __
   /++\/++\
   |==o===|
   |++|+++|
   |==o===|
`);
draw('coque.lair.prize', 'blue', { '#': 'white', o: 'gold' }, r`
     <#>
      o
      |
      |
      o
`);
draw('coque.lair.key', 'copper', { '=': 'red' }, r`
     ___
    (===)
     |=|
      |=
      |==
`);
draw('coque.lair2.key', 'grey', { '~': 'blue' }, r`
     _~_
    (___)
      ||
      ||=
      ||
`);
draw('coque.lair2.prize', 'blue', { '~': 'white' }, r`
    \   /
     \ /
    /_V_\
    ~~~~~
    ' ' '
`);
draw('felure', 'white', { '/': 'grey', o: 'gold' }, r`
     ooo
   o/   o
   o     o
    ooooo
`);
draw('dentdelait', 'white', { o: 'gold' }, r`
      o
     _|_
    (   )
     \/\/
`);
draw('boutonnoix', 'wood', { o: 'grey' }, r`
     ___
   .' | '.
   | o| o|
    '.|.'
`);
draw('coque.fine', 'grey', { '/': 'white' }, r`
     ____
   _/   /\
  /    /  )
  \___/__/
`);
// The country wide open: a bent hinge, a knocker, a doorman's sabre, a coat buttoned to the chin.
draw('seuil.material', 'grey', { o: 'gold' }, r`
    __   __
   |o |_| o|
   |  (_)  |
   |o | |  |
      |_|
`);
draw('seuil.relic', 'gold', { '#': 'blue' }, r`
      ___
     (###)
    |  V  |
    |     |
    '-===-'
`);
draw('seuil.weapon', 'white', { '=': 'gold', '#': 'wood' }, r`
        /
       //
      //
    ==/=
     #
`);
draw('seuil.armor', 'blue', { o: 'gold', '=': 'white' }, r`
    __==__
   /  o   \
   |  o   |
   | |o | |
   |_|o_|_|
`);
draw('seuil.lair.prize', 'gold', { '#': 'blue' }, r`
      (#)
       |
       |_
       |_
       |
`);
draw('seuil.lair.key', 'copper', { '=': 'white' }, r`
     ___
    (   )
     |=|
      |
      |=
`);
draw('seuil.lair2.key', 'gold', { '~': 'red' }, r`
      o
     ~|
      |
      |=
      |==
`);
draw('seuil.lair2.prize', 'blue', { '#': 'white', o: 'gold' }, r`
     _##_
    /####\
   /  oo  \
   |  ||  |
   '~~''~~'
`);
draw('trousseau', 'gold', { '=': 'grey' }, r`
     ooo
    o   o
     ooo
    = | =
    =   =
`);
draw('heurtoir', 'gold', { '#': 'wood' }, r`
     (#)
    /   \
   |     |
    \_o_/
`);
draw('caleporte', 'wood', { o: 'red' }, r`
         _
      __/o|
    _/  o |
   /______|
`);
draw('seuil.fine', 'white', { '/': 'blue' }, r`
      __
    _/  \_
   / /  / \
   \_/__/_/
`);
// The country where nothing comes off: a gum worn to a stump, a folded note, a chalk holder.
draw('craie.material', 'white', { '#': 'red' }, r`
      ____
     /###/|
    /___/ |
    |   | /
    |___|/
`);
draw('craie.relic', 'white', { '~': 'blue' }, r`
     ______
    |~~~~ /|
    |~~~ / |
    |~~ L  |
    |______|
`);
draw('craie.weapon', 'gold', { '#': 'white' }, r`
        ##
       ##
      //
     //
    o/
`);
draw('craie.armor', 'grey', { '=': 'white', o: 'red' }, r`
     _====_
    /  oo  \
    |_|  |_|
      |  |
     /____\
`);
draw('craie.lair.prize', 'grey', { '|': 'white' }, r`
      []
      ||-
      ||
      ||-
      ||
`);
draw('craie.lair.key', 'copper', { '=': 'white' }, r`
     (o)
      |
     ==|
      |
      |=
`);
draw('craie.lair2.key', 'gold', { '~': 'blue' }, r`
     {_}
      |~
      |
     =|
     =|
`);
draw('craie.lair2.prize', 'white', { '#': 'blue', o: 'red' }, r`
     _  _
    | \/ |
   _| oo |_
  |########|
   \______/
`);
draw('trombone', 'grey', { o: 'white' }, r`
      ___
     / _ \
    | | | |
    | |o| |
     \___/
`);
draw('savonnette', 'white', { '.': 'blue' }, r`
     . o .
    ______
   /      \
  |  ~~~   |
   \______/
`);
draw('craiebleue', 'blue', { '#': 'white' }, r`
        __
       / /
      / /
     /#/
     \/
`);
draw('craie.fine', 'grey', { '/': 'white' }, r`
     ______
    /     /|
   / // / /
  /_____/ /
  |_____|/
`);
// The country where nobody lies: a word wrapped in cotton, a letter gone white, a balance needle.
draw('franc.material', 'white', { '#': 'gold' }, r`
     .~~~.
   (~ ### ~)
     '~~~'
      ' '
`);
draw('franc.relic', 'white', { ',': 'gold' }, r`
   _______
  |\     /|
  | \___/ |
  | ,,,   |
  |_______|
`);
draw('franc.weapon', 'white', { o: 'gold', '=': 'gold' }, r`
         /|
        //
       //
    ==//
     o
`);
draw('franc.armor', 'red', { v: 'white', o: 'gold' }, r`
     _    _
    / \vv/ \
    |  \/  |
    |o    o|
    |______|
`);
draw('franc.lair.prize', 'wood', { '=': 'gold' }, r`
     [=====]
     [=====]
       ||
       ||
       ()
`);
draw('franc.lair.key', 'grey', { '=': 'gold' }, r`
     [=]
      |
      |
      |--
      |-
`);
draw('franc.lair2.key', 'copper', { '~': 'white' }, r`
     <~>
      !
      !
      !=
      !=
`);
draw('franc.lair2.prize', 'white', { '#': 'red', ':': 'gold' }, r`
   _:__:_
  /| :: |\
 /_|####|_\
   | :: |
   /____\
`);
draw('promesse', 'gold', { '*': 'white' }, r`
       *
     _/ \_
    /     \
    \     /
     \___/
`);
draw('dragee', 'white', { '~': 'red' }, r`
      _~~_
     /    \
    |  ~~  |
     \____/
`);
draw('poche', 'grey', { '/': 'white', o: 'gold' }, r`
      .--.
     / // \
     \ /  /
      '--'
       oo
`);
draw('franc.fine', 'white', { '.': 'blue' }, r`
     /\
    /..\
  /\|. |/\
 /..\  /..\
 \__/__\__/
`);
// The country where nobody can call anybody: a syllable come loose, a birth bracelet with no name,
// the crier's hand bell and his coat with a blank tag.
draw('appel.material', 'white', { '~': 'violet' }, r`
      ~ la
    mi ~ ~
     ~ do ~
      ~ ~
`);
draw('appel.relic', 'white', { o: 'gold', '=': 'pink' }, r`
     o o o
   o       o
  [  ====  ]
   o       o
     o o o
`);
draw('appel.weapon', 'gold', { '|': 'wood', o: 'white' }, r`
       |
      _|_
     /   \
    /_____\
       o
`);
draw('appel.armor', 'violet', { '#': 'white', ':': 'gold' }, r`
    _    _
   / \__/ \
  /| ##:  |\
   |    : |
   |______|
`);
draw('appel.lair.prize', 'copper', { o: 'red', '=': 'gold' }, r`
      ____
     / oo \
     \____/
       ==
       ==
`);
draw('appel.lair.key', 'red', { '=': 'gold' }, r`
     (==)
      ||
      ||=
      ||
`);
draw('appel.lair2.key', 'copper', { '*': 'white' }, r`
     <*>
      |
      |
      |=
      |=
`);
draw('appel.lair2.prize', 'violet', { '#': 'gold', ':': 'white' }, r`
  __:__:__
 / | ## | \
/__|:##:|__\
   |####|
   /____\
`);
draw('chevaliere', 'gold', { '#': 'white' }, r`
      ___
     /###\
    |\___/|
    \     /
     \___/
`);
draw('hochet', 'white', { o: 'gold', '~': 'pink' }, r`
      .oo.
     ( oo )
      '..'
       ||
       ~~
`);
draw('medaillon', 'gold', { '.': 'blue' }, r`
       ()
     .--.
    / .. \
    \ .. /
     '--'
`);
draw('appel.fine', 'grey', { v: 'white', '.': 'violet' }, r`
     ____
   /  v   \
  |  v v . |
   \  .   /
     \__/
`);
// --- Le Ciel par terre
draw('lune.material', 'gold', { '.': 'amber', '*': 'white' }, r`
     /\
  __/  \_
  \  *  /
   )  _.'.
  /_/  . .
     .
`);
draw('lune.relic', 'wood', { '~': 'bone', '*': 'gold' }, r`
          *
  ________
 (~~|  |~~)
 (~~|__|~~)
  \_ __ _/
`);
draw('lune.weapon', 'steel', { ')': 'gold', '(': 'gold', '#': 'blue', '=': 'gold' }, r`
     __
    (  '
     (_)
      |
     =#=
      #
`);
draw('lune.armor', 'blue', { '*': 'gold', '_': 'white', '~': 'white' }, r`
   __   __
  / *\ / \
 |_|  * |_|
   |*   |
   |  * |
   \_~~_/
`);
draw('lune.lair.prize', 'blue', { '*': 'gold', '=': 'steel' }, r`
  *======*
  |      |
  *\____/*
        \
         *
          *
`);
draw('lune.lair.key', 'steel', { 'o': 'gold', '#': 'wood' }, r`
    ____
   /    \#
  | o  o |#
   \    /
    |__|
    |_|
`);
draw('lune.lair2.prize', 'violet', { '~': 'white', '*': 'gold' }, r`
   ~~~~~~
  ~/ ** \~
  /| ** |\
 / |    | \
   | *  |
  /___*__\
`);
draw('lune.lair2.key', 'copper', { '(': 'steel', ')': 'steel', '*': 'gold' }, r`
    .--.
   (    )
    '--'
    /|\
   # | *
  "  #  "
`);
draw('planete', 'orange', { '-': 'white', '=': 'white', '.': 'amber' }, r`
     ____
    /  . \_
  _|--===-'
 '-==-- . |
    \____/
`);
draw('clou', 'steel', { '*': 'gold', '.': 'gold' }, r`
   ______
  |______|
     ||
     ||
     \/
   . ** .
`);
draw('carnet', 'violet', { '"': 'bone', '|': 'pink', '/': 'gold' }, r`
   .-----.
   |"""""| /
   |"""  |/
   |"""""/
   |""  /|
   '-----'
`);
draw('lune.fine', 'gold', { '|': 'green', '\\': 'green', '~': 'green' }, r`
    ____
  ~~    ~
 |  .--._
 |  (oo ) '
  \  '--'
   \|
`);
draw('oeuvre.lame', 'white', { '=': 'gold', '#': 'wood', '~': 'copper', 'o': 'red' }, r`
         _/
       _/~
     _/~/
  =_/~/
   #=/
  o#
`);
draw('oeuvre.habit', 'gold', { '#': 'red', '%': 'blue', '+': 'green', ':': 'white' }, r`
   __/:\__
  /##|:|%%\
  |#+|:|+%|
   |%%:##|
   |++:%%|
   |_/ \_|
`);
draw('oeuvre.anneau', 'gold', { 'a': 'red', 'o': 'blue', 'e': 'green', '*': 'violet' }, r`
    a*o
   /---\
  e     e
  |     |
   \_o_/
`);
draw('oeuvre.fiole', 'ice', { '~': 'violet', '.': 'white', '#': 'wood', 'v': 'dark' }, r`
     [#]
     | |
    / . \
   / ~~~ \
   \  v  /
    \ v /
`);

// --- Sewn for the four feasts
draw('feste.veillee', 'white', { "'": 'gold', '|': 'red', 'i': 'orange' }, r`
   __'_'__
  /( i i )\
 / |  :  | \
 | |  :  | |
   |__:__|
    ~~ ~~
`);
draw('feste.rendu', 'green', { 'o': 'gold', 'u': 'blue', '*': 'red' }, r`
   \\   //
  [u]\ /[o]
  [o] | [u]
  [u] | [o]*
  '---^---'
`);
draw('feste.nuitcourte', 'blue', { '*': 'white', '=': 'violet', '~': 'orange' }, r`
  __\   /__
 / * '-' * \
 \_| *   |_/
   |=====|
   |~~~~~|
   '~~~~~'
`);
draw('feste.soupe', 'white', { '@': 'orange', 'o': 'wood', '|': 'copper' }, r`
    (___)
    | . |
  --|---|--
  | @   o  |
  |  [_]|  |
  \________/
`);

// --- The three houses of the inn
draw('ordre.rendeur', 'blue', { '=': 'wood', '#': 'copper', 'w': 'white', 'o': 'gold' }, r`
  __\_//__
 / ==  w  \
/| == w | \
 |__==__|_|
 | [##o#]
 '--[##]
`);
draw('ordre.gardeur', 'gold', { '_': 'white', 'u': 'wood', '=': 'white', 'i': 'red' }, r`
   (___)
   |ii |
 --|[=]|--
 |[=][=][=]
 | u u u |
 \_______/
`);
draw('ordre.souffleur', 'violet', { '=': 'blue', '(': 'white', 'i': 'white', '.': 'white' }, r`
    /^\   .
  _/ _ \_ (
 /  |=|  \i
|   |=|   |
|   |=|   |
 '-._ _.-'
`);

for (const { item, drawing } of TALE_PIECES) draw(item.id, drawing.base, drawing.tint, drawing.raw);
export const ITEM_ART = art;
// The drawing cut into runs of one colour: [[text, colour], ...] per line.
export function paintedLines({ base, tint, lines }) {
  return lines.map(line => {
    const runs = [];
    for (const char of line) {
      const colour = tint[char] || base;
      if (char === ' ' && runs.length) runs.at(-1)[0] += char;
      else if (runs.at(-1)?.[1] === colour) runs.at(-1)[0] += char;
      else runs.push([char, colour]);
    }
    return runs;
  });
}
