#!/bin/bash
# 大众版文案生成守护脚本
TARGET=8100  # 36 combos × 7 scores × 2 + 36 × 6 × 5 + 36 × 6 × 5 + 810 ≈ 8100+
while true; do
  RUNNING=$(ps aux | grep "generate-texts.ts public" | grep -v grep | wc -l)
  if [ "$RUNNING" -eq 0 ]; then
    echo "[$(date)] 进程不存在，重新启动..." >> /workspace/projects/scripts/public-watchdog.log
    cd /workspace/projects && npx tsx scripts/generate-texts.ts public >> scripts/public-gen.log 2>&1 &
    sleep 15
  else
    # 检查是否已完成 - 支持2层和3层嵌套
    PROGRESS=$(python3 -c "
import json,os

def count_texts(data, depth=0):
    total = 0
    if isinstance(data, dict):
        for v in data.values():
            total += count_texts(v, depth+1)
    elif isinstance(data, list):
        total += len(data)
    return total

total = 0
for f in ['public-daily','public-weekly','public-monthly','public-mercury-retrograde']:
  p = f'scripts/.progress/{f}.json'
  if os.path.exists(p):
    d = json.load(open(p))
    total += count_texts(d)
print(total)
" 2>/dev/null)
    if [ "$PROGRESS" -ge $TARGET ]; then
      echo "[$(date)] 生成完成: $PROGRESS 条" >> /workspace/projects/scripts/public-watchdog.log
      break
    fi
    echo "[$(date)] 进程运行中, 已生成: $PROGRESS 条 (目标: $TARGET)" >> /workspace/projects/scripts/public-watchdog.log
  fi
  sleep 30
done
