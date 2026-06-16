FROM node:20-alpine

WORKDIR /app

# 只复制生产必需的产物和配置
COPY dist/ ./dist/
COPY package.json ./

# 在生产环境中安装依赖（只安装 dependencies，不安装 devDependencies）
RUN npm install --omit=dev --ignore-scripts

EXPOSE 3000

# CloudBase CloudRun 注入 PORT 环境变量，通过 shell 展开后传给 Node
ENTRYPOINT ["sh", "-c", "node dist/main -p ${PORT:-3000}"]
