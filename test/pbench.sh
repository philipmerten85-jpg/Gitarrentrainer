#!/bin/bash
# seriell (paralleles Chrome verfälscht das Timing), nur Modus mit Tab-Erwartung = echter Übungsbetrieb
cd /home/claude/h; H=$1
for k in ${2:-A B C}; do
  E=$(python3 -c "import json;print(json.dumps(json.load(open('truth.json'))['$k']))")
  EXP="$E" OUT=r_${k}_e.json timeout 170 python3 run2.py /home/claude/h/$k.wav /home/claude/h/$H 70
  python3 sc.py $k r_${k}_e.json exp
done
