# Canada Commerce Community 管理后台

Vercel 项目 `cgp-admin` 的生产入口为 [admin.cityguidepro.ca](https://admin.cityguidepro.ca)。根路径跳转到 Payload 管理界面。官方账号模块支持社区超级管理员及获准的运营人员登录。运营人员仅按已授予的权限管理帖子。迁移时保留了现有管理员账号、会话和偏好。之后原 Content Hub 的账号和密码变更不会同步到社区库。

生产库为 Neon 项目 Canada Commerce Community 的 cgp_community，PostgreSQL 17。public 存放社区内容、分类和历史版本，cgp_private 存放后台账号、会话、偏好及编辑锁。后台仅用 community_app 连接，不自动迁移数据库。旧库保留迁移时的内容作为回退副本，后续写入不会自动同步。若需要回退，先停止写入并对齐迁移后的增量，再恢复旧角色权限和连接。

## 部署

在本目录使用 Node 24 和 npm ci。使用 npm run build 验证构建。Vercel 生产环境需要 DATABASE_URI、独立生成的 PAYLOAD_SECRET 和 NEXT_PUBLIC_SERVER_URL。后者为 https://admin.cityguidepro.ca 。生产凭据仅在 Vercel 项目中配置。开发时使用独立测试库。

`db/standalone.sql` 只用于初始化空库，不含数据或凭据。完成初始化后单独配置角色登录和密码，保留 search_path 为 cgp_private, public。恢复数据时需恢复全部版本表，并将各序列推进到不低于已有最大 ID。`db/community.sql` 仅描述迁移前共享库的权限结构，禁止在独立库执行。

## 验收

检查根路径跳转、/admin/login、未登录请求 /api/cgp-documents 返回拒绝，以及 /api/jkt-questions 和 /api/mochi-products 不存在。登录后核对五个模块。发布操作会影响线上内容。

## 服务商自主收录

主站 /directory/ 的「申请收录」通过同源 POST /api/directory-submit/ 转交给 https://admin.cityguidepro.ca/api/cgp-providers/submit 。两个项目的服务端环境都要配置相同的 CGP_SUBMIT_SECRET，使用随机生成的至少 32 字符密钥，禁止放进 NEXT_PUBLIC 或提交仓库。开发模式另外在主站配置 CGP_LOCAL_SUBMIT_HUB 指向本地独立后台，例如 http://127.0.0.1:3021 。重启两个服务后生效。

商家只提交官网，采集器读取同站公开资料。相同域名去除 www 后复用记录。采集失败提示重试。公开申请不会覆盖已有档案。新草稿的采集依据包含 importSource「商家自主提交」，未勾选联系方式公开授权。管理员在服务商目录核对后按原流程发布。新提交的待审核卡片置于列表顶部，仅提交浏览器可见。签名 HttpOnly Cookie 自最近一次成功新建起有效 90 天，保留最近 50 条记录的凭证。重复提交不授予查看权。发布后只显示公开卡片。

上线前在隔离测试库并发提交同一域名，确认只新增一个草稿，公开列表不变。检查无密钥直接访问返回 403，错误网址返回 400。主站请求频率限制按单进程计算，多实例环境建议加入口限流。

### 服务商营业地址与审核

已有数据库升级前执行 `db/provider-address.sql`，同时扩展主表和版本表。全新安装使用更新后的 `db/standalone.sql`。历史记录默认不公开地址，可在编辑页重新采集或手动填写。营业地址须核对并勾选授权后发布。家庭仓、兼营家庭仓及未明确为海外仓的仓库不展示地址。审核状态直接取自 Payload 的草稿和发布状态，列表可按主分类和审核状态组合筛选。
已有数据库展示服务条件前还需执行 `db/provider-terms.sql`。适用业务、服务限制、最低数量、处理时效均由管理员核实后选填，发布后公开。
