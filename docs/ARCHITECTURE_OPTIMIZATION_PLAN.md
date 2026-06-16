# 架构优化长期迭代计划

> **核心原则**： backward compatibility（向后兼容）、gradual migration（渐进式迁移）、zero-downtime（零停机）
> 
> **目标**：在保障现有功能100%稳定的前提下，逐步优化架构

---

## 📋 总体策略

### 三条铁律
1. **不修改现有代码**：新增代码，不删除/修改旧代码
2. **Feature Flag 控制**：所有新功能通过开关控制
3. **并行运行**：新旧代码并行，验证通过后逐步切换

---

## 🗓️ 迭代规划（共 6 个阶段）

| 阶段 | 名称 | 周期 | 风险等级 | 状态 |
|------|------|------|----------|------|
| Phase 0 | 基础设施搭建 | Week 1-2 | 🟢 Low | 📋 Planned |
| Phase 1 | 后端模块化（第一步） | Week 3-4 | 🟡 Medium | 📋 Planned |
| Phase 2 | 前端架构优化 | Week 5-6 | 🟢 Low | 📋 Planned |
| Phase 3 | API 层统一封装 | Week 7-8 | 🟡 Medium | 📋 Planned |
| Phase 4 | 状态管理规范化 | Week 9-10 | 🟢 Low | 📋 Planned |
| Phase 5 | 测试与监控完善 | Week 11-12 | 🟢 Low | 📋 Planned |

---

## Phase 0：基础设施搭建（Week 1-2）

### 🎯 目标
建立安全的基础设施，为后续优化做准备

### ✅ Task List

- [ ] **Task 0.1**：创建 Feature Flag 系统
  - 新增 `src/utils/feature-flags.ts`
  - 通过环境变量或远程配置控制功能开关
  - **不影响任何现有代码**

- [ ] **Task 0.2**：建立错误监控和日志系统
  - 新增 `src/utils/monitoring.ts`
  - 仅收集错误信息，不修改现有逻辑
  - **向后兼容**：可选集成

- [ ] **Task 0.3**：创建版本管理和回滚机制
  - 新增 `docs/CHANGELOG.md`
  - 记录每次变更，支持快速回滚
  - **零风险**

- [ ] **Task 0.4**：搭建测试基础设施
  - 新增 `tests/` 目录
  - 配置 Jest + Testing Library
  - 编写第一个 Smoke Test（验证现有功能）
  - **不影响生产代码**

### 🛡️ 安全保障
```typescript
// 所有新代码都通过 Feature Flag 控制
if (FeatureFlags.isEnabled('NEW_FEATURE')) {
  // 新代码
} else {
  // 旧代码（默认执行）
}
```

---

## Phase 1：后端模块化（第一步）（Week 3-4）

### 🎯 目标
将后端代码从扁平结构迁移到模块化结构，**保持 API 接口不变**

### ✅ Task List

- [ ] **Task 1.1**：创建新目录结构（不删除旧代码）
  ```
  server/src/
  ├── legacy/              # 旧代码（暂时保留）
  │   ├── app.controller.ts
  │   ├── app.service.ts
  │   └── *.ts (所有旧文件)
  └── modules/             # 新模块（逐步迁移）
      └── README.md        # 迁移计划文档
  ```
  - **关键**：旧代码原样保留，新代码写在新目录

- [ ] **Task 1.2**：创建第一个新模块（Horoscope）
  - 使用 NestJS CLI：`nest g module horoscope`
  - 复制逻辑从 `legacy/daily-texts.ts` 到新模块
  - **保持 API 路径和响应格式完全一致**

- [ ] **Task 1.3**：并行路由测试
  - 配置 Feature Flag：`USE_NEW_HOROSCOPE_MODULE`
  - 在 Controller 层做路由分发
  - 新旧模块同时运行，对比测试结果

- [ ] **Task 1.4**：逐步迁移其他模块
  - Mercury Retrograde 模块
  - User 模块
  - 每迁移一个模块，完整测试一遍

### 🛡️ 安全保障
```typescript
// app.controller.ts（兼容层）
@Get('/daily-text')
getDailyText() {
  if (FeatureFlags.isEnabled('USE_NEW_HOROSCOPE_MODULE')) {
    return this.horoscopeModule.getDailyText();  // 新代码
  } else {
    return this.legacyService.getDailyText();   // 旧代码
  }
}
```

---

## Phase 2：前端架构优化（Week 5-6）

### 🎯 目标
重组前端组件目录，**不修改任何组件代码**

### ✅ Task List

- [ ] **Task 2.1**：创建新的组件目录结构
  ```
  components/
  ├── ui/              # 保持原样（49个文件不动）
  ├── business/        # 新增：放置业务组件
  └── README.md        # 说明文档
  ```
  - **关键**：不移动任何现有文件，只创建新目录

- [ ] **Task 2.2**：新增组件时遵循新规范
  - 新组件放在 `components/business/` 或 `components/ui/` 子目录
  - 现有组件保持不变
  - **零风险**

