# 逐页视觉对照

最新的[双端复测报告](RESPONSIVE-AUDIT.md)和[逐页数据表](route-fidelity.csv)可用于核对当前版本。

2026 年 11 月 30 日复测了 19 个长页面及相关报表。手机与桌面的最新差值、图片加载时序和区块截图见[长页面双端校准](LONG-PAGES.md)。下方保留 11 月 29 日的全站测量，便于与历次发布对照。

本轮以 Good 在线预览为参考，比对 AgenlasTheme 的 162 条本地路由。桌面记录覆盖内容容器、卡片、标题、图标和表格；小屏记录覆盖断点切换、折行、抽屉和页面溢出。另用生产构建逐一打开全部路由，检查本地图片解码、脚本异常及可用宽度。日期为 2026 年 11 月 29 日。

参考页保留演示数据。对齐位置时从应用内容起点计算，跳过预览站的临时促销横幅。Landing 使用项目指定的 Agenlas 标志与署名，帮助中心使用本项目的开发文档。[参考仪表盘](https://preview.keenthemes.com/good/?page=dashboards/ecommerce) · [本地页面目录](PAGES.md)

![账户概览主内容区的原版、修改前与修改后对照](account-visual-comparison.jpg)

在 1440 × 900、100% 缩放下，侧栏设置图标的左边缘均为 254.50 px，加号的左边缘相差 0.02 px 以内。电商销售曲线在移向 4 月 9 日的过程中记录到 20 个不同的标记位置，提示框显示 Sales $20K。深色模式下，账户概览、账户设置和社交动态三页的画布、卡片与边框均实测为 `#0f1014`、`#1e1e2d` 和 `#323248`。

| 复核项 | 视口宽度 | 原站高度 | 修复前高度 | 当前高度 |
| --- | ---: | ---: | ---: | ---: |
| 竞拍 · My Sales in Details | 1868 px | 522 px | 569 px | 520 px |
| 项目 · Featured / 9 Degree | 1440 px | 482 px | 396 px | 480 px |
| 课程 · Active Lessons | 390 px | 430 px | 499 px | 431 px |

## 仪表盘、布局和首页

下表记录 1868 × 893 CSS 像素视口中的对应卡片数量，以及卡片宽度差和高度差的中位绝对值。仪表盘另在 1440 和 390 像素宽度复测。Landing 的表项使用首屏主标题尺寸，后续区块依次核对引导、文章、案例、定价与行动按钮。

| 页面 | 比对区域 | 宽差中位值（px） | 高差中位值（px） |
| --- | --- | ---: | ---: |
| [index](https://mrnobody-zst.github.io/AgenlasTheme/?page=index) | 11 张卡片 | 0 | 4 |
| [dashboards/projects](https://mrnobody-zst.github.io/AgenlasTheme/?page=dashboards/projects) | 11 张卡片 | 0 | 14 |
| [dashboards/ecommerce](https://mrnobody-zst.github.io/AgenlasTheme/?page=dashboards/ecommerce) | 11 张卡片 | 0 | 1 |
| [dashboards/marketing](https://mrnobody-zst.github.io/AgenlasTheme/?page=dashboards/marketing) | 9 张卡片 | 0 | 1 |
| [dashboards/social](https://mrnobody-zst.github.io/AgenlasTheme/?page=dashboards/social) | 11 张卡片 | 0 | 0 |
| [dashboards/bidding](https://mrnobody-zst.github.io/AgenlasTheme/?page=dashboards/bidding) | 9 张卡片 | 0 | 2 |
| [dashboards/online-courses](https://mrnobody-zst.github.io/AgenlasTheme/?page=dashboards/online-courses) | 8 张卡片 | 0 | 7.5 |
| [dashboards/logistics](https://mrnobody-zst.github.io/AgenlasTheme/?page=dashboards/logistics) | 11 张卡片 | 0 | 3 |
| [landing](https://mrnobody-zst.github.io/AgenlasTheme/?page=landing) | 首屏主标题 | 1 | 0 |
| [layouts/light-sidebar](https://mrnobody-zst.github.io/AgenlasTheme/?page=layouts/light-sidebar) | 11 张卡片 | 0 | 4 |
| [layouts/dark-sidebar](https://mrnobody-zst.github.io/AgenlasTheme/?page=layouts/dark-sidebar) | 11 张卡片 | 0 | 4 |
| [layouts/mini-sidebar](https://mrnobody-zst.github.io/AgenlasTheme/?page=layouts/mini-sidebar) | 11 张卡片 | 0 | 4 |
| [layouts/light-header](https://mrnobody-zst.github.io/AgenlasTheme/?page=layouts/light-header) | 11 张卡片 | 0 | 4 |
| [layouts/dark-header](https://mrnobody-zst.github.io/AgenlasTheme/?page=layouts/dark-header) | 11 张卡片 | 0 | 4 |
| [layouts/overlay](https://mrnobody-zst.github.io/AgenlasTheme/?page=layouts/overlay) | 11 张卡片 | 0 | 4 |

## 应用页面

65 个页面分别在 1868 × 893 和 390 × 844 两种视口比对。表中为页面主要内容总高度的差值，正值表示本地内容较高。长列表还核对分页、可见行数和滚动容器。聊天列表采用嵌套滚动，视口剩余高度会影响这项测量。

桌面高度差的中位绝对值为 21 px，小屏为 54 px。

| 页面 | 桌面改前（px） | 桌面改后（px） | 小屏改前（px） | 小屏改后（px） |
| --- | ---: | ---: | ---: | ---: |
| [apps/calendar](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/calendar) | 0 | 0 | +300 | 0 |
| [apps/chat/drawer](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/chat/drawer) | -63 | -63 | -672 | +155 |
| [apps/chat/group](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/chat/group) | -155 | -155 | +10 | +10 |
| [apps/chat/private](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/chat/private) | -155 | -155 | +10 | +10 |
| [apps/contacts/add-contact](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/contacts/add-contact) | +178 | -23 | +99 | +30 |
| [apps/contacts/edit-contact](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/contacts/edit-contact) | +178 | -23 | +99 | +30 |
| [apps/contacts/getting-started](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/contacts/getting-started) | -227 | -23 | -162 | +30 |
| [apps/contacts/view-contact](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/contacts/view-contact) | -288 | -23 | +107 | +40 |
| [apps/customers/getting-started](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/customers/getting-started) | +2 | +2 | +58 | +11 |
| [apps/customers/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/customers/list) | -67 | -21 | -76 | -48 |
| [apps/customers/view](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/customers/view) | +203 | +57 | +342 | +105 |
| [apps/ecommerce/catalog/add-category](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/catalog/add-category) | -173 | -10 | -134 | -79 |
| [apps/ecommerce/catalog/add-product](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/catalog/add-product) | +71 | +21 | -54 | -64 |
| [apps/ecommerce/catalog/categories](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/catalog/categories) | -69 | -23 | -145 | -104 |
| [apps/ecommerce/catalog/edit-category](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/catalog/edit-category) | -175 | -12 | -108 | -68 |
| [apps/ecommerce/catalog/edit-product](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/catalog/edit-product) | +126 | +76 | -33 | -55 |
| [apps/ecommerce/catalog/products](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/catalog/products) | -69 | -23 | -19 | +22 |
| [apps/ecommerce/customers/details](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/customers/details) | +327 | +17 | +213 | -2 |
| [apps/ecommerce/customers/listing](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/customers/listing) | -67 | -21 | -62 | -34 |
| [apps/ecommerce/reports/customer-orders](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/reports/customer-orders) | -38 | +9 | -283 | -243 |
| [apps/ecommerce/reports/returns](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/reports/returns) | -63 | -16 | -83 | -42 |
| [apps/ecommerce/reports/sales](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/reports/sales) | -63 | -16 | -66 | -25 |
| [apps/ecommerce/reports/shipping](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/reports/shipping) | -38 | +9 | -225 | -185 |
| [apps/ecommerce/reports/view](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/reports/view) | -63 | -16 | -59 | -19 |
| [apps/ecommerce/sales/add-order](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/sales/add-order) | +666 | -18 | +801 | -81 |
| [apps/ecommerce/sales/details](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/sales/details) | -4 | +37 | +30 | +38 |
| [apps/ecommerce/sales/edit-order](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/sales/edit-order) | +622 | -32 | +629 | -68 |
| [apps/ecommerce/sales/listing](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/sales/listing) | -44 | +2 | +14 | +54 |
| [apps/ecommerce/settings](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/ecommerce/settings) | +49 | +49 | +154 | +119 |
| [apps/file-manager/blank](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/file-manager/blank) | -443 | +8 | -446 | -108 |
| [apps/file-manager/files](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/file-manager/files) | -185 | +6 | -186 | -7 |
| [apps/file-manager/folders](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/file-manager/folders) | -125 | +17 | -111 | +20 |
| [apps/file-manager/settings](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/file-manager/settings) | -17 | -17 | +107 | +54 |
| [apps/inbox/compose](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/inbox/compose) | -2 | -2 | +4 | +4 |
| [apps/inbox/listing](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/inbox/listing) | -16 | -16 | -167 | -167 |
| [apps/inbox/reply](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/inbox/reply) | -175 | -30 | -505 | -149 |
| [apps/invoices/create](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/invoices/create) | -159 | -28 | +15 | +87 |
| [apps/invoices/view/invoice-1](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/invoices/view/invoice-1) | +23 | +33 | +122 | +15 |
| [apps/invoices/view/invoice-2](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/invoices/view/invoice-2) | +34 | +34 | +88 | -1 |
| [apps/invoices/view/invoice-3](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/invoices/view/invoice-3) | -34 | -48 | +38 | -23 |
| [apps/projects/activity](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/activity) | -582 | -93 | -614 | -119 |
| [apps/projects/budget](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/budget) | +60 | +60 | +187 | +33 |
| [apps/projects/files](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/files) | +38 | +13 | +111 | -72 |
| [apps/projects/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/list) | -30 | -30 | +159 | -34 |
| [apps/projects/project](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/project) | +275 | +37 | +353 | -35 |
| [apps/projects/settings](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/settings) | -14 | -25 | +187 | +35 |
| [apps/projects/targets](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/targets) | +40 | +40 | +290 | +86 |
| [apps/projects/users](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/projects/users) | +91 | +91 | +601 | +285 |
| [apps/subscriptions/add](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/subscriptions/add) | -88 | +114 | -96 | +18 |
| [apps/subscriptions/getting-started](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/subscriptions/getting-started) | -279 | +2 | +74 | +11 |
| [apps/subscriptions/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/subscriptions/list) | -67 | -21 | -137 | -109 |
| [apps/subscriptions/view](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/subscriptions/view) | -212 | -13 | -373 | -64 |
| [apps/support-center/contact](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/contact) | -41 | -41 | -369 | +84 |
| [apps/support-center/faq](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/faq) | +138 | +5 | +799 | +62 |
| [apps/support-center/licenses](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/licenses) | +49 | +49 | +499 | +116 |
| [apps/support-center/overview](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/overview) | +34 | -10 | +911 | +62 |
| [apps/support-center/tickets/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/tickets/list) | -12 | +7 | +326 | -17 |
| [apps/support-center/tickets/view](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/tickets/view) | -283 | -1 | +271 | +38 |
| [apps/support-center/tutorials/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/tutorials/list) | +1150 | +33 | +1425 | +244 |
| [apps/support-center/tutorials/post](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/tutorials/post) | +72 | -2 | +641 | +23 |
| [apps/user-management/permissions](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/user-management/permissions) | -24 | +16 | -119 | -83 |
| [apps/user-management/roles/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/user-management/roles/list) | -38 | -38 | -36 | -32 |
| [apps/user-management/roles/view](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/user-management/roles/view) | +391 | +10 | +474 | +73 |
| [apps/user-management/users/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/user-management/users/list) | -22 | +24 | +54 | +95 |
| [apps/user-management/users/view](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/user-management/users/view) | -5 | -5 | +556 | +263 |

## 账户、内容、认证、工具与布局生成器

79 个页面在相同的 Edge 环境分别渲染参考页和 Vue 页面。先留存在线首屏，再用已缓存的参考 HTML、样式、脚本和可用媒体在同一浏览器重新渲染。以 DPR 1 比较桌面主内容区（1440 × 900，x=330–1379、y=96–899）和手机主内容区（390 × 844，x=20–354、y=124–843），独立认证页比较整幅视口。RGB 差为原像素三个颜色通道的平均绝对差，范围是 0–255，越低越接近。X、Y 列是桌面同文案锚点位置偏差的中位绝对值，单位为 CSS 像素。

| 页面 | 桌面改前 RGB 差 | 桌面改后 RGB 差 | 小屏 RGB 差 | 匹配锚点数 | X 中位偏差 | Y 中位偏差 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [pages/about](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/about) | 6.760 | 0.613 | 0.133 | 26 | 0 | 0 |
| [pages/team](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/team) | 7.039 | 0.611 | 0.148 | 25 | 0 | 0 |
| [pages/faq](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/faq) | 12.801 | 1.274 | 4.261 | 29 | 0 | 0 |
| [pages/contact](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/contact) | 8.459 | 5.272 | 6.957 | 26 | 0 | 1.5 |
| [pages/pricing](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/pricing) | 6.189 | 3.108 | 4.626 | 21 | 0 | 0 |
| [pages/licenses](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/licenses) | 15.617 | 6.390 | 17.545 | 38 | 0.5 | 0 |
| [pages/sitemap](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/sitemap) | 8.239 | 0.734 | 2.414 | 49 | 0 | 0 |
| [pages/user-profile/overview](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/user-profile/overview) | 9.879 | 3.871 | 1.130 | 35 | 0 | 0 |
| [pages/user-profile/projects](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/user-profile/projects) | 7.471 | 0.816 | 1.192 | 46 | 0 | 0 |
| [pages/user-profile/campaigns](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/user-profile/campaigns) | 6.428 | 0.399 | 1.133 | 43 | 0 | 0 |
| [pages/user-profile/documents](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/user-profile/documents) | 4.482 | 0.418 | 1.130 | 34 | 0 | 0 |
| [pages/user-profile/followers](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/user-profile/followers) | 5.069 | 2.504 | 1.102 | 44 | 0 | 1.5 |
| [pages/user-profile/activity](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/user-profile/activity) | 6.963 | 3.728 | 1.077 | 38 | 0 | 0 |
| [pages/social/feeds](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/social/feeds) | 20.079 | 6.389 | 11.927 | 45 | 0 | 0.4 |
| [pages/social/activity](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/social/activity) | 15.137 | 6.772 | 13.801 | 71 | 0 | 1.3 |
| [pages/social/followers](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/social/followers) | 14.382 | 4.667 | 5.737 | 67 | 0 | 0.9 |
| [pages/social/settings](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/social/settings) | 13.077 | 3.427 | 6.537 | 53 | 0 | 0.1 |
| [pages/blog/home](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/blog/home) | 25.000 | 0.138 | 3.076 | 15 | 0 | 0 |
| [pages/blog/post](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/blog/post) | 15.385 | 5.207 | 17.919 | 34 | 29.3 | 0 |
| [pages/careers/list](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/careers/list) | 7.634 | 0.908 | 0.347 | 28 | 0 | 0 |
| [pages/careers/apply](https://mrnobody-zst.github.io/AgenlasTheme/?page=pages/careers/apply) | 7.164 | 1.334 | 0.703 | 29 | 0 | 0 |
| [account/overview](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/overview) | 4.773 | 0.276 | 4.496 | 40 | 0 | 0 |
| [account/settings](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/settings) | 4.473 | 1.178 | 14.682 | 30 | 0 | 0 |
| [account/security](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/security) | 5.709 | 2.867 | 1.175 | 37 | 0 | 0 |
| [account/activity](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/activity) | 7.361 | 3.619 | 1.112 | 41 | 0 | 0 |
| [account/billing](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/billing) | 5.916 | 0.493 | 1.205 | 37 | 0 | 0 |
| [account/statements](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/statements) | 5.871 | 1.690 | 1.237 | 49 | 0 | 0 |
| [account/referrals](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/referrals) | 9.337 | 4.838 | 1.097 | 36 | 0 | 0 |
| [account/api-keys](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/api-keys) | 7.158 | 1.236 | 1.067 | 32 | 0 | 0 |
| [account/logs](https://mrnobody-zst.github.io/AgenlasTheme/?page=account/logs) | 5.850 | 0.999 | 1.193 | 56 | 0 | 0 |
| [authentication/sign-in/basic](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/sign-in/basic) | 5.208 | 3.422 | 12.632 | 15 | 0 | 0 |
| [authentication/sign-in/password-reset](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/sign-in/password-reset) | 4.059 | 3.240 | 6.352 | 10 | 0 | 0 |
| [authentication/sign-in/new-password](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/sign-in/new-password) | 4.979 | 4.098 | 8.764 | 14 | 0 | 2.7 |
| [authentication/sign-up/basic](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/sign-up/basic) | 7.514 | 4.809 | 14.141 | 16 | 0 | 0 |
| [authentication/sign-up/multi-steps](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/sign-up/multi-steps) | 4.218 | 2.522 | 14.998 | 23 | 0 | 0.7 |
| [authentication/sign-up/free-trial](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/sign-up/free-trial) | 3.029 | 1.629 | 14.197 | 12 | 0 | 0 |
| [authentication/sign-up/coming-soon](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/sign-up/coming-soon) | 1.630 | 1.594 | 4.802 | 7 | 0 | 19.8 |
| [authentication/general/welcome](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/general/welcome) | 1.881 | 1.828 | 5.451 | 3 | 0 | 19.8 |
| [authentication/general/verify-email](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/general/verify-email) | 1.955 | 1.878 | 5.588 | 6 | 0 | 19.8 |
| [authentication/general/password-confirmation](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/general/password-confirmation) | 2.088 | 1.990 | 5.842 | 5 | 0 | 19.8 |
| [authentication/general/deactivation](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/general/deactivation) | 2.218 | 2.143 | 6.125 | 3 | 0 | 19.8 |
| [authentication/general/error-404](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/general/error-404) | 0.591 | 0.000 | 0.950 | 2 | 0 | 0 |
| [authentication/general/error-500](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/general/error-500) | 1.484 | 1.442 | 4.419 | 3 | 0 | 19.8 |
| [authentication/email/verify-email](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/email/verify-email) | 5.203 | 3.123 | 22.810 | 10 | 0 | 2 |
| [authentication/email/invitation](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/email/invitation) | 4.748 | 2.260 | 8.848 | 11 | 0 | 2 |
| [authentication/email/password-reset](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/email/password-reset) | 4.967 | 3.076 | 23.632 | 10 | 0 | 2 |
| [authentication/email/password-change](https://mrnobody-zst.github.io/AgenlasTheme/?page=authentication/email/password-change) | 2.397 | 1.320 | 5.161 | 8 | 0 | 2 |
| [utilities/modals/general/invite-friends](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/general/invite-friends) | 2.786 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/general/view-users](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/general/view-users) | 3.386 | 0.279 | 0.658 | 3 | 0 | 0 |
| [utilities/modals/general/select-users](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/general/select-users) | 2.862 | 0.221 | 0.591 | 3 | 0 | 0 |
| [utilities/modals/general/upgrade-plan](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/general/upgrade-plan) | 2.966 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/general/share-earn](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/general/share-earn) | 2.931 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/forms/new-target](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/forms/new-target) | 2.977 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/forms/new-card](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/forms/new-card) | 2.419 | 0.146 | 0.482 | 3 | 0 | 0 |
| [utilities/modals/forms/new-address](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/forms/new-address) | 3.644 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/forms/create-api-key](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/forms/create-api-key) | 2.784 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/forms/bidding](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/forms/bidding) | 3.494 | 0.279 | 0.658 | 3 | 0 | 0 |
| [utilities/modals/wizards/create-app](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/wizards/create-app) | 2.682 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/wizards/create-campaign](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/wizards/create-campaign) | 3.784 | 0.279 | 0.658 | 3 | 0 | 0 |
| [utilities/modals/wizards/create-account](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/wizards/create-account) | 3.709 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/wizards/create-project](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/wizards/create-project) | 2.695 | 0.146 | 0.488 | 3 | 0 | 0 |
| [utilities/modals/wizards/top-up-wallet](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/wizards/top-up-wallet) | 3.569 | 0.279 | 0.658 | 3 | 0 | 0 |
| [utilities/modals/wizards/offer-a-deal](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/wizards/offer-a-deal) | 2.957 | 0.146 | 0.488 | 3 | 0 | 0 |
| [utilities/modals/wizards/two-factor-authentication](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/wizards/two-factor-authentication) | 3.124 | 0.200 | 0.557 | 3 | 0 | 0 |
| [utilities/modals/search/users](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/search/users) | 2.738 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/modals/search/select-location](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/modals/search/select-location) | 3.054 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/search/horizontal](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/search/horizontal) | 7.694 | 2.115 | 5.251 | 48 | 0 | 0 |
| [utilities/search/vertical](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/search/vertical) | 7.773 | 3.900 | 9.113 | 51 | 0 | 0.1 |
| [utilities/search/users](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/search/users) | 2.738 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/search/select-location](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/search/select-location) | 3.054 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/wizards/horizontal](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/horizontal) | 6.425 | 1.479 | 5.484 | 13 | 0 | 0 |
| [utilities/wizards/vertical](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/vertical) | 6.053 | 3.042 | 8.565 | 23 | 0 | 5.7 |
| [utilities/wizards/two-factor-authentication](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/two-factor-authentication) | 3.124 | 0.200 | 0.557 | 3 | 0 | 0 |
| [utilities/wizards/create-app](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/create-app) | 2.682 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/wizards/create-campaign](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/create-campaign) | 3.784 | 0.279 | 0.658 | 3 | 0 | 0 |
| [utilities/wizards/create-account](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/create-account) | 3.709 | 0.146 | 0.489 | 3 | 0 | 0 |
| [utilities/wizards/create-project](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/create-project) | 2.695 | 0.146 | 0.488 | 3 | 0 | 0 |
| [utilities/wizards/offer-a-deal](https://mrnobody-zst.github.io/AgenlasTheme/?page=utilities/wizards/offer-a-deal) | 2.957 | 0.146 | 0.488 | 3 | 0 | 0 |
| [layout-builder](https://mrnobody-zst.github.io/AgenlasTheme/?page=layout-builder) | 4.488 | 3.715 | 15.210 | 12 | 0 | 0 |

## 帮助中心

三个页面共用独立文档导航。桌面在 1440 × 900 检查 265 px 侧栏、75 px 顶栏、文章起点和资源栏；手机验证章节跳转和菜单收起。组件及变更页以文档站实际的查询参数定位对应内容。

| 页面 | 已核对内容 |
| --- | --- |
| [help/documentation](https://mrnobody-zst.github.io/AgenlasTheme/?page=help/documentation) | 双列主题卡、搜索、章节锚点、中文文档下载 |
| [help/components](https://mrnobody-zst.github.io/AgenlasTheme/?page=help/components) | 工具章节、色板、示例代码和本地组件入口 |
| [help/changelog](https://mrnobody-zst.github.io/AgenlasTheme/?page=help/changelog) | 标题层级、发布记录、手机导航和页面宽度 |
