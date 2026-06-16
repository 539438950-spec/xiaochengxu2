#!/bin/bash
LOG="/workspace/projects/scripts/gen.log"
cd /workspace/projects

while true; do
    echo "[$(date '+%H:%M:%S')] 启动生成进程..." >> $LOG
    npx tsx scripts/generate-texts.ts all >> $LOG 2>&1
    EXIT_CODE=$?
    echo "[$(date '+%H:%M:%S')] 进程退出, code=$EXIT_CODE" >> $LOG
    
    ALL_DONE=$(python3 -c "
import json,os
types = {'daily':360,'weekly':360,'monthly':360,'natal':60,'ascendant':12,'aspect':5,'mercury-retrograde':3}
all_done=True
for t,expected in types.items():
    p=f'scripts/.progress/{t}.json'
    if not os.path.exists(p): all_done=False; continue
    d=json.load(open(p))
    if t in ['daily','weekly','monthly']: sub=sum(len(v) for v in d.values())
    elif t=='natal': sub=sum(len(v) for v in d.values())
    elif t in ['ascendant','aspect']: sub=len(d)
    elif t=='mercury-retrograde': sub=len(d)
    if sub<expected: all_done=False
print('ALL_DONE' if all_done else 'NOT_DONE')
" 2>/dev/null)
    
    if [ "$ALL_DONE" = "ALL_DONE" ]; then
        echo "[$(date '+%H:%M:%S')] 全部完成!" >> $LOG
        break
    fi
    echo "[$(date '+%H:%M:%S')] 10秒后重启..." >> $LOG
    sleep 10
done
