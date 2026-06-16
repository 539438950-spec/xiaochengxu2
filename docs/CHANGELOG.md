# Changelog

本文档记录所有架构优化和功能变更的详细记录，用于版本管理和快速回滚。

## 版本命名规则
- 格式：`v{major}.{minor}.{patch}-{phase}`
- 示例：`v1.0.0-phase0` 表示 Phase 0 的版本

---

## [Unreleased]

### Added
- 新增 Feature Flag 系统（`src/utils/feature-flags.ts`）
- 新增错误监控和日志系统（`src/utils/monitoring.ts`）
- 新增 CHANGELOG.md（版本管理文档）

### Changed
- 无

### Deprecated
- 无

### Removed
- 无

### Fixed
- 无

### Security
- 无

---

## v1.0.0-phase0 (2026-06-06)

### Added
- **Feature Flag 系统**
  - 文件路径：`src/utils/feature-flags.ts`
  - 功能：控制新功能的开启/关闭，支持渐进式发布和快速回滚
  - 配置方式：环境变量 `REACT_APP_FEATURE_{FLAG_NAME}=true/false`
  - 支持的 Feature Flag：
    - `NEW_HOROSCOPE_MODULE`：后端模块化 - 星座运势模块
    - `NEW_MERCURY_RETROGRADE_MODULE`：后端模块化 - 水星逆行模块
    - `NEW_USER_MODULE`：后端模块化 - 用户模块
    - `NEW_COMPONENT_STRUCTURE`：前端架构优化
    - `USE_API_CLIENT`：API 层统一封装
    - `USE_ZUSTAND_STORE`：状态管理规范化
    - `ENABLE_MONITORING`：监控和错误报告

- **错误监控和日志系统**
  - 文件路径：`src/utils/monitoring.ts`
  - 功能：收集错误信息和性能数据，不影响现有功能
  - 使用方式：通过 Feature Flag `ENABLE_MONITORING` 控制
  - 支持：
    - 全局错误捕获（`window.onerror`、`unhandledrejection`）
    - 手动错误报告（`Monitoring.captureError()`）
    - 性能测量（`Monitoring.measurePerformance()`）
    - 自动刷新错误队列（30秒间隔）

- **版本管理文档**
  - 文件路径：`docs/CHANGELOG.md`
  - 功能：记录所有变更，支持快速回滚

### Changed
- 无（Phase 0 只新增文件，不修改现有代码）

### Migration Guide
- 无（Phase 0 完全向后兼容）

### Rollback Plan
如果需要回滚 Phase 0：
1. 删除 `src/utils/feature-flags.ts`
2. 删除 `src/utils/monitoring.ts`
3. 删除 `docs/CHANGELOG.md`
4. 重启应用

---

## Template

## v{version} ({date})

### Added
- 新增功能

### Changed
- 变更的功能

### Deprecated
- 即将移除的功能

### Removed
- 已移除的功能

### Fixed
- 已修复的 Bug

### Security
- 安全问题修复

### Migration Guide
- 迁移指南（如果有 Breaking Changes）

### Rollback Plan
- 回滚步骤（如果有风险变更）

---

**使用说明**：
1. 每次变更都更新此文档
2. 新增功能记录在 `### Added` 部分
3. 修改功能记录在 `### Changed` 部分
4. 移除功能记录在 `### Removed` 部分
5. 每个版本都包含 `### Migration Guide` 和 `### Rollback Plan`

**快速回滚步骤**：
1. 查看对应版本的 `### Rollback Plan`
2. 执行回滚步骤
3. 验证功能是否正常
4. 更新 `### Rollback` 部分记录回滚原因
