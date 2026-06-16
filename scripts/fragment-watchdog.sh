#!/bin/bash
# 片段文案库生成看门狗
# 用法: bash scripts/fragment-watchdog.sh
# 功能: 检查生成进度，如果未完成则重启生成进程

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_FILE="$PROJECT_ROOT/scripts/fragment-gen.log"
PID_FILE="/tmp/fragment-gen.pid"

# 目标组合数
PUBLIC_TARGET=720
PERSONAL_TARGET=2160

cd "$PROJECT_ROOT"

# 检查是否已有生成进程在运行
if [ -f "$PID_FILE" ]; then
    OLD_PID=$(cat "$PID_FILE")
    if kill -0 "$OLD_PID" 2>/dev/null; then
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] 生成进程已在运行 (PID: $OLD_PID)，跳过"
        exit 0
    else
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] 旧进程已退出，清理PID文件"
        rm -f "$PID_FILE"
    fi
fi

# 统计进度
PROGRESS_DIR="$PROJECT_ROOT/scripts/.progress"

count_public_done() {
    if [ -f "$PROGRESS_DIR/fragment-public.json" ]; then
        node -e "
            const p = JSON.parse(require('fs').readFileSync('$PROGRESS_DIR/fragment-public.json','utf-8'));
            console.log(Object.values(p).filter(v=>v).length);
        " 2>/dev/null || echo 0
    else
        echo 0
    fi
}

count_personal_done() {
    if [ -f "$PROGRESS_DIR/fragment-personal.json" ]; then
        node -e "
            const p = JSON.parse(require('fs').readFileSync('$PROGRESS_DIR/fragment-personal.json','utf-8'));
            console.log(Object.values(p).filter(v=>v).length);
        " 2>/dev/null || echo 0
    else
        echo 0
    fi
}

PUB_DONE=$(count_public_done)
PER_DONE=$(count_personal_done)

echo "[$(date '+%Y-%m-%d %H:%M:%S')] 大众版进度: $PUB_DONE/$PUBLIC_TARGET"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] 个性化版进度: $PER_DONE/$PERSONAL_TARGET"

# 判断是否全部完成
if [ "$PUB_DONE" -ge "$PUBLIC_TARGET" ] && [ "$PER_DONE" -ge "$PERSONAL_TARGET" ]; then
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] ✅ 全部完成，无需重启"
    exit 0
fi

# 需要继续生成，启动进程
echo "[$(date '+%Y-%m-%d %H:%M:%S')] 🔄 启动生成进程..."

nohup npx tsx scripts/generate-fragments.ts all >> "$LOG_FILE" 2>&1 &
NEW_PID=$!
echo "$NEW_PID" > "$PID_FILE"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] 生成进程已启动 (PID: $NEW_PID)"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] 日志: tail -f $LOG_FILE"
