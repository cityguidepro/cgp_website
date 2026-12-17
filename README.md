# Canada Commerce Community 前端

当前生产入口：[首页](https://cityguidepro.ca/explore/) · [管理后台](https://cityguidepro.ca/admin/) · [文档中心](https://cityguidepro.ca/docs/) · [文档管理](https://cityguidepro.ca/docs-admin/)

所有公开频道使用 `cityguidepro.ca`，社区后台使用 `admin.cityguidepro.ca`。Vercel 保留 local 和 trade 旧域名绑定以提供 308 跳转。发布后检查 [robots.txt](https://cityguidepro.ca/robots.txt) 及[站点地图](https://cityguidepro.ca/sitemap.xml)，确认包含社区文档和知识中心的已发布页面。

生产环境需设置 NEXT_PUBLIC_API_URL、ADMIN_API_URL、ADMIN_API_TOKEN、ADMIN_USERNAME、ADMIN_PASSWORD 和 ADMIN_SESSION_TOKEN。密钥只保存在服务端环境中。

本目录基于 CityGuidePro 的 Next.js Pages Router 前端独立维护，保留原页面、演示内容和品牌。配套 Laravel 后端与管理系统见[后端仓库](https://github.com/cityguidepro/cgp_api_server)。

## 本地运行

使用 Node.js 24 和 npm。首次安装运行 `npm ci`，随后运行 `npm run dev`，访问 [发现页](http://127.0.0.1:4000/explore/) 或 [找搭子](http://127.0.0.1:4000/pal/)。

本地开发模式默认展示示例内容。需要真实登录和注册时，在 .env.local 中配置 NEXT_PUBLIC_API_URL，示例见 .env.example。使用 NEXT_PUBLIC_ENABLE_DEMO_CONTENT=false 可关闭本地演示数据。修改公开变量后重新构建。管理接口的凭据只在服务端配置。

## 验收

1. 运行 `npm run lint`、`npx tsc --noEmit`、`npm run build`。
2. 运行 `npm start -- -H 127.0.0.1 -p 4101`。
3. 在另一终端运行 `node scripts/smoke.mjs`。设置 `NEXT_PUBLIC_ENABLE_DEMO_CONTENT=true` 可按演示模式检查页面、语言路由与访客跳转。关闭演示数据时运行 `NEXT_PUBLIC_ENABLE_DEMO_CONTENT=false node scripts/smoke.mjs`。

上线前需核实富文本清洗、后端权限、登录过期和账号切换，并评估原有 Next.js 13.4.8 的升级。原站部署脚本和域名配置需单独检查。

## 静态文档发布

本机管理后台通过 Laravel 维护文档。执行 `node scripts/export-docs.mjs` 从 4180 端口导出公开内容，检查 data/published-docs.json 和引用图片后提交。未设置 NEXT_PUBLIC_API_URL 时，构建会将目录及各篇正文生成为 HTML。配置 API 的环境仍使用实时数据。

本机静态验收运行 `NEXT_PUBLIC_API_URL='' BUILD_DIR=.next-release npm run build` 和 `node scripts/check-docs.mjs`。部署后运行 `node scripts/check-docs.mjs --online` 核对线上正文。修改或撤回已发布的文档后，需重新导出、构建并发布。

## 社区后台线上发布

[登录社区后台管理文档](https://admin.cityguidepro.ca/admin/collections/cgp-documents)。使用现有超级管理员账号，选择目录并填写标题、网址标识和正文。保存草稿不会替换公开版本。点击发布后，生产站在缓存到期后的首次访问时后台重新生成页面，稍后刷新可见更新。网址标识应保持稳定。原 CGP 登录账号与 Content Hub 账号独立。

生产环境未配置 Laravel API 时，文档页使用社区后台的公开已发布接口，缓存周期为 15 秒。目录仍由 data/published-docs.json 定义。原静态发布脚本仅用于独立静态模式。离线构建不设置 CGP_DOCS_HUB_URL 和 NEXT_PUBLIC_API_URL。测试联调时可将 CGP_DOCS_HUB_URL 指向测试服务，并置空 NEXT_PUBLIC_API_URL。

## 本地示例与生产数据

`npm run dev` 默认允许本地示例。需要用生产构建测试示例时，在本机执行 `NEXT_PUBLIC_ENABLE_DEMO_CONTENT=true npm run build`。Vercel 构建始终关闭示例内容。新增示例记录、模拟详情和示例素材入口须由 `DEMO_CONTENT_ENABLED` 控制。生产页面使用社区后台的已发布内容或已配置的社区 API，数据缺失时显示空状态或加载错误。