- [ ] **Task 2.3**：创建组件索引文件
  - 新增 `components/index.ts`
  - 统一导出所有组件
  - **可选迁移**：逐步将 `import` 从相对路径改为绝对路径

### 🛡️ 安全保障
- 不删除、不移动任何现有组件
- 新增 `index.ts` 导出文件，不影响现有 `import` 语句
- 新旧 `import` 方式并存，逐步迁移

---

## Phase 3：API 层统一封装（Week 7-8）

### 🎯 目标
创建统一的 API 请求层，**兼容现有请求代码**

### ✅ Task List

- [ ] **Task 3.1**：新增统一 API 客户端
  - 创建 `src/services/api-client.ts`
  - 封装 `Taro.request`，添加拦截器、错误处理
  - **不修改现有 API 调用代码**

- [ ] **Task 3.2**：并行运行新旧请求
  - 现有代码继续直接使用 `Taro.request`
  - 新代码使用 `api-client`
  - 通过 Feature Flag 控制是否使用新客户端

- [ ] **Task 3.3**：逐步迁移 API 调用
  - 每次只迁移 1-2 个 API 调用点
  - 完整测试后再迁移下一个
  - 支持快速回滚到旧代码

### 🛡️ 安全保障
```typescript
// 现有代码（不变）
Taro.request({ url: '/api/daily' });

// 新代码（可选使用）
import api from '@/services/api-client';
if (FeatureFlags.isEnabled('USE_API_CLIENT')) {
  api.get('/api/daily');
}
```

---

## Phase 4：状态管理规范化（Week 9-10）

### 🎯 目标
引入 Zustand 状态管理，**不影响现有状态逻辑**

### ✅ Task List

- [ ] **Task 4.1**：创建 Store 模板
  - 新增 `src/stores/` 目录
  - 创建第一个 Store：`horoscope.store.ts`
  - **不强制使用**，现有组件可以继续使用 `useState`

- [ ] **Task 4.2**：新组件使用 Zustand
  - 从新功能开始使用 Store
  - 现有组件保持不变
  - **并行运行**：部分组件用 Store，部分用 `useState`

- [ ] **Task 4.3**：逐步迁移现有状态
  - 每次迁移一个页面的状态管理
  - 完整测试后再继续
  - 支持回滚

### 🛡️ 安全保障
- 不删除任何 `useState` 代码
- 新旧状态管理方式并存
- 通过 Props 或 Context 实现数据同步（如果需要）

---

## Phase 5：测试与监控完善（Week 11-12）

### 🎯 目标
添加测试覆盖和性能监控，**不影响生产环境**

### ✅ Task List

- [ ] **Task 5.1**：编写单元测试
  - 为所有新代码编写测试
  - 为关键旧代码补充测试
  - **测试代码独立**，不影响主代码

- [ ] **Task 5.2**：添加 E2E 测试
  - 使用 Playwright 或 Cypress
  - 覆盖核心用户流程
  - **仅测试环境运行**

- [ ] **Task 5.3**：性能监控
  - 集成 Sentry 或类似工具
  - 仅收集性能指标和错误
  - **可选开启**，不影响功能

---

## 🔄 回滚策略

### 每个阶段完成后
1. **观察期**：在新代码上线后观察 3-5 天
2. **快速回滚**：如果发现问题，立即通过 Feature Flag 切换回旧代码
3. **问题修复**：在分支上修复问题，测试通过后再合并

### 回滚检查清单
- [ ] Feature Flag 可以快速关闭新功能
- [ ] 旧代码未被删除，可以随时恢复
- [ ] 数据库迁移脚本支持回滚
- [ ] 文档记录回滚步骤

---

## 📊 成功指标

| 指标 | 目标 | 测量方式 |
|------|------|----------|
| 现有功能稳定性 | 100% | 自动化测试 + 手动验证 |
| 新功能采用率 | 逐步提升 | Feature Flag 统计 |
| Bug 数量 | 不增加 | 错误监控系统 |
| 性能 | 不下降 | 性能基准测试 |

---

## 📝 文档维护

- **每次变更**都记录在 `CHANGELOG.md`
- **每次迁移**都更新 `MIGRATION_GUIDE.md`
- **每个新模块**都编写 `README.md`

---

## 🚦 下一步行动

1. **确认计划**：你是否同意这个迭代计划？
2. **开始 Phase 0**：如果同意，我将从 Task 0.1 开始实施
3. **调整优先级**：如果有特定部分需要优先处理，请告诉我

---

**最后承诺**：
- ✅ 不修改现有代码（只新增）
- ✅ 所有新功能通过 Feature Flag 控制
- ✅ 支持快速回滚
- ✅ 每个阶段都完整测试
- ✅ 保持 API 和 UI 100% 兼容

**你的角色**：
- 审查每个阶段的产出
- 测试新功能是否有问题
- 决定是否继续下一阶段

---

**准备好开始了吗？** 请告诉我：
1. 是否同意这个计划？
2. 是否需要调整某些阶段的优先级？
3. 是否需要我立即开始 Phase 0 的实施？