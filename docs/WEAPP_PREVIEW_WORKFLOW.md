# 微信联调工作流

这个项目继续使用 `Taro` 同时输出 `H5` 和 `weapp`，但以微信开发者工具显示结果为最终验收标准。

## 结论先说

- `H5` 只负责快速预览交互，不作为微信端最终视觉标准。
- 微信开发者工具建议直接打开 [dist](<PROJECT_ROOT>\dist)。
- 不要在开发者工具开着的时候执行会清空 `dist` 的构建。
- 开发阶段优先使用 `pnpm dev:weapp` 或 `pnpm build:weapp`。

## 当前脚本职责

- `scripts/fix-project-config.js`
  - 保证 [dist/project.config.json](<PROJECT_ROOT>\dist\project.config.json) 的 `miniprogramRoot` 固定为 `./`
  - 保证 `assets/tabbar` 被微信项目包含
  - 自动把根目录的 [project.private.config.json](<PROJECT_ROOT>\project.private.config.json) 同步到 `dist`
- `scripts/weapp-devtools.cjs`
  - 默认把微信项目路径解析到 [dist](<PROJECT_ROOT>\dist)
  - 提供 `doctor / open / route / screenshot` 这些调试入口

## 推荐开发命令

先启动 H5：

```bash
pnpm dev:web
```

再启动微信端监听构建：

```bash
pnpm dev:weapp
```

单次微信构建：

```bash
pnpm build:weapp
```

只在必要时做全量清理构建：

```bash
pnpm build:weapp:clean
```

## 微信开发者工具建议做法

1. 在微信开发者工具中导入 [dist](<PROJECT_ROOT>\dist)。
2. 基础库保持和当前项目一致。
3. 打开“保存后自动热重载”。
4. 开发时不要频繁关闭再重新导入根目录项目。

原因很直接：

- 如果导入仓库根目录，微信工具会盯着 `dist/` 子目录。
- Taro 在重写 `dist` 期间，微信工具容易短暂读到 “`dist/app.json` 不存在”。
- 直接导入 `dist` 后，这类报错会明显减少，微信端和 H5 也更容易保持一致。

## 常用诊断命令

检查 CLI 路径和 `dist` 项目是否完整：

```bash
pnpm weapp:doctor
```

尝试打开微信项目：

```bash
pnpm weapp:open
```

快速切页：

```bash
pnpm weapp:route -- --page pages/index/index
pnpm weapp:route -- --page pages/compatibility/index --mode relaunch
pnpm weapp:route -- --page pages/tarot/index --mode switch-tab
```

截图和对比：

```bash
pnpm weapp:shot -- --page pages/index/index
pnpm weapp:shot -- --page pages/index/index --baseline
pnpm weapp:diff -- --page pages/index/index --max-diff-pixels 150
```

## 页面不一致时先查这四项

1. [dist/app.json](<PROJECT_ROOT>\dist\app.json) 是否存在。
2. [dist/project.config.json](<PROJECT_ROOT>\dist\project.config.json) 的 `miniprogramRoot` 是否为 `./`。
3. [dist/project.private.config.json](<PROJECT_ROOT>\dist\project.private.config.json) 是否已同步。
4. 微信开发者工具当前打开的是不是 [dist](<PROJECT_ROOT>\dist)。

## 当前最稳的联调顺序

1. `pnpm dev:web`
2. `pnpm dev:weapp`
3. 微信开发者工具导入 [dist](<PROJECT_ROOT>\dist)
4. 在微信开发者工具中观察真实 UI
5. 需要切页时用 `pnpm weapp:route`
6. 验收前再执行一次 `pnpm tsc` 和 `pnpm build:weapp`
