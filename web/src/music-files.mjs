// Ecrit par tools/music/render.py : ou commence et finit la boucle de chaque piece, en secondes.
export const PIECES = {
 "title": {
  "file": "title.mp3",
  "from": 6.3157823,
  "to": 107.3684127
 },
 "village": {
  "file": "village.mp3",
  "from": 7.5,
  "to": 127.5
 },
 "road": {
  "file": "road.mp3",
  "from": 4.4444444,
  "to": 120.0
 },
 "wild": {
  "file": "wild.mp3",
  "from": 7.2727211,
  "to": 123.6363492
 },
 "heights": {
  "file": "heights.mp3",
  "from": 6.6666667,
  "to": 126.6666667
 },
 "odd": {
  "file": "odd.mp3",
  "from": 4.1379138,
  "to": 107.5861905
 },
 "depths": {
  "file": "depths.mp3",
  "from": 8.0,
  "to": 104.0
 },
 "battle": {
  "file": "battle.mp3",
  "from": 3.3333333,
  "to": 90.0
 },
 "boss": {
  "file": "boss.mp3",
  "from": 3.6363492,
  "to": 98.1818141
 },
 "court": {
  "file": "court.mp3",
  "from": 8.5714286,
  "to": 111.4285714
 },
 "kovak": {
  "file": "kovak.mp3",
  "from": 4.2857143,
  "to": 72.8571429
 },
 "victory": {
  "file": "victory.mp3"
 },
 "fall": {
  "file": "fall.mp3"
 },
 "level": {
  "file": "level.mp3"
 },
 "marsh": {
  "file": "marsh.mp3",
  "from": 5.7142857,
  "to": 108.5714286
 },
 "coast": {
  "file": "coast.mp3",
  "from": 5.4545351,
  "to": 103.6363492
 },
 "desert": {
  "file": "desert.mp3",
  "from": 5.0,
  "to": 100.0
 },
 "snow": {
  "file": "snow.mp3",
  "from": 8.0,
  "to": 120.0
 },
 "sylve": {
  "file": "sylve.mp3",
  "from": 5.7142857,
  "to": 97.1428571
 },
 "cinders": {
  "file": "cinders.mp3",
  "from": 5.3571202,
  "to": 101.7857143
 },
 "mists": {
  "file": "mists.mp3",
  "from": 7.2727211,
  "to": 109.090907
 },
 "moor": {
  "file": "moor.mp3",
  "from": 4.7368254,
  "to": 127.8947166
 },
 "harvest": {
  "file": "harvest.mp3",
  "from": 3.8095238,
  "to": 99.0475964
 },
 "bones": {
  "file": "bones.mp3",
  "from": 6.0,
  "to": 126.0
 },
 "glow": {
  "file": "glow.mp3",
  "from": 5.2173696,
  "to": 99.1304308
 },
 "autumn": {
  "file": "autumn.mp3",
  "from": 7.8260771,
  "to": 109.5652154
 },
 "reef": {
  "file": "reef.mp3",
  "from": 7.6190476,
  "to": 114.2857143
 },
 "clock": {
  "file": "clock.mp3",
  "from": 4.0,
  "to": 100.0
 },
 "ink": {
  "file": "ink.mp3",
  "from": 6.3157823,
  "to": 120.0
 },
 "feast": {
  "file": "feast.mp3",
  "from": 4.1379138,
  "to": 91.0344671
 },
 "nearly": {
  "file": "nearly.mp3",
  "from": 4.8979592,
  "to": 112.6530612
 },
 "ball": {
  "file": "ball.mp3",
  "from": 4.090907,
  "to": 102.2727211
 },
 "counting": {
  "file": "counting.mp3",
  "from": 4.8,
  "to": 129.6
 },
 "platform": {
  "file": "platform.mp3",
  "from": 5.7142857,
  "to": 154.2857143
 },
 "whisper": {
  "file": "whisper.mp3",
  "from": 5.0,
  "to": 145.0
 },
 "backwards": {
  "file": "backwards.mp3",
  "from": 5.0,
  "to": 125.0
 },
 "someday": {
  "file": "someday.mp3",
  "from": 2.6086848,
  "to": 86.0869388
 },
 "asking": {
  "file": "asking.mp3",
  "from": 4.6153741,
  "to": 147.6922902
 },
 "rematch": {
  "file": "rematch.mp3",
  "from": 4.2857143,
  "to": 141.4285488
 },
 "contrary": {
  "file": "contrary.mp3",
  "from": 4.6153741,
  "to": 152.3076871
 },
 "unbroken": {
  "file": "unbroken.mp3",
  "from": 4.2857143,
  "to": 111.4285714
 },
 "threshold": {
  "file": "threshold.mp3",
  "from": 5.2173696,
  "to": 135.6521542
 },
 "chalk": {
  "file": "chalk.mp3",
  "from": 5.7142857,
  "to": 142.8571429
 },
 "fight-marsh": {
  "file": "fight-marsh.mp3",
  "from": 2.0930159,
  "to": 69.0697506
 },
 "fight-coast": {
  "file": "fight-coast.mp3",
  "from": 1.9148753,
  "to": 63.1914739
 },
 "fight-desert": {
  "file": "fight-desert.mp3",
  "from": 3.478254,
  "to": 86.9565079
 },
 "fight-snow": {
  "file": "fight-snow.mp3",
  "from": 3.4285714,
  "to": 85.714263
 },
 "fight-sylve": {
  "file": "fight-sylve.mp3",
  "from": 4.1379138,
  "to": 86.8965306
 },
 "fight-cinders": {
  "file": "fight-cinders.mp3",
  "from": 3.6585261,
  "to": 91.4634014
 },
 "fight-mists": {
  "file": "fight-mists.mp3",
  "from": 3.5820862,
  "to": 89.5522222
 },
 "fight-moor": {
  "file": "fight-moor.mp3",
  "from": 2.1428571,
  "to": 70.714263
 },
 "fight-harvest": {
  "file": "fight-harvest.mp3",
  "from": 3.0379592,
  "to": 75.9493651
 },
 "fight-bones": {
  "file": "fight-bones.mp3",
  "from": 2.4,
  "to": 69.5999773
 },
 "fight-glow": {
  "file": "fight-glow.mp3",
  "from": 3.3333333,
  "to": 83.3333333
 },
 "fight-autumn": {
  "file": "fight-autumn.mp3",
  "from": 1.9565079,
  "to": 64.5652154
 },
 "fight-reef": {
  "file": "fight-reef.mp3",
  "from": 3.8095238,
  "to": 80.0
 },
 "fight-clock": {
  "file": "fight-clock.mp3",
  "from": 2.9629478,
  "to": 74.074059
 },
 "fight-ink": {
  "file": "fight-ink.mp3",
  "from": 3.4285714,
  "to": 85.714263
 },
 "fight-feast": {
  "file": "fight-feast.mp3",
  "from": 3.1168707,
  "to": 77.9220635
 },
 "fight-nearly": {
  "file": "fight-nearly.mp3",
  "from": 3.2,
  "to": 80.0
 },
 "fight-ball": {
  "file": "fight-ball.mp3",
  "from": 1.9565079,
  "to": 64.5652154
 },
 "fight-counting": {
  "file": "fight-counting.mp3",
  "from": 3.0769161,
  "to": 76.9230612
 },
 "fight-platform": {
  "file": "fight-platform.mp3",
  "from": 3.1578912,
  "to": 78.9473469
 },
 "fight-whisper": {
  "file": "fight-whisper.mp3",
  "from": 2.0224717,
  "to": 66.7415646
 },
 "fight-backwards": {
  "file": "fight-backwards.mp3",
  "from": 2.8571429,
  "to": 71.4285714
 },
 "fight-someday": {
  "file": "fight-someday.mp3",
  "from": 2.0,
  "to": 66.0
 },
 "fight-asking": {
  "file": "fight-asking.mp3",
  "from": 3.2,
  "to": 105.6
 },
 "fight-rematch": {
  "file": "fight-rematch.mp3",
  "from": 3.0769161,
  "to": 101.538458
 },
 "fight-contrary": {
  "file": "fight-contrary.mp3",
  "from": 3.2432426,
  "to": 107.0270068
 },
 "fight-unbroken": {
  "file": "fight-unbroken.mp3",
  "from": 3.1578912,
  "to": 104.2105215
 },
 "fight-threshold": {
  "file": "fight-threshold.mp3",
  "from": 3.2,
  "to": 105.6
 },
 "fight-chalk": {
  "file": "fight-chalk.mp3",
  "from": 3.3333333,
  "to": 110.0
 },
 "fight-summits": {
  "file": "fight-summits.mp3",
  "from": 3.2876644,
  "to": 69.0410884
 },
 "fight-scissors": {
  "file": "fight-scissors.mp3",
  "from": 3.2432426,
  "to": 81.0810658
 }
};
