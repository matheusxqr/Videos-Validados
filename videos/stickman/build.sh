#!/bin/sh
# 11-stickman-papel (palito de tinta no papel; animação do 05, visual do 09) — render final. Uso: sh build.sh   (cada etapa pesada pega o lock sozinha)
# Saída: previas/11-stickman-papel/final.mp4 (480x854, 30 fps, 45 s, -14 LUFS, pico <= -1,5 dBTP, H.264 + AAC, faststart)
# MIXONLY=1 sh build.sh  → só refaz o som e junta com o out/video.mp4 que já existe
set -e
export PATH=$HOME/.local/bin:$PATH
P=/var/lib/openbot/OpenBot/Shared/previas-doesse/projetos/11-stickman-papel
R=/var/lib/openbot/OpenBot/Shared/previas-doesse
O=$R/previas/11-stickman-papel
LIB=/var/lib/openbot/lemo-opuscar
PY=/var/lib/openbot/lemo-opuscar/.venv/bin/python
SFX1=/var/lib/openbot/OpenBot/Agents/agent-176ef109-891b-4686-9fe4-16bcc84d2147/.claude/skills/reels-ui-cards-apple-motion/assets/sfx
SFX2=/var/lib/openbot/OpenBot/Shared/editor-marianas-v2/som/dl
MUS=$R/comum/musica/juliush-ambient-piano-pad.mp3      # "Ambient Piano & Pad" · JuliusH (Pixabay, SEM Content ID)
LOCK=/tmp/doesse-render.lock
mkdir -p $P/out $O

# 1) imagem (~0,1–0,3 s por quadro; 1.350 quadros)
[ -n "$MIXONLY" ] || (cd $LIB && flock $LOCK $PY -I $P/film.py render 0 45 $P/out/video.mp4)
echo "imagem ok $(date +%T)"

# 2) som: voz + música (piano e pads, ~-18 dB sob a voz via sidechain), quase muda na quietude 8,3-9,2,
#    sobe nas pausas e na cauda, fade de 2 s; 12 efeitos gravados, cada um num gesto da animação
#    (igual ao 05, só o 1º efeito trocado: o pop dos compromissos virou lápis tocando o papel)
flock $LOCK ffmpeg -y -loglevel error \
  -i $R/comum/voz_corte.wav \
  -t 45 -i $MUS \
  -i $SFX2/lapis2.mp3 -i $SFX1/whoosh.wav -i $SFX2/papel.mp3 -i $SFX2/cresce.mp3 -i $SFX1/pop2.wav -i $SFX1/pop.wav \
  -i $SFX1/click.wav -i $SFX2/marcador.mp3 -i $SFX2/lapis.mp3 -i $SFX1/ding.wav -i $SFX1/whoosh.wav -i $SFX2/cresce.mp3 \
  -filter_complex "
  [0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=45,asplit=2[v][vsc];
  [1:a]aresample=48000,volume=-6.5dB,afade=t=in:st=0:d=0.4,volume='1-0.94*between(t,8.3,9.2)+0.55*(between(t,28.4,28.8)+between(t,29.7,30.1)+between(t,35.6,36.1)+gte(t,41.9))':eval=frame,afade=t=out:st=43:d=2[m];
  [m][vsc]sidechaincompress=threshold=0.02:ratio=8:attack=40:release=450:makeup=1[md];
  [2:a]adelay=1360|1360,volume=-9dB[s1];
  [3:a]adelay=4380|4380,volume=-10dB[s2];
  [4:a]atrim=0:0.9,adelay=4500|4500,volume=-16dB[s3];
  [5:a]atrim=0:1.2,adelay=9350|9350,volume=-16dB[s4];
  [6:a]adelay=13490|13490,volume=-15dB[s5];
  [7:a]adelay=14760|14760,volume=-15dB[s6];
  [8:a]adelay=21350|21350,volume=-16dB[s7];
  [9:a]atrim=0:0.9,adelay=23600|23600,volume=-17dB[s8];
  [10:a]atrim=0:1.0,adelay=26200|26200,volume=-16dB[s9];
  [11:a]adelay=28800|28800,volume=-14dB[s10];
  [12:a]adelay=32920|32920,volume=-12dB[s11];
  [13:a]atrim=0:1.2,adelay=37300|37300,volume=-20dB[s12];
  [v][md][s1][s2][s3][s4][s5][s6][s7][s8][s9][s10][s11][s12]amix=inputs=14:normalize=0:duration=first,atrim=0:45[a]" \
  -map "[a]" -ar 48000 -c:a pcm_f32le $P/out/premix.wav

# 3) loudness: ganho linear até -14 LUFS + limitador de pico (sem o loudnorm dinâmico, que deu -14,5)
gain_for() {  # $1 = arquivo, $2 = alvo → imprime o ganho em dB
  ffmpeg -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | awk -v tg="$2" '/^ +I:/{i=$2} END{printf "%.2f", tg - i}'
}
G=$(gain_for $P/out/premix.wav -14)
echo "ganho 1: $G dB"
flock $LOCK ffmpeg -y -loglevel error -i $P/out/premix.wav \
  -af "volume=${G}dB,aresample=192000,alimiter=limit=0.76:attack=1:release=60:level=disabled,aresample=48000" \
  -ar 48000 -c:a pcm_s16le $P/out/mix.wav

# 4) junta: H.264 (alvo < 12 MB) + AAC, faststart
enc() {
  flock $LOCK ffmpeg -y -loglevel error -i $P/out/video.mp4 -i $P/out/mix.wav -map 0:v -map 1:a \
    -c:v libx264 -preset slow -crf 21 -maxrate 1700k -bufsize 3400k -pix_fmt yuv420p -r 30 \
    -c:a aac -b:a 160k -ar 48000 -t 45 -movflags +faststart $O/final.mp4
}
enc
# confere no arquivo final (o AAC mexe um pouco); se sair de -14 ±0,2, corrige o ganho e refaz só o som
I=$(ffmpeg -nostats -i $O/final.mp4 -af ebur128=peak=true -f null - 2>&1 | awk '/^ +I:/{print $2}')
echo "final I=$I"
D=$(awk -v i="$I" 'BEGIN{d=-14-i; if (d>0.2||d<-0.2) printf "%.2f", d}')
if [ -n "$D" ]; then
  echo "ajuste de $D dB"
  flock $LOCK ffmpeg -y -loglevel error -i $P/out/premix.wav \
    -af "volume=$(awk -v a="$G" -v b="$D" 'BEGIN{printf "%.2f", a+b}')dB,aresample=192000,alimiter=limit=0.76:attack=1:release=60:level=disabled,aresample=48000" \
    -ar 48000 -c:a pcm_s16le $P/out/mix.wav
  enc
fi
ffmpeg -nostats -i $O/final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
rm -f $P/out/premix.wav
echo "ok: $O/final.mp4"
