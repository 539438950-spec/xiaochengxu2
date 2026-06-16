@echo off
set DEEPSEEK_API_KEY=sk-d831c472055f42689328ad486882ca46
set DEEPSEEK_BASE_URL=https://api.deepseek.com
set NODE_PATH=<PROJECT_ROOT>\server\node_modules
cd /d <PROJECT_ROOT>
npx tsx scripts\generate-fragments.ts public
