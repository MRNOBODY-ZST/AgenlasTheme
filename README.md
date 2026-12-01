# Agenlas Lab 前端模板开发与使用手册

解压项目，安装依赖，打开首页后即可使用 162 个本地页面。本手册以“新增每周销售看板”和“把库存接到一个可写的 API”两项练习，串起 Vue 3、TypeScript、Vue Router、Pinia 与 Axios 的实际用法。

下载版文档见 [中文 Word 手册](docs/电商仪表盘开发与使用手册.docx)。按菜单查页请参阅 [162 页目录](docs/PAGES.md)。

验证器扫码与手动输入、工单表单、关闭确认和菜单的使用步骤，连同手机对照截图、逐弹窗测量和可运行的点击测试，见[交互对照与复测指南](docs/INTERACTIONS.md)。页面尺寸与换行记录见[手机与桌面复测](docs/RESPONSIVE-AUDIT.md)、[逐页数据](docs/route-fidelity.csv)、[长页面区块校准](docs/LONG-PAGES.md)和[全站视觉对照](docs/VISUAL-AUDIT.md)。

## 启动模板

### 从空目录启动

从 Node.js 官网安装 22.12 或更高版本及其随附的 npm。解压源码包，找到含 `package.json`、`package-lock.json`、`src/` 和 `public/` 的目录。Windows 可在此文件夹右键选择“在终端中打开”，macOS 或 Linux 可在终端执行 `cd` 进入该目录。[下载 Node.js](https://nodejs.org/en/download)

```sh
node --version
npm --version
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

`npm ci` 根据锁文件安装依赖。终端出现 Vite 的 Local 地址后保留该窗口。Windows PowerShell 如果提示禁止执行 npm.ps1，用 `npm.cmd` 执行同样的命令。

### 在浏览器确认结果

| 本地地址 | 打开后可做的第一件事 |
| --- | --- |
| [首页](http://127.0.0.1:5173/) | 查看 Agenlas Lab 标识及 Landing 首页，使用页面导航或进入管理后台。 |
| [默认管理仪表盘](http://127.0.0.1:5173/?page=index) | 打开左侧 Dashboards 分组并切换主题。 |
| [电商仪表盘](http://127.0.0.1:5173/?page=dashboards/ecommerce) | 核对 Expected Earnings 为 $69,700，再把指针移到销售曲线。 |
| [日历](http://127.0.0.1:5173/?page=apps/calendar) | 选择 Week，在小时网格中添加事件。 |

在首页点 **Try Demo** 进入管理后台，点侧栏 Logo 再回到首页。在终端按 Ctrl+C 停止服务，再执行 `npm run dev` 即可继续工作。本文链接使用开发端口 5173。端口变化时，替换问号前的站点地址。

## 认识首页与开发路线

顶部 **How it Works**、**Features**、**Pricing** 和 **Projects** 定位到首页各区。**Try Demo** 和 **Create a Team** 进入默认管理仪表盘。**Take a Tour** 打开用户项目页。要直接访问同一个首页，也可使用 [Landing 地址](http://127.0.0.1:5173/?page=landing)。

![Agenlas Lab 首页](docs/landing-preview.jpg)

### 按目标选择章节

| 想实现的结果 | 阅读顺序 |
| --- | --- |
| 给产品换品牌 | [替换品牌与主题](#替换品牌与主题) → [构建与发布到子目录](#构建与发布到子目录) |
| 做一张自己的数据看板 | [新增每周销售看板](#动手新增每周销售看板) → [选择图表](#为自己的数据选择图表) → [调整动画和提示](#修改曲线动画与提示) |
| 把演示库存接到服务端 | [运行示例 API](#运行一个能保存库存的-api) → [修改 Pinia 保存动作](#将-pinia-的保存动作接到服务端) |
| 找某个现成页面 | 打开 [162 页目录](docs/PAGES.md) 按菜单名称查找。下载 Word 后可使用附录里的页面链接。 |

## 页面范围与导航

### 按功能查找页面

| 页面入口 | 内容与路径 |
| --- | --- |
| 仪表盘与 Landing · 9 | Default 及 Projects、eCommerce、Marketing、Social、Bidding、Online Courses、Logistics 七个专题仪表盘，另有独立的 Landing。Landing 同时支持根地址和 ?page=landing。除电商以外的七个仪表盘共配置 70 张卡片。 |
| Layout Options · 6 | 同一个 Default 仪表盘提供浅色、深色、迷你侧栏、浅色页首、深色页首及覆盖式导航。 |
| 页面与工具 · 79 | Corporate、User Profile、Social、Blog、Careers 共 21 页，Account 9 页，Authentication 17 页，Utilities 31 个唯一路径，另有 Help 下的 Layout Builder。 |
| Apps · 65 | 项目、电商、联系人、支持中心、用户、客户、订阅、发票、文件、收件箱、聊天和日历。打开后可在本地浏览各自的数据与表单。 |
| Help · 3 | Components 列出本地组件实例，Documentation 提供中文 README、Word 与页面目录，Changelog 汇总模板功能。 |

完整菜单名称和可直接打开的 URL 见 [页面目录](docs/PAGES.md)。同一个 Top Up Wallet 页面同时位于 Utilities → Modals → Wizards 和 Utilities → Wizards。目录按唯一路径计数。

### 全站入口

侧栏支持展开分组，移动端从左上角按钮打开。顶部搜索接受页面名称、仪表盘区域、订单号、客户名或库存商品。用上下方向键选中结果，按 Enter 进入。

顶栏的 **Quick Links** 分别打开项目预算、设置、项目列表和成员页。通知按钮里的 **Alerts**、**Updates** 和 **Logs** 对应提醒、项目动态和事件记录。迷你侧栏与悬浮布局使用图标导航，将鼠标移到图标上，或用键盘聚焦后按右方向键，即可展开该组页面。点击左侧齿轮后选择 **Layout settings** 可以设置外观。

进入 **Help → Documentation** 可阅读安装说明，搜索文档章节，或下载中文手册。**Help → Components** 提供色板、间距、字号和本地组件示例；手机上使用文档顶栏的菜单按钮切换章节。

Select Project 切换当前项目；旁边的加号打开 Create Project 分步向导，完成后新名称出现在选择器中。各名称展示同一份演示业务数据。明暗主题、侧栏和项目选择保存在当前浏览器。顶栏的快捷聊天与通知用于本次浏览，应用区的 Chat 和 Inbox 另有持久化记录。

### 独立页面

Landing 与 Authentication 使用独立布局。注册、登录、密码重置、双重验证和邮件样板用于演示界面与表单步骤。在 Sign In → Basic 试填演示表单，观察校验与提交后的跳转。接入账户系统时，从对应表单处理函数调用自己的会话接口。

## 替换品牌与主题

### 修改名称、标识与网站图标

打开 `src/brand.ts`。模板名称为 **Agenlas Lab**，Landing 页脚署名为 **Agenlas&NodeXI**。`homeUrl` 随 Vite base 改变。侧栏、页首和独立页面通过 `src/components/BrandLogo.vue` 复用品牌标识。

| 想调整的内容 | 修改位置与验证方式 |
| --- | --- |
| 显示名称 | 修改 brand.name，刷新页面后查看浏览器标题和品牌图片的替代文本。SVG 里的字标随 SVG 文件一起替换。 |
| 横向品牌标识 | 当前文件是 `public/media/logos/agenlas-lab-logo.svg`。保持文件名即可直接换图。也可把新 SVG 放到同一目录，并把 brand.logoPath 改为 `media/logos/公司标识.svg`。 |
| 标签页小图标 | 当前文件是 `public/media/logos/agenlas-lab-favicon.svg`。用方形图标替换。使用新文件名时同步检查 `brand.iconPath` 与 `index.html` 内的 icon 链接。 |
| Landing 页脚署名 | 修改 brand.credit。打开根地址滚动到底部核对。默认后台和电商页共用管理外壳。 |

在明暗两种主题查看品牌图的边界。BrandLogo 在深色表面为原始字标提供浅色衬底。部署到子目录时，品牌路径写为相对于站点根的 `media/logos/...`，资源和首页链接会跟随部署目录。

### 修改主题颜色

打开 `src/styles.css`。在已有的 `:root` 和 `:root[data-theme="dark"]` 规则中修改变量。下面的值可作为蓝色主题的起点。

```css
:root {
  --primary: #397bbd;
  --focus: #397bbd;
}
:root[data-theme="dark"] {
  --primary: #69aceb;
  --focus: #91c7f8;
}
```

保存后在管理页检查侧栏选中项、主按钮和键盘焦点。点顶栏主题选择器切到深色，再选 System 跟随操作系统。`src/stores/preferences.ts` 会更新根元素 data-theme 并保留偏好。

## 项目结构与路由

### 从 URL 到页面

示例 `/?page=apps/ecommerce/catalog/products` 可收藏、刷新和分享，也支持浏览器前进后退。Vue Router 接管同站的 page 链接，`src/App.vue` 根据查询参数选择异步加载的页面组件。根地址和 `?page=landing` 打开独立首页，`?page=index` 打开默认管理仪表盘。打开未注册的 page 会显示 Page not found 并提供返回入口。

| 位置 | 职责 |
| --- | --- |
| `src/main.ts`、`src/router.ts` | 注册 Pinia、Vue Router，加载 Inter 字体和全局样式，处理本地导航与滚动。 |
| `src/menu.json`、`src/navigation.ts` | 菜单树、路径查找、层级、静态资源 base 与 Word 下载地址。 |
| `src/App.vue`、`src/components/` | 外壳、工具栏、侧栏、电商指标和订单、配送、库存交互。 |
| `src/pages/dashboards/` | DashboardPage、专题卡片、图表、表格、日程与 Landing。 |
| `src/pages/apps/` | 应用布局和交互、日历、聊天与收件箱、应用商品和订单数据。 |
| `src/pages/sections/` | 账户、认证、企业、社交、工具和多步向导。公共渲染及按需加载的弹窗。 |
| `src/pages/HelpPage.vue` | 本地组件索引、文档和变更页。 |
| `src/services/api.ts`、`src/stores/`、`src/types/` | 共享请求客户端、状态管理和电商接口类型。 |
| `public/data/`、`public/media/` | JSON 样例、路由视图描述、本地图片和图标。 |

### 从页面定位到源码

要改商品目录，先打开 Apps → eCommerce → Catalog → Products，读取地址中的 `page=apps/ecommerce/catalog/products`。在 `public/data/apps/ecommerce/catalog/products.json` 找初始表头、行和表单配置。表格排序和分页在 `src/pages/apps/AppTable.vue`，商品增改后的列表合并在 `src/pages/apps/catalog.ts`。这样可以分别调整初始样例、通用交互和业务写入。

要改电商仪表盘的图表金额，打开 `src/components/OverviewCards.vue` 找到传入 SalesChart 的 monthly 字段，再到 `src/stores/dashboard.ts` 查找这个字段所在的接口。Network 的 Response 与 `public/data/metrics.json` 使用同一结构。

## 动手新增每周销售看板

这次练习创建 `dashboards/weekly-sales`。最终侧栏会多出 Weekly Sales，主区域会显示线上和门店两个销售系列。可以直接使用 [完整页面数据](docs/examples/weekly-sales.json)。

### 复制页面配置

在项目根目录运行以下命令。它把教程样例放到运行时读取的位置。

```sh
node -e "require('node:fs').copyFileSync('docs/examples/weekly-sales.json','public/data/dashboards/weekly-sales.json')"
```

配置根部的 `layout` 决定卡片出现的位置。`{"card":"weekly-turnover"}` 对应 `cards["weekly-turnover"]`。卡片的 `title` 显示在图表上方，`chart.labels` 控制星期，`chart.names` 与 `chart.series` 按同一顺序存放系列名和数值。

### 将新页面接入菜单

打开 `src/menu.json`，在 `name` 为 Dashboards 的 `children` 数组中添加下面这个对象。相邻对象间保留 JSON 逗号，路径与复制的文件名相对应。

```json
{"name": "Weekly Sales", "path": "dashboards/weekly-sales"}
```

保存后点击侧栏 Dashboards → Weekly Sales，或打开 [本地练习页](http://127.0.0.1:5173/?page=dashboards/weekly-sales)。浏览器 Network 面板应看到 `data/dashboards/weekly-sales.json` 返回 200。切换另一页再点浏览器后退，Weekly Sales 应重新出现。

### 完成第一次更改

在练习页用 Tab 聚焦图表，按 End 查看最后一个点，初始读数为 Fri、Online $196、Store $127。打开 `public/data/dashboards/weekly-sales.json`，把 `series[0]` 中周五的 `196` 改成 `235`。刷新练习页并查看 Fri 的 Online 提示值。把 `mode` 从 `area` 改成 `bars` 后刷新，可看到同组数据改以柱形呈现。这个步骤把菜单路径、显示组件和数据文件逐个串起来。

专题页渲染由 `DashboardPage.vue` 取路径末段，`DashboardLayout.vue` 对照 card 键布置卡片，`DashboardWidget.vue` 决定卡片组成，`WidgetChart.vue` 绘图。新增同类型页面时可以沿用这条路径。

## 为自己的数据选择图表

### 先决定读者要比较什么

| 要回答的问题 | 使用的组件与数据 |
| --- | --- |
| 每日销售如何变化 | 电商使用 `SalesChart.vue`，接收带日期的 points 和纵轴 axis。专题图可用 `WidgetChart.vue` 的 area 模式。 |
| 哪个日期或分组数值更高 | 用 bars。每组一个 labels 项，每个系列的数值按 labels 顺序填入。horizontal 可用于横向条形。 |
| 正负两侧或短趋势怎样变化 | diverging 适合正负比较。spark 可嵌入紧凑指标卡。bubble 用于气泡样式的图。 |
| 每一类占总量多少 | 用 `ChartRing.vue`，传分类名、数值和颜色。它按非负数值的相对大小绘制圆环。 |

### 把图表嵌入 Vue 组件

下面的组件可放到 `src/components/ChannelMix.vue`。在现有页面的 script setup 中导入 ChannelMix，在 template 中写 `<ChannelMix />` 即可呈现。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import ChartRing from './ChartRing.vue'
const segments = ref([
  { label: 'Online', value: 72, color: '#4fc9da' },
  { label: 'Store', value: 28, color: '#b8d935' },
])
</script>
<template>
  <ChartRing :segments="segments" :size="125" :line="18"
    label="Sales by channel" />
</template>
```

在同一组件里执行 `segments.value[0]!.value = 84`，Vue 会更新占比。在“每周销售看板”练习中则修改 chart.mode、labels、names 和 series。如果接口按周返回数据，把这些字段映射成 `src/pages/dashboards/types.ts` 里的 ChartData 后传给 `<WidgetChart :chart="weekly" />`。

## 修改曲线、动画与提示

### 用一个日期核对数据流

打开 `public/data/metrics.json`。在 monthly.points 中找到 `{"date":"2026-04-09","value":20000}`。把 20000 改成 21500 并刷新电商页，悬停 Apr 09 核对新值，再用 View data 查看表格金额。使用示例 API 时，该服务读取同一份 JSON。monthly.amount 是卡片摘要字段。调整展示口径时要同时修改对应总额。

`src/stores/dashboard.ts` 通过 Axios 读取数据，`src/types/metrics.ts` 校验响应。`OverviewCards.vue` 将 monthly 交给 SalesChart，`DiscountSales.vue` 将 discounted 交给同一组件。图表界面、无障碍文本和 CSV 共同读取传入的数据点。

### 调整自己实现的 SVG 图表

`src/components/chartMotion.ts` 把容器尺寸、数据索引、移动轨迹和浮层位置集中管理。SVG 的 viewBox 使用绘图坐标，路径和标记可随容器缩放。界面提示层按 CSS 像素定位。在窄屏、高像素密度屏幕或浏览器缩放时，图表组件根据容器尺寸重新计算位置。

| 工具 | 在组件中如何使用 |
| --- | --- |
| `useChartSize(host)` | 将真实容器绑定到 Vue ref。ResizeObserver 提供 width 和 height，随后据此计算每个有效点的 x、y。 |
| `curvePath(points)` | 根据数据锚点绘制三次贝塞尔路径。需要让光标沿着曲线移动时，给 useChartCursor 的第三个参数传 true。 |
| `useChartCursor(count, point, curved)` | select(i) 更新选中索引。index 用于读真实日期、数值和标签，position 用于移动标记、竖线与浮层。 |
| `tooltipPosition`、`useChartDismiss` | 前者根据绘图区和浮层尺寸计算位置，后者处理区域外关闭。聚焦、离开和键盘事件绑定在图表交互容器。 |

`useChartEntrance` 在图表首次进入可视区时推进绘制进度。交互光标用约 155 毫秒的缓动过渡。快速跨过数个数据点时，从当前已经绘出的位置继续移动。键盘支持方向键和 Home / End，Esc 可收起提示。在操作系统启用“减少动态效果”后，选中点直接就位。可以缩窄窗口或用 Tab 聚焦电商曲线，分别核对日期、竖线和金额。

## 电商仪表盘操作

### 查看指标和图表

Expected Earnings、Orders This Month、Average Daily Sales 和新客卡片展示主要指标。悬停 Sales This Months 或 Discounted Product Sales 的曲线，可读取当天日期和 Sales 金额。竖向虚线连接曲线点和横轴日期。用 Tab 聚焦曲线后，左右方向键可逐点阅读。图表右上角菜单中的 View data 切换到数据表，Generate Reports 导出整条时间序列。

点击新客头像末尾的 +42 可打开客户名单。数值、姓名和日期均来自样例，可替换为实际统计口径。

### 查询订单、配送与库存

1. **Recent Orders** 支持切换 T-shirt、Gaming、Watch、Gloves、Shoes。点商品进入商品页，打开卡片菜单并选 Generate Reports 可导出当前分类。
2. **Product Orders** 支持组合 Category、Status 和搜索。输入订单号或客户名可缩小范围，行末加号展开商品、数量与小计，点客户名打开订单摘要。
3. **Product Delivery** 的商品名进入商品页。收件人和 Order Details 进入订单详情。行菜单的 Shipment details 显示配送摘要。
4. **Stock Report** 可按分类、库存状态过滤。点商品进入对应商品页，View Stock 打开商品目录。

### 选择录入入口

插画卡片的 **View App** 进入 Apps → eCommerce 的订单列表，**New Product** 进入商品目录的完整新增页。保存后在对应应用列表检查商品。商品目录、分类和销售订单的本机编辑记录由应用模块保存。

要给电商仪表盘的 **Stock Report** 加一条演示库存，在 Recent Orders 卡片菜单选 **New product**。此快速表单使用独立的库存数据，库存量 0 为 Out of Stock，1 至 9 为 Low Stock，10 起为 In Stock。价格保留两位小数，数量为非负整数。产品 ID 自动统一为大写并带 #，界面会提示重复 ID。

## 应用、表单与保存范围

### 日历、聊天与邮件

- **Calendar** 初始提供 15 个示例事件。Month 浏览整月，Week 和 Day 按小时显示，List 集中列出日程。点时段或 Add Event 新建。点事件打开详情，可编辑时间、地点和说明，或选择 Delete 并确认。
- **Chat** 提供私聊、群聊和侧滑会话入口。选择联系人或会话，输入消息并发送，也可附上文件。同一浏览器可再次查看已发送内容。
- **Inbox** 点整行打开会话，展开具体一封邮件的信头后可回复发件人或转发引文。Send 旁的菜单支持 Save & archive 和 Schedule send。Scheduled 保存待发送记录，应用在打开时处理已到期的记录，并将其移入 Sent。

应用区的商品、分类和订单表单支持新增及编辑。表格依页面支持搜索、分页、排序、行选择或操作菜单。账户页和工具页提供本地表单、选择器与分步向导。Layout Builder 可导出 `good-layout.json`。地点选择演示使用本地街区图。点击后返回该图上的坐标。

### 刷新后会保留什么

| 浏览器存储项 | 内容 |
| --- | --- |
| `good-dashboard.preferences.v1` | 明暗模式、收起侧栏、选中及添加的项目名称。 |
| `good-dashboard.products.v1` | 电商仪表盘快速新建的 Stock Report 库存。 |
| `good.apps.catalog.v2` | 应用内商品、分类、销售订单的新增和编辑。 |
| `good.apps.forms.*` / `good.apps.hidden.*` | 按页面保存的普通表单字段和已隐藏的表格行。 |
| `good.apps.records.v1` | 应用表格弹窗中新增的客户、用户和权限记录。 |
| `good.apps.calendar.v1` | 日历事件。 |
| `good.messaging.v1` | 应用聊天、已读、邮件标记、草稿、发送记录、回复及标签。附件内容在 IndexedDB 的 good.messaging.files 中。 |
| `good.dashboard.*` | 部分专题仪表盘卡片中提交的本地记录。 |

这些数据使用当前浏览器的站点存储。不同协议、域名、端口和浏览器配置可以得到不同记录。账户演示、社交动态和部分向导只改变当前界面。“运行一个能保存库存的 API”给出了跨刷新保留业务记录的实操路径。

## 文件管理和表格导出

### 在浏览器管理文件

进入 Apps → File Manager。点 New Folder，在表格首行输入名称，按 Enter 保存，按 Esc 取消。打开文件夹后点 Upload Files，拖入文件或点 Attach files 选择，每个文件上限 1 MiB；队列出现后可逐个上传、移除，或用 Upload All 一次保存。

文件行末的链接图标打开分享面板，可复制地址。右侧省略号菜单含 Download File、Rename、Move to folder 和 Delete。Rename 在原行编辑名称；Move to folder 选择目标目录并保存；Delete 需要再次确认。打开自己的文件链接时使用保存该文件的浏览器。

上传文件可直接下载，下载文件夹或多个项目时会生成 ZIP。样例目录中的参考文件提供演示下载内容；自己上传的文件保留原始内容。这些文件夹、文件记录和上传的内容保存在当前站点 IndexedDB 的 `good-file-manager-v1` 数据库中，刷新后仍可使用。若需要让其他成员访问上传文件，请接入服务端文件存储和权限校验。

### 从表格导出记录

在带有 Export 弹窗的应用列表打开导出选项。导出的数据文件会包含表头和匹配当前搜索词的记录。不同导出方式适合以下用途。

| 格式 | 获取的结果 |
| --- | --- |
| CSV | 下载含表头的 UTF-8 逗号分隔文件，可用电子表格软件或文本编辑器查看。 |
| ZIP | 下载内含 CSV 文件的压缩包。 |
| Excel | 下载 SpreadsheetML 格式的 .xml 文件，可在 Excel 中打开。 |
| PDF | 打开浏览器打印窗口，选择“另存为 PDF”并确认保存。 |

### 从表格新增客户、用户或权限

分别进入 Customers → Customers Listing 或 User Management 下的 Users List、Permissions。在支持新增的列表打开新增弹窗，填写名称和相关字段后保存。新记录出现在当前列表首部，刷新后继续保留。需要重新开始演示时，可按上一章中的存储键定位本机对应数据。

## 接入数据服务

### 切换电商和通信数据

把根目录的 `.env.example` 复制成 `.env.local`，设置数据服务的**目录**地址。开发时重启 Vite，发布时重新构建。VITE_ 变量会送到浏览器，密钥应保存在服务端。

```dotenv
VITE_API_BASE_URL=https://api.example.com/dashboard/
```

共享 Axios 客户端默认访问站点 base 下的 `data/`，请求头接受 application/json，超时 10 秒。成功响应直接返回 JSON 对象。若后端使用 data 外层或不同资源名，在调用 Store 中调整。跨域部署需使数据服务允许前端站点来源。

| GET 路径，相对于上述目录 | 响应与使用方 |
| --- | --- |
| `metrics.json` | earnings、orders、daily、customers、monthly、discounted，详见“指标接口”。 |
| `commerce.json` | categories、recentItems、orders、deliveries、stock、stockTotal。 |
| `messaging.json` | contacts、messages、mail、thread 四个数组。它们分别提供联系人、初始聊天消息、邮件列表与初始会话。类型与存储在 src/pages/apps/messaging.ts。 |

例如配置后的完整指标地址为 `https://api.example.com/dashboard/metrics.json`。通信服务的最小有效响应是 `{"contacts":[],"messages":[],"mail":[],"thread":[]}`。载入真实通信初始数据后，发送、状态和附件仍按模板的本地存储逻辑处理。后端写入需接到对应操作。

### 视图配置始终跟随站点 base

专题仪表盘按 `data/dashboards/<slug>.json` 读取 layout 和 cards。六种布局共用 index.json。普通应用页从 `data/apps/<菜单余下路径>.json` 加载页面描述。通用页从 `data/sections/<路径用连字符连接>.json` 加载，例如 `data/sections/account-overview.json`。弹窗按需读取 `data/sections/dialogs/`。这些文件随静态站点发布，和共享业务 API 可分开托管。

接入服务时可沿用 Pinia Store 的请求流程，先校验返回结构，再更新本地状态。商品录入、邮件投递等实际写入需定义 POST/PATCH 接口。模板内提供的 JSON 用于读取。

## 指标接口
### metrics.json 的完整响应

以下小样例包含六组必需字段。分类、星期和日期是显示标签的数据来源。金额传数字，百分比变化带符号，图表点按展示顺序排列。

```json
{
  "earnings": {"amount": 72, "change": 2.2, "categories": [
    {"name": "Shoes", "value": 72, "share": 100, "color": "#4fc9da"}
  ]},
  "orders": {"total": 3, "change": -2.2, "remaining": 2, "progress": 60},
  "daily": {"amount": 36, "change": 2.6, "bars": [
    {"day": "Mon", "value": 35}, {"day": "Tue", "value": 37}
  ]},
  "customers": {"total": 18, "heroes": [
    {"name": "Alex Chen", "color": "#4fc9da"}
  ], "additional": ["Jo Lee"]},
  "monthly": {"amount": 72, "remaining": 28,
    "axis": {"min": 0, "max": 100, "intervals": 4},
    "points": [{"date": "2026-04-01", "value": 35},
               {"date": "2026-04-02", "value": 37}]},
  "discounted": {"amount": 15, "change": -4.5,
    "axis": {"min": 0, "max": 20, "intervals": 4},
    "points": [{"date": "2026-04-01", "value": 5},
               {"date": "2026-04-02", "value": 10}]}
}
```

### 数值和图片约定

- 收入分类用 `value` 显示金额，用 `share` 表示圆图分配。完整分配时各项 share 合计为 100。服务端决定收入和各分类的统计口径。
- 订单的 `remaining` 是距目标的订单数，月销售额的同名字段是距目标的金额。`progress` 以 0 至 100 表示订单目标进度。
- 客户头像接受 `avatar`，例如 `media/avatars/300-11.jpg`，也可给出 `color` 以显示姓名首字母。`additional` 是更多客户的姓名数组。
- `axis.min` 和 `axis.max` 给出图表纵轴范围，`intervals` 为正整数。样例日期使用 YYYY-MM-DD。原始数据与坐标范围应采用同一货币单位。

## 交易和库存接口

### commerce.json 的记录类型

顶层返回五个数组和一个总数。`stockTotal` 是全部库存记录的数量，`stock` 是本页列出的明细。每条记录的字段见 `src/types/commerce.ts`。

| 顶层字段 | 单条记录字段 |
| --- | --- |
| `categories` | name、icon。name 对应最近订单标签。icon 给出分类图标路径。 |
| `recentItems` | id、name、category、image、quantity、price、total。记录属于同名分类标签。 |
| `orders` | id、created、customer、total、profit、category、status、items。items 是订单明细数组。 |
| `orders[].items` | sku、name、image、quantity、unitPrice。 |
| `deliveries` | id、name、recipient、image、status。 |
| `stock` | id、name、category、dateAdded、price、quantity、status。 |
| `stockTotal` | 数字。样例 Stock Report 显示 2,356 条库存记录，表中列出部分商品。 |

### 带一件库存商品的最小响应

```json
{
  "categories": [{"name": "Shoes",
    "icon": "svg/products-categories/shoes.svg"}],
  "recentItems": [], "orders": [], "deliveries": [],
  "stock": [{"id": "#SKU-101", "name": "Trail Runner",
    "category": "Shoes", "dateAdded": "02 Apr, 2026",
    "price": 72, "quantity": 8, "status": "Low Stock"}],
  "stockTotal": 1
}
```

交易接口的 `image` 和 `icon` 相对 `public/media/` 保存，例如 `stock/ecommerce/210.png`。`created` 和 `dateAdded` 是界面显示文本。金额传数值，如 72.5。数量传整数。订单总额、利润与最近订单行的 total 由数据源提供，接入业务时应在服务端统一计算。

## 运行一个能保存库存的 API

源码包内的 [示例服务](docs/examples/dev-api.mjs) 使用 Node 内置 HTTP 模块，读取 `public/data/` 的三份样例，监听 127.0.0.1:4174。它会把库存变更写入终端打印的文件路径，退出后再次启动可读取上次记录。

### 启动并切换前端

在项目根目录打开第二个终端，运行 `node docs/examples/dev-api.mjs`。在浏览器打开 [指标接口](http://127.0.0.1:4174/api/metrics.json)，应看到 earnings、orders 等字段。将以下内容放入项目根目录的 `.env.local`，重启 Vite，然后打开电商页。Network 中的 commerce.json 应来自 4174 端口。

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:4174/api/
```

### 用终端发送第一条记录

另开一个终端，运行 `node` 进入交互环境。以下各行可以逐行粘贴。示例服务自动将商品 ID 转成以 # 开头的大写形式。

```js
const url = 'http://127.0.0.1:4174/api/'
const id = 'WK-' + Date.now()
const body = { id, name: 'Trail Runner', category: 'Shoes',
  price: 72.5, quantity: 8 }
const r = await fetch(url + 'stock', { method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body) })
console.log(r.status, await r.json())
```

预期返回 201，单价 72.5，库存状态 Low Stock。刷新电商页，到 Stock Report → View Stock 搜索 Trail Runner，可看到新商品。该示例 API 也接受修改数量的请求。

```js
const target = url + 'stock/' + encodeURIComponent('#' + id)
const changed = await fetch(target, { method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ quantity: 12 }) })
console.log(changed.status, (await changed.json()).status)
```

应得到 `200 In Stock`。示例一次新增只增加一次 stockTotal。修改现有商品保持总数。用 `.exit` 退出 Node。

## 将 Pinia 的保存动作接到服务端

### 修改库存 Store

保持上一章的 API 和 Vite 在运行。打开 `src/stores/commerce.ts`。把现有同步 `addProduct` 替换成下面的异步动作。文件中已有 `api`、`isStockItem`、`StockItem`、`NewProduct` 和 `data`。该动作以服务端返回的 ID、日期和库存状态更新本页。

```ts
async function addProduct(draft: NewProduct): Promise<StockItem> {
  const response = await api.post<unknown>('stock', draft)
  if (!isStockItem(response.data)) {
    throw new Error('Unexpected stock record')
  }
  const item = response.data
  if (data.value) {
    const others = data.value.stock.filter(row => row.id !== item.id)
    const added = others.length === data.value.stock.length
    data.value = { ...data.value, stock: [item, ...others],
      stockTotal: data.value.stockTotal + Number(added) }
  }
  return item
}
```

`stockItems` 改为 `computed(() => data.value?.stock ?? [])`，`stockCount` 改为 `computed(() => data.value?.stockTotal ?? 0)`。移除原来合并本机库存使用的 `storageKey`、`readSavedProducts` 和 `savedProducts`。保留 load 的 GET 和 isCommerceData 校验。下一次刷新会从服务端重新读取库存。

### 在 Vue 表单等待响应

打开 `src/components/CommerceBoard.vue`，增加 `const saving = ref(false)`。将 `saveProduct` 改为 async。函数开头加 `if (saving.value) return` 和 `saving.value = true`。在原有 try 内改用 `const item = await store.addProduct(draft)`，继续用 item 显示成功详情。在已有 catch 后补 `finally { saving.value = false }`，把 Save product 按钮绑定 `:disabled="saving"`。

在 Recent Orders → New product 中新增一件商品，检查 Network 有 POST /api/stock 和 201 响应，刷新后仍能找到。使用同一 ID 再次提交将得到 409。给调用层加入 Axios 错误提示即可显示响应里的 message。真实后端可沿用这样的契约检查和保存时机。

## 页面与交互参考

### 电商仪表盘桌面布局

顶部按顺序显示主要指标，趋势卡与近期订单表分列呈现。窄屏自动重新排列，侧栏可从菜单按钮调出。

![电商仪表盘桌面预览](docs/dashboard-preview.jpg)

### 销售曲线的 4 月 9 日数据点

在 Sales This Months 中移动指针到 Apr 09。样例的值为 $20K。圆点、日期浮层和纵向虚线可用来核对读数。下图并列展示原始参考与本地实现。

![销售曲线悬停读数对照](docs/sales-hover-comparison.png)

## 构建与发布到子目录

### 本地检查与构建

提交改动前，在包含 package.json 的目录执行以下命令。typecheck 会用 vue-tsc 检查 .vue 模板和 TypeScript，build 也会先做类型检查，再生成可发布的静态文件。

```sh
npm run typecheck
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

