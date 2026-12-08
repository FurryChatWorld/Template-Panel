# Template-Panel

FurryChatWorld 管理面板前端的样例模版仓库。

本仓库基于 **Vue 3 + TypeScript + Vite + Element Plus** 构建，沉淀了 FurCW 各站点管理面板通用的布局、鉴权、请求层、Mock 数据与页面写法。创建新的管理面板仓库时，可直接以本仓库为模板，删除不需要的业务模块后开始开发。

内置的演示模块包括：

- **数据概览**：统计卡、30 天趋势图、内容状态分布、近期动态；
- **用户管理**：关键词 / 角色 / 状态筛选、服务端分页、详情抽屉、编辑、禁用、删除；
- **内容管理**：分类与状态筛选、新建 / 编辑 / 审核 / 删除、富文本净化展示；
- **分类管理**：卡片式分类维护、配色、使用量统计；
- **系统设置**：站点信息、注册策略、维护模式、环境信息；
- **内置 Mock 数据层**：不依赖后端即可完整体验全部交互。

# 目录

[1. 快速开始](#sec1)\
[2. 环境变量与 Mock 模式](#sec2)\
[3. 目录结构](#sec3)\
[4. 品牌与导航配置](#sec4)\
[5. 页面与路由](#sec5)\
[6. 请求层与后端约定](#sec6)\
[7. 登录 / 登出 / SSO](#sec7)\
[8. 设计规范与全局样式](#sec8)\
[9. 新增一个管理模块](#sec9)\
[10. 测试、构建与部署](#sec10)\
[11. 常见问题](#sec11)

<a id="sec1"></a>
## 1. 快速开始

```bash
git clone <仓库地址>
cd Template-Panel
npm install
npm run dev
```

访问 <http://localhost:8092>。

> 默认使用内置 Mock 数据，无需启动后端即可登录并体验全部页面。

常用脚本：

| 命令 | 作用 |
| - | - |
| `npm run dev` | 启动 Vite 开发服务器（`0.0.0.0:8092`） |
| `npm run type-check` | `vue-tsc --build` 类型检查 |
| `npm run build` | 并行执行类型检查与生产构建 |
| `npm run build-only` | 仅执行 `vite build` |
| `npm run preview` | 预览生产构建产物 |
| `npm run test:unit` | 运行 Vitest 单元测试（追加 `-- --run` 可单次执行） |

环境要求：Node `^22.18.0 || >=24.12.0`（见 `package.json` 的 `engines`）。

<a id="sec2"></a>
## 2. 环境变量与 Mock 模式

复制环境变量模板：

```bash
cp .env.example .env
```

| 变量 | 含义 |
| - | - |
| `VITE_API_BASE_URL` | 管理面板后端地址。留空时默认启用 Mock |
| `VITE_SSO_BASE_URL` | SSO 前端地址，用于登录跳转 |
| `VITE_COOKIE_PREFIX` | 登录 Cookie 前缀，需与后端保持一致 |
| `VITE_USE_MOCK` | `true` / `false`。显式关闭 Mock 时填写后端地址 |

Mock 判定逻辑（`src/api/_service.ts`）：

```ts
export const USE_MOCK =
  mockFlag === 'true' || (mockFlag !== 'false' && !import.meta.env.VITE_API_BASE_URL)
```

因此：

- 本地不配置任何环境变量 → 自动进入 Mock 模式；
- 配置了 `VITE_API_BASE_URL` 且未写 `VITE_USE_MOCK` → 使用真实接口；
- 设置 `VITE_USE_MOCK=true` → 即使配置了后端地址也优先使用 Mock。

Mock 数据会写入 `localStorage`（键名 `fcw-template-panel-mock-v1`），刷新页面后仍保留修改。可在「系统设置 → 重置演示数据」恢复初始状态。

<a id="sec3"></a>
## 3. 目录结构

```
Template-Panel
├── .github/workflows/ci.yml   # 类型检查、单测、构建
├── public/favicon.svg
├── index.html                 # HTML 入口
├── package.json
├── vite.config.ts             # 别名、自动导入、开发端口 8092
├── tsconfig*.json
├── vitest.config.ts
├── env.d.ts
├── .env.example
└── src
    ├── main.ts                # 应用入口：Element Plus、Pinia、Router、主题
    ├── App.vue                # 根组件：设计令牌、字体、页脚与嵌入模式
    ├── config
    │   └── app.ts             # 品牌名、导航、页脚、默认分页大小
    ├── router
    │   └── index.ts           # 路由表与 document.title
    ├── styles
    │   ├── global.css         # Element Plus 圆角 / 间距全局覆盖
    │   └── admin.css          # 管理页通用布局与列表样式
    ├── api
    │   ├── _service.ts        # Axios 实例、Token 注入、401 刷新、Mock 开关
    │   ├── types.ts           # 请求 / 数据模型类型
    │   ├── mock.ts            # 内置 Mock 数据层
    │   ├── panel.ts           # 业务 API 封装（用户、内容、分类、设置）
    │   ├── login.ts           # SID、登出、刷新 Token
    │   └── account.ts         # 当前登录用户资料
    ├── components
    │   ├── adminLayout.vue    # 侧边栏 + 移动端抽屉 + 登录锁
    │   ├── footerModule.vue   # 数据驱动页脚
    │   ├── AdminPageHeader.vue# 统一页头
    │   ├── StatCard.vue       # 统计卡
    │   └── StatusTag.vue      # 用户 / 内容状态标签
    ├── stores
    │   └── session.ts         # 登录态与当前账户
    ├── views
    │   ├── DashboardView.vue
    │   ├── PanelUsersView.vue
    │   ├── PanelArticlesView.vue
    │   ├── PanelCategoriesView.vue
    │   ├── PanelSettingsView.vue
    │   ├── toSSO.vue
    │   ├── logout.vue
    │   ├── NotFound.vue
    │   └── account/callback.vue
    ├── utils
    │   ├── cookie.ts          # Cookie 读写（带前缀）
    │   ├── theme.ts           # 深色模式
    │   ├── format.ts          # 时间 / 数字格式化
    │   ├── sanitize.ts        # 富文本 DOMPurify 白名单净化
    │   └── authSession.ts     # SSO 会话缓存
    ├── assets                 # 字体
    ├── images                 # Logo
    └── types                  # auto-imports、Vue 类型声明
```

路径别名在 `vite.config.ts` 与 `tsconfig.app.json` 中保持一致：

| 别名 | 指向 |
| - | - |
| `@` | `src` |
| `@views` | `src/views` |
| `@components` | `src/components` |
| `@api` | `src/api` |
| `@utils` | `src/utils` |
| `@config` | `src/config` |
| `@stores` | `src/stores` |
| `@styles` | `src/styles` |
| `@assets` | `src/assets` |
| `@images` | `src/images` |

`unplugin-auto-import` 已自动导入 `vue` 与 `vue-router` 的常用 API（`ref`、`computed`、`onMounted`、`useRouter` 等），类型声明生成在 `src/types/auto-imports.d.ts`。

<a id="sec4"></a>
## 4. 品牌与导航配置

站点级配置集中在 `src/config/app.ts`：

```ts
export const appConfig = {
  name: 'FurryChatWorld',
  badge: 'PANEL',
  title: '管理面板模版',
  description: '...',
  logo,
  copyright: '© 2024 – {year} FurryChatWorld. All rights reserved.',
  nav: [
    { path: '/', label: '数据概览', icon: DataAnalysis },
    { path: '/users', label: '用户管理', icon: User },
    // ...
  ],
  footer: {
    description: '...',
    sections: [{ title: '仓库', links: [{ name: '...', url: '...' }] }],
    contact: { name: 'contact@furcw.net', url: 'mailto:contact@furcw.net' },
  },
}
```

- 侧边栏导航、移动端菜单、页脚均由该配置渲染；
- 新建站点时通常只需要修改这里与 `index.html` 标题；
- 导航图标来自 `@element-plus/icons-vue`，新增菜单时直接引入组件即可。

深色模式主题键为 `fcw-template-panel-theme`，见 `src/utils/theme.ts`。

<a id="sec5"></a>
## 5. 页面与路由

| 路由 | 页面 | 说明 |
| - | - | - |
| `/` | `DashboardView` | 统计卡、趋势图、状态分布、近期动态 |
| `/users` | `PanelUsersView` | 用户列表、详情、编辑、禁用、删除 |
| `/articles` | `PanelArticlesView` | 内容列表、新建、编辑、审核、删除 |
| `/categories` | `PanelCategoriesView` | 分类卡片、新建、编辑、删除 |
| `/settings` | `PanelSettingsView` | 站点设置、注册策略、维护模式 |
| `/login` | `toSSO` | Mock 自动登录或跳转 SSO |
| `/logout` | `logout` | 清理登录态并回到登录页 |
| `/callback` | `account/callback` | SSO 回调验证 |
| `/:pathMatch(.*)*` | `NotFound` | 404 |

管理页统一使用 `adminLayout`：桌面端固定侧边栏，移动端抽屉式菜单；未登录时内容区模糊并展示登录浮层。

页面通用结构：

```vue
<main class="admin-page">
  <div class="admin-page__container">
    <AdminPageHeader eyebrow="PANEL · XXX" title="页面标题" description="页面说明">
      <template #actions>
        <el-button type="primary">主要操作</el-button>
      </template>
    </AdminPageHeader>

    <!-- 统计卡 / 工具栏 / 列表 / 分页 -->
  </div>
</main>
```

可复用样式类（`src/styles/admin.css`）：

| 类名 | 用途 |
| - | - |
| `.admin-page` / `.admin-page__container` | 页面与内容容器 |
| `.admin-head` / `.admin-eyebrow` / `.admin-title` / `.admin-desc` | 页头 |
| `.admin-stat-grid` / `.admin-stat-card` | 统计卡栅格 |
| `.admin-toolbar` / `.admin-search` / `.admin-filter` | 吸顶工具栏与筛选控件 |
| `.admin-table-card` / `.admin-pagination` | 表格卡片与分页 |
| `.admin-cell` / `.admin-cell__avatar` / `.admin-cell__title` | 列表单元格式 |
| `.admin-detail-list` / `.admin-form` / `.admin-rich-text` | 详情、表单、富文本 |

<a id="sec6"></a>
## 6. 请求层与后端约定

`src/api/_service.ts` 提供两个 Axios 实例：

- `apiService`：自动注入 `Authorization: Bearer <token>`；遇到 401 / 403 时刷新 Token 并重试一次；失败后跳转登录。
- `publicService`：只注入 Token，不触发登录跳转，适合公开接口或签名 URL。

业务函数统一放在 `src/api/panel.ts`，返回 `Promise<T | null>`，异常时通过 `_error` 弹出提示并返回 `null`。页面只需判断是否为 `null`：

```ts
const res = await api_update_user(account, payload)
if (res === null) return
ElMessage.success('已保存')
```

接口响应约定：

```json
// 单条数据
{ "data": { "id": 1 } }

// 分页数据
{
  "data": {
    "total": 100,
    "page": 1,
    "page_size": 10,
    "items": []
  }
}
```

模版中的示例端点（接入真实后端时按项目调整）：

| 方法 | 路径 | 说明 |
| - | - | - |
| GET | `/api/v1/admin/dashboard` | 概览统计 |
| GET | `/api/v1/admin/dashboard/trend?days=30` | 趋势数据 |
| GET | `/api/v1/admin/dashboard/activities` | 近期动态 |
| GET | `/api/v1/admin/users` | 用户分页列表 |
| POST | `/api/v1/admin/users/:account/update` | 修改用户 |
| POST | `/api/v1/admin/users/:account/status` | 启用 / 禁用 |
| POST | `/api/v1/admin/users/:account/delete` | 删除用户 |
| GET | `/api/v1/admin/articles` | 内容分页列表 |
| POST | `/api/v1/admin/articles/create` | 新建内容 |
| POST | `/api/v1/admin/articles/update` | 更新内容 |
| POST | `/api/v1/admin/articles/review` | 审核内容 |
| POST | `/api/v1/admin/articles/delete` | 删除内容 |
| GET | `/api/v1/admin/categories` | 分类列表 |
| POST | `/api/v1/admin/categories/create` | 新建分类 |
| POST | `/api/v1/admin/categories/update` | 更新分类 |
| POST | `/api/v1/admin/categories/delete` | 删除分类 |
| GET | `/api/v1/admin/settings` | 读取系统设置 |
| POST | `/api/v1/admin/settings` | 保存系统设置 |

Mock 与真实接口的切换只发生在 `panel.ts` 的 `if (USE_MOCK)` 分支，页面代码无需改动。

<a id="sec7"></a>
## 7. 登录 / 登出 / SSO

登录流程：

1. `adminLayout` 启动时调用 `session.bootstrap()`；
2. `ensureAccessToken()` 读取 Cookie 中的 `access_token`，不存在或即将过期时调用 `/api/v1/token/refresh`；
3. 仍然没有 Token 时展示登录锁，点击「前往登录」进入 `/login`；
4. `toSSO.vue` 请求 `/api/v1/sid`，随后跳转到 `VITE_SSO_BASE_URL/login?sid=...`；
5. SSO 回调进入 `/callback`，验证成功后返回面板。

登录态相关文件：

| 文件 | 作用 |
| - | - |
| `src/stores/session.ts` | 当前账户、登录态、刷新与清理 |
| `src/api/_service.ts` | Token 读取、刷新、401 重试 |
| `src/api/login.ts` | SID、登出、刷新 Token |
| `src/utils/cookie.ts` | 带前缀的 Cookie 读写 |
| `src/utils/authSession.ts` | SSO 会话缓存 |

嵌入模式：当页面被 iframe 嵌入或 URL 带 `?embed=1` 时，侧边栏、移动端栏与页脚会隐藏，便于作为其他系统的子面板使用。

<a id="sec8"></a>
## 8. 设计规范与全局样式

设计令牌定义在 `src/App.vue` 的 `:root`：

```css
:root {
  --ink: #1a1a1a;         /* 主文本 */
  --ink-2: #6b6b6b;       /* 次级文本 */
  --ink-3: #a0a0a0;       /* 弱化文本 */
  --paper: #ffffff;       /* 页面底色 */
  --paper-trans: rgba(255, 255, 255, 0.92);
  --line: #e5e5e5;        /* 分割线 */
  --accent: #0071e3;      /* 主题色 */
  --accent-deep: #0a5fd0;
  --accent-soft: #e8f1fc; /* 主题浅底 */
  --radius: 24px;         /* 卡片 / 弹层圆角 */
  --radius-control: 12px; /* 输入框 / 按钮内层圆角 */
  --max: 1290px;
}
```

深色模式通过 `html.dark` 覆盖同名变量，Element Plus 暗色变量由 `element-plus/theme-chalk/dark/css-vars.css` 提供。

`src/styles/global.css` 在 Element Plus 样式之后导入，统一覆盖卡片、按钮、输入框、下拉、消息、弹层等组件圆角。新增全局覆盖时请保持「设计令牌优先、组件覆盖其次」的原则。

字体使用 `src/assets/AlibabaPuHuiTi-3-55-Regular.woff2`，`@font-face` 在 `App.vue` 中声明。

<a id="sec9"></a>
## 9. 新增一个管理模块

以「订单管理」为例：

1. **定义类型**：在 `src/api/types.ts` 增加 `OrderItem`、`OrderListParams`；
2. **补充 Mock**：在 `src/api/mock.ts` 增加订单数据与增删改查逻辑，并在 `mockApi` 中导出；
3. **封装接口**：在 `src/api/panel.ts` 增加 `api_get_orders` 等函数，按 `if (USE_MOCK)` 分支处理；
4. **新增页面**：复制 `PanelUsersView.vue` 为 `PanelOrdersView.vue`，替换字段与操作；
5. **注册路由**：在 `src/router/index.ts` 的 `adminLayout` 子路由中增加 `/orders`；
6. **添加导航**：在 `src/config/app.ts` 的 `nav` 中增加菜单项与图标；
7. **补充测试**：在 `src/api/__tests__/` 中添加 Mock 行为测试。

删除模版自带模块时，按相反顺序清理：导航 → 路由 → 页面 → API → Mock → 类型。

<a id="sec10"></a>
## 10. 测试、构建与部署

```bash
npm run type-check
npm run test:unit -- --run
npm run build
```

GitHub Actions（`.github/workflows/ci.yml`）会在 push / PR 时执行以上三项检查。

生产构建使用环境变量注入配置，例如：

```bash
VITE_API_BASE_URL=https://api.example.com \
VITE_SSO_BASE_URL=https://sso.example.com \
VITE_COOKIE_PREFIX=fcw_panel \
VITE_USE_MOCK=false \
npm run build
```

构建产物位于 `dist/`，可部署到任意静态站点服务（COS、OSS、Nginx、Vercel 等）。由于使用 `createWebHistory`，需要将未知路径回退到 `index.html`。

部署流水线可按站点实际情况接入，FurryChatWorld 其他前端仓库提供了基于 GitHub OIDC + Terraform + 腾讯云 COS/TEO 的完整示例。

<a id="sec11"></a>
## 11. 常见问题

**Q：为什么打开页面没有登录也能看到内容？**\
A：默认处于 Mock 模式，会自动使用演示管理员账户。设置 `VITE_USE_MOCK=false` 后即恢复真实登录流程。

**Q：Mock 模式下退出登录后去哪了？**\
A：会进入 `/login` 并展示「使用演示账户登录」按钮，点击即可重新进入演示面板。

**Q：修改了 Mock 数据，如何恢复？**\
A：进入「系统设置」，点击「重置演示数据」；或在浏览器控制台删除 `localStorage` 中的 `fcw-template-panel-mock-v1`。

**Q：接口返回 401 一直跳登录页？**\
A：检查 `VITE_API_BASE_URL`、`VITE_COOKIE_PREFIX` 是否与后端一致，并确认后端 `/api/v1/token/refresh` 可用。

**Q：页面刷新后 404？**\
A：静态服务器需要配置 SPA 回退（所有未知路径返回 `index.html`）。

**Q：如何调整开发端口？**\
A：修改 `vite.config.ts` 中的 `server.port`，默认 8092。