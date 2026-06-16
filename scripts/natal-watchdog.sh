#!/bin/bash
# 本命盘文案生成守护脚本
LOG="scripts/natal-gen.log"
while true; do
  RUNNING=$(ps aux | grep "generate-texts.ts natal" | grep -v grep | wc -l)
  if [ "$RUNNING" -eq 0 ]; then
    PROGRESS=0
    if [ -f scripts/.progress/natal.json ]; then
      PROGRESS=$(python3 -c "import json; d=json.load(open('scripts/.progress/natal.json')); print(sum(len(v) for v in d.values() if isinstance(v,list)))" 2>/dev/null || echo 0)
    fi
    if [ "$PROGRESS" -ge 420 ]; then
      echo "[$(date)] 本命盘生成完成! 共${PROGRESS}条" >> scripts/natal-watchdog.log
      break
    fi
    echo "[$(date)] 进程断开，当前${PROGRESS}/420，10秒后重启..." >> scripts/natal-watchdog.log
    sleep 10
    cd /workspace/projects && npx tsx scripts/generate-texts.ts natal >> "$LOG" 2>&1 &
  fi
  sleep 15
done