打开 [构建版首页](http://127.0.0.1:4173/) 和 [构建版电商页](http://127.0.0.1:4173/?page=dashboards/ecommerce)。静态服务器直接提供 `dist/` 的内容。保留 assets、data、media 和 docs 的相对路径。正式使用样例 JSON 时，让构建环境的 VITE_API_BASE_URL 留空。接入业务服务器时在构建之前填好地址。

### 练习部署到 /shop/

停止上面的预览进程，重新指定 base 构建。BASE_URL 会参与脚本、JSON、Logo、首页和手册下载链接的生成。

```sh
npm run build -- --base=/shop/
npm run preview -- --base=/shop/ --host 127.0.0.1 --port 4173
```

1. 打开 [子目录首页](http://127.0.0.1:4173/shop/)，再开 [子目录电商页](http://127.0.0.1:4173/shop/?page=dashboards/ecommerce)。
2. 在 Network 核对：打包脚本使用 /shop/assets/。默认数据位于 /shop/data/。Logo 位于 /shop/media/logos/。如果设置独立 API，metrics、commerce、messaging 使用其目录。
3. 打开 [子目录文档页](http://127.0.0.1:4173/shop/?page=help/documentation)，下载 README、Word 或页面目录。可从 /shop/docs/examples/weekly-sales.json 获取教程看板数据。再刷新一个深层菜单页核对其路由。
4. 例如服务器域名是 example.com，则将 dist 中的文件复制到站点的 shop 目录，使 `https://example.com/shop/index.html` 和 `https://example.com/shop/data/metrics.json` 均可访问。在浏览器访问 `https://example.com/shop/` 完成验收。

## 一次完整的开发检查

| 操作 | 如何判断完成 |
| --- | --- |
| 打开首页再进入后台 | 根地址展示 Landing，点 Try Demo 进入 `?page=index`。点后台 Logo 回到首页。 |
| 替换品牌 | 新开一个标签查看 favicon。从明暗页分别查看完整标识，打开 Landing 底部核对署名。 |
| 验证新看板 | 从菜单和练习页直达链接各进入一次。把 Friday 的 Online 数值改为 235 并刷新，核对标签和曲线点。 |
| 验证写入 | 终端或表单创建 Trail Runner，GET commerce.json 返回新 ID，stockTotal 加一。PATCH 更新后刷新仍显示新的库存状态。 |
| 检查常用路径 | 搜索订单、切换过滤、保存日历、打开文件管理器。按 Tab 进入图表，用方向键、Home / End 和 Esc 操作。 |
| 检查生产文件 | 通过 /shop/ 入口访问静态构建，打开一条嵌套菜单链接、刷新并下载中文手册。 |

### 定位异常

| 看到的现象 | 检查位置与处理 |
| --- | --- |
| 开发服务器端口被占用 | 使用可用端口启动，例如 `npm run dev -- --port 5175`，把文档链接的端口也换成 5175。 |
| 新看板显示 Page not found | 核对 src/menu.json 中 path 的拼写和 URL 的 page 参数。若提示页面数据加载失败，核对 Network 里的 JSON 路径和返回值。 |
| 调整后的金额没有更新 | 打开 Network 查看 metrics.json 的真实地址，确认修改了该地址返回的数据，并刷新页面。 |
| 库存接口提示 409 / 422 | 409 表示相同 ID 已存在，编辑时使用 PATCH。422 表示字段校验失败，检查名称、分类、单价和数量。 |
| 静态发布后资源 404 | 核对构建时 base 与上传目录，查看浏览器拼出的 /shop/assets/、/shop/media/ 和 /shop/data/ 路径。 |
| 切换 API 后仍使用旧地址 | 重启开发服务或重新构建并部署，再在 Network 检查请求。 |

重置本机数据时，按“应用、表单与保存范围”查找对应键。开发者工具的 Application/Storage 面板可按站点查看 Local Storage 与 IndexedDB。示例 API 的库存记录保存在服务终端显示的 STOCK_FILE 路径。

## 项目与素材来源

### 项目中使用的资源

当前品牌使用项目提供的 Agenlas Lab 原始 Logo 和 favicon，品牌文件的位置见“替换品牌与主题”。Landing 页脚署名为 Agenlas&NodeXI。管理界面参照 KeenThemes Good 公开预览完成，保留电商样例、部分 KeenIcons 和参考图像用于视觉对照，省略原站限时推广横幅。[电商参考页](https://preview.keenthemes.com/good/?page=dashboards/ecommerce)

发布自己的站点时，将演示头像、商品图和插画替换为自己的素材，或取得相应授权。地点选择器的本地街区图使用 © OpenStreetMap contributors 的资料，视频链接指向内容提供方。[OpenStreetMap 版权与许可](https://www.openstreetmap.org/copyright)

前端使用 Vue、Vue Router、Pinia、Axios、Lucide、Vite 和本地 Inter 字体。fflate 用于表格 ZIP 导出。锁定版本在 `package-lock.json`，第三方声明在 `public/ThirdPartyNotices.txt`。

### 继续修改时从哪里开始

| 本次练习用到的文件 | 内容 |
| --- | --- |
| `docs/PAGES.md` | 162 个本地页面入口、原菜单名称与层级。 |
| `docs/examples/weekly-sales.json` | 可复制的双系列销售看板，包含卡片配置和示例数值。 |
| `docs/examples/dev-api.mjs` | 可直接执行的 HTTP 服务，支持读取样例、创建库存和按 ID 更新库存。 |
| `public/data/` | 电商和通信原始响应、各模块的页面配置。 |
| `src/brand.ts`、`src/styles.css` | 品牌名称与资源路径、共享颜色及明暗主题。 |
| `src/components/chartMotion.ts` | 共享图表尺寸、曲线、指针、键盘与浮层逻辑。 |
