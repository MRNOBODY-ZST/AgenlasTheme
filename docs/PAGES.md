# Agenlas Lab 模板页面目录

共 162 个本地页面。[站点首页](http://127.0.0.1:5173/) 和 [Landing 别名](http://127.0.0.1:5173/?page=landing) 打开相同的首页；[默认后台](http://127.0.0.1:5173/?page=index) 和 [电商页](http://127.0.0.1:5173/?page=dashboards/ecommerce) 可直接进入仪表盘。链接使用开发服务器的默认端口。先在项目目录执行 `npm ci` 和 `npm run dev`。若端口或部署子目录不同，把链接中问号之前的地址换成实际站点地址。原始程序化菜单在 [src/menu.json](../src/menu.json)，操作与部署说明见 [项目手册](../README.md)。

同一个页面可以出现在多个菜单位置。Top Up Wallet 有两条菜单路径，目录在同一行列出。

| 页面组 | 入口数 | 页面组 | 入口数 |
| --- | ---: | --- | ---: |
| [Dashboards](#group-01) | 9 | [Layout Options](#group-02) | 6 |
| [Corporate](#group-03) | 7 | [User Profile](#group-04) | 6 |
| [Social](#group-05) | 4 | [Blog](#group-06) | 2 |
| [Careers](#group-07) | 2 | [Account](#group-08) | 9 |
| [Authentication](#group-09) | 17 | [Utilities](#group-10) | 31 |
| [Projects](#group-11) | 8 | [eCommerce](#group-12) | 18 |
| [Contacts](#group-13) | 4 | [Support Center](#group-14) | 8 |
| [User Management](#group-15) | 5 | [Customers](#group-16) | 3 |
| [Subscription](#group-17) | 4 | [Invoice Manager](#group-18) | 4 |
| [File Manager](#group-19) | 4 | [Inbox](#group-20) | 3 |
| [Chat](#group-21) | 3 | [Calendar](#group-22) | 1 |
| [Layout Builder](#group-23) | 1 | [Components](#group-24) | 1 |
| [Documentation](#group-25) | 1 | [Changelog v1.1.4](#group-26) | 1 |

<a id="group-01"></a>

## Dashboards

| 菜单位置 | 本地页面 |
| --- | --- |
| Default | [`index`](http://127.0.0.1:5173/?page=index) |
| Projects | [`dashboards/projects`](http://127.0.0.1:5173/?page=dashboards/projects) |
| eCommerce | [`dashboards/ecommerce`](http://127.0.0.1:5173/?page=dashboards/ecommerce) |
| Marketing | [`dashboards/marketing`](http://127.0.0.1:5173/?page=dashboards/marketing) |
| Social | [`dashboards/social`](http://127.0.0.1:5173/?page=dashboards/social) |
| Bidding | [`dashboards/bidding`](http://127.0.0.1:5173/?page=dashboards/bidding) |
| Online Courses | [`dashboards/online-courses`](http://127.0.0.1:5173/?page=dashboards/online-courses) |
| Logistics | [`dashboards/logistics`](http://127.0.0.1:5173/?page=dashboards/logistics) |
| Landing | [`landing`](http://127.0.0.1:5173/?page=landing) |

<a id="group-02"></a>

## Layout Options

| 菜单位置 | 本地页面 |
| --- | --- |
| Sidebar - Light | [`layouts/light-sidebar`](http://127.0.0.1:5173/?page=layouts/light-sidebar) |
| Sidebar - Dark | [`layouts/dark-sidebar`](http://127.0.0.1:5173/?page=layouts/dark-sidebar) |
| Sidebar - Minimized | [`layouts/mini-sidebar`](http://127.0.0.1:5173/?page=layouts/mini-sidebar) |
| Header - Light | [`layouts/light-header`](http://127.0.0.1:5173/?page=layouts/light-header) |
| Header - Dark | [`layouts/dark-header`](http://127.0.0.1:5173/?page=layouts/dark-header) |
| Header - Overlay | [`layouts/overlay`](http://127.0.0.1:5173/?page=layouts/overlay) |

<a id="group-03"></a>

## Corporate

| 菜单位置 | 本地页面 |
| --- | --- |
| About | [`pages/about`](http://127.0.0.1:5173/?page=pages/about) |
| Our Team | [`pages/team`](http://127.0.0.1:5173/?page=pages/team) |
| FAQ | [`pages/faq`](http://127.0.0.1:5173/?page=pages/faq) |
| Contact Us | [`pages/contact`](http://127.0.0.1:5173/?page=pages/contact) |
| Pricing | [`pages/pricing`](http://127.0.0.1:5173/?page=pages/pricing) |
| Licenses | [`pages/licenses`](http://127.0.0.1:5173/?page=pages/licenses) |
| Sitemap | [`pages/sitemap`](http://127.0.0.1:5173/?page=pages/sitemap) |

<a id="group-04"></a>

## User Profile

| 菜单位置 | 本地页面 |
| --- | --- |
| Overview | [`pages/user-profile/overview`](http://127.0.0.1:5173/?page=pages/user-profile/overview) |
| Projects | [`pages/user-profile/projects`](http://127.0.0.1:5173/?page=pages/user-profile/projects) |
| Campaigns | [`pages/user-profile/campaigns`](http://127.0.0.1:5173/?page=pages/user-profile/campaigns) |
| Documents | [`pages/user-profile/documents`](http://127.0.0.1:5173/?page=pages/user-profile/documents) |
| Followers | [`pages/user-profile/followers`](http://127.0.0.1:5173/?page=pages/user-profile/followers) |
| Activity | [`pages/user-profile/activity`](http://127.0.0.1:5173/?page=pages/user-profile/activity) |

<a id="group-05"></a>

## Social

| 菜单位置 | 本地页面 |
| --- | --- |
| Feeds | [`pages/social/feeds`](http://127.0.0.1:5173/?page=pages/social/feeds) |
| Activty | [`pages/social/activity`](http://127.0.0.1:5173/?page=pages/social/activity) |
| Followers | [`pages/social/followers`](http://127.0.0.1:5173/?page=pages/social/followers) |
| Settings | [`pages/social/settings`](http://127.0.0.1:5173/?page=pages/social/settings) |

<a id="group-06"></a>

## Blog

| 菜单位置 | 本地页面 |
| --- | --- |
| Blog Home | [`pages/blog/home`](http://127.0.0.1:5173/?page=pages/blog/home) |
| Blog Post | [`pages/blog/post`](http://127.0.0.1:5173/?page=pages/blog/post) |

<a id="group-07"></a>

## Careers

| 菜单位置 | 本地页面 |
| --- | --- |
| Careers List | [`pages/careers/list`](http://127.0.0.1:5173/?page=pages/careers/list) |
| Careers Apply | [`pages/careers/apply`](http://127.0.0.1:5173/?page=pages/careers/apply) |

<a id="group-08"></a>

## Account

| 菜单位置 | 本地页面 |
| --- | --- |
| Overview | [`account/overview`](http://127.0.0.1:5173/?page=account/overview) |
| Settings | [`account/settings`](http://127.0.0.1:5173/?page=account/settings) |
| Security | [`account/security`](http://127.0.0.1:5173/?page=account/security) |
| Activity | [`account/activity`](http://127.0.0.1:5173/?page=account/activity) |
| Billing | [`account/billing`](http://127.0.0.1:5173/?page=account/billing) |
| Statements | [`account/statements`](http://127.0.0.1:5173/?page=account/statements) |
| Referrals | [`account/referrals`](http://127.0.0.1:5173/?page=account/referrals) |
| API Keys | [`account/api-keys`](http://127.0.0.1:5173/?page=account/api-keys) |
| Logs | [`account/logs`](http://127.0.0.1:5173/?page=account/logs) |

<a id="group-09"></a>

## Authentication

| 菜单位置 | 本地页面 |
| --- | --- |
| Sign In → Basic | [`authentication/sign-in/basic`](http://127.0.0.1:5173/?page=authentication/sign-in/basic) |
| Sign In → Password Reset | [`authentication/sign-in/password-reset`](http://127.0.0.1:5173/?page=authentication/sign-in/password-reset) |
| Sign In → New Password | [`authentication/sign-in/new-password`](http://127.0.0.1:5173/?page=authentication/sign-in/new-password) |
| Sign Up → Basic | [`authentication/sign-up/basic`](http://127.0.0.1:5173/?page=authentication/sign-up/basic) |
| Sign Up → Multi-steps | [`authentication/sign-up/multi-steps`](http://127.0.0.1:5173/?page=authentication/sign-up/multi-steps) |
| Sign Up → Free Trial | [`authentication/sign-up/free-trial`](http://127.0.0.1:5173/?page=authentication/sign-up/free-trial) |
| Sign Up → Coming Soon | [`authentication/sign-up/coming-soon`](http://127.0.0.1:5173/?page=authentication/sign-up/coming-soon) |
| Welcome Message | [`authentication/general/welcome`](http://127.0.0.1:5173/?page=authentication/general/welcome) |
| Verify Email | [`authentication/general/verify-email`](http://127.0.0.1:5173/?page=authentication/general/verify-email) |
| Password Confirmation | [`authentication/general/password-confirmation`](http://127.0.0.1:5173/?page=authentication/general/password-confirmation) |
| Account Deactivation | [`authentication/general/deactivation`](http://127.0.0.1:5173/?page=authentication/general/deactivation) |
| Error 404 | [`authentication/general/error-404`](http://127.0.0.1:5173/?page=authentication/general/error-404) |
| Error 500 | [`authentication/general/error-500`](http://127.0.0.1:5173/?page=authentication/general/error-500) |
| Email Templates → Verify Email | [`authentication/email/verify-email`](http://127.0.0.1:5173/?page=authentication/email/verify-email) |
| Email Templates → Account Invitation | [`authentication/email/invitation`](http://127.0.0.1:5173/?page=authentication/email/invitation) |
| Email Templates → Password Reset | [`authentication/email/password-reset`](http://127.0.0.1:5173/?page=authentication/email/password-reset) |
| Email Templates → Password Changed | [`authentication/email/password-change`](http://127.0.0.1:5173/?page=authentication/email/password-change) |

<a id="group-10"></a>

## Utilities

| 菜单位置 | 本地页面 |
| --- | --- |
| Modals → General → Invite Friends | [`utilities/modals/general/invite-friends`](http://127.0.0.1:5173/?page=utilities/modals/general/invite-friends) |
| Modals → General → View Users | [`utilities/modals/general/view-users`](http://127.0.0.1:5173/?page=utilities/modals/general/view-users) |
| Modals → General → Select Users | [`utilities/modals/general/select-users`](http://127.0.0.1:5173/?page=utilities/modals/general/select-users) |
| Modals → General → Upgrade Plan | [`utilities/modals/general/upgrade-plan`](http://127.0.0.1:5173/?page=utilities/modals/general/upgrade-plan) |
| Modals → General → Share & Earn | [`utilities/modals/general/share-earn`](http://127.0.0.1:5173/?page=utilities/modals/general/share-earn) |
| Modals → Forms → New Target | [`utilities/modals/forms/new-target`](http://127.0.0.1:5173/?page=utilities/modals/forms/new-target) |
| Modals → Forms → New Card | [`utilities/modals/forms/new-card`](http://127.0.0.1:5173/?page=utilities/modals/forms/new-card) |
| Modals → Forms → New Address | [`utilities/modals/forms/new-address`](http://127.0.0.1:5173/?page=utilities/modals/forms/new-address) |
| Modals → Forms → Create API Key | [`utilities/modals/forms/create-api-key`](http://127.0.0.1:5173/?page=utilities/modals/forms/create-api-key) |
| Modals → Forms → Bidding | [`utilities/modals/forms/bidding`](http://127.0.0.1:5173/?page=utilities/modals/forms/bidding) |
| Modals → Wizards → Create App | [`utilities/modals/wizards/create-app`](http://127.0.0.1:5173/?page=utilities/modals/wizards/create-app) |
| Modals → Wizards → Create Campaign | [`utilities/modals/wizards/create-campaign`](http://127.0.0.1:5173/?page=utilities/modals/wizards/create-campaign) |
| Modals → Wizards → Create Business Acc | [`utilities/modals/wizards/create-account`](http://127.0.0.1:5173/?page=utilities/modals/wizards/create-account) |
| Modals → Wizards → Create Project | [`utilities/modals/wizards/create-project`](http://127.0.0.1:5173/?page=utilities/modals/wizards/create-project) |
| Modals → Wizards → Top Up Wallet<br>Wizards → Top Up Wallet | [`utilities/modals/wizards/top-up-wallet`](http://127.0.0.1:5173/?page=utilities/modals/wizards/top-up-wallet) |
| Modals → Wizards → Offer a Deal | [`utilities/modals/wizards/offer-a-deal`](http://127.0.0.1:5173/?page=utilities/modals/wizards/offer-a-deal) |
| Modals → Wizards → Two Factor Auth | [`utilities/modals/wizards/two-factor-authentication`](http://127.0.0.1:5173/?page=utilities/modals/wizards/two-factor-authentication) |
| Modals → Search → Users | [`utilities/modals/search/users`](http://127.0.0.1:5173/?page=utilities/modals/search/users) |
| Modals → Search → Select Location | [`utilities/modals/search/select-location`](http://127.0.0.1:5173/?page=utilities/modals/search/select-location) |
| Search → Horizontal | [`utilities/search/horizontal`](http://127.0.0.1:5173/?page=utilities/search/horizontal) |
| Search → Vertical | [`utilities/search/vertical`](http://127.0.0.1:5173/?page=utilities/search/vertical) |
| Search → Users | [`utilities/search/users`](http://127.0.0.1:5173/?page=utilities/search/users) |
| Search → Location | [`utilities/search/select-location`](http://127.0.0.1:5173/?page=utilities/search/select-location) |
| Wizards → Horizontal | [`utilities/wizards/horizontal`](http://127.0.0.1:5173/?page=utilities/wizards/horizontal) |
| Wizards → Vertical | [`utilities/wizards/vertical`](http://127.0.0.1:5173/?page=utilities/wizards/vertical) |
| Wizards → Two Factor Auth | [`utilities/wizards/two-factor-authentication`](http://127.0.0.1:5173/?page=utilities/wizards/two-factor-authentication) |
| Wizards → Create App | [`utilities/wizards/create-app`](http://127.0.0.1:5173/?page=utilities/wizards/create-app) |
| Wizards → Create Campaign | [`utilities/wizards/create-campaign`](http://127.0.0.1:5173/?page=utilities/wizards/create-campaign) |
| Wizards → Create Account | [`utilities/wizards/create-account`](http://127.0.0.1:5173/?page=utilities/wizards/create-account) |
| Wizards → Create Project | [`utilities/wizards/create-project`](http://127.0.0.1:5173/?page=utilities/wizards/create-project) |
| Wizards → Offer a Deal | [`utilities/wizards/offer-a-deal`](http://127.0.0.1:5173/?page=utilities/wizards/offer-a-deal) |

<a id="group-11"></a>

## Projects

| 菜单位置 | 本地页面 |
| --- | --- |
| My Projects | [`apps/projects/list`](http://127.0.0.1:5173/?page=apps/projects/list) |
| View Project | [`apps/projects/project`](http://127.0.0.1:5173/?page=apps/projects/project) |
| Targets | [`apps/projects/targets`](http://127.0.0.1:5173/?page=apps/projects/targets) |
| Budget | [`apps/projects/budget`](http://127.0.0.1:5173/?page=apps/projects/budget) |
| Users | [`apps/projects/users`](http://127.0.0.1:5173/?page=apps/projects/users) |
| Files | [`apps/projects/files`](http://127.0.0.1:5173/?page=apps/projects/files) |
| Activity | [`apps/projects/activity`](http://127.0.0.1:5173/?page=apps/projects/activity) |
| Settings | [`apps/projects/settings`](http://127.0.0.1:5173/?page=apps/projects/settings) |

<a id="group-12"></a>

## eCommerce

| 菜单位置 | 本地页面 |
| --- | --- |
| Catalog → Products | [`apps/ecommerce/catalog/products`](http://127.0.0.1:5173/?page=apps/ecommerce/catalog/products) |
| Catalog → Categories | [`apps/ecommerce/catalog/categories`](http://127.0.0.1:5173/?page=apps/ecommerce/catalog/categories) |
| Catalog → Add Product | [`apps/ecommerce/catalog/add-product`](http://127.0.0.1:5173/?page=apps/ecommerce/catalog/add-product) |
| Catalog → Edit Product | [`apps/ecommerce/catalog/edit-product`](http://127.0.0.1:5173/?page=apps/ecommerce/catalog/edit-product) |
| Catalog → Add Category | [`apps/ecommerce/catalog/add-category`](http://127.0.0.1:5173/?page=apps/ecommerce/catalog/add-category) |
| Catalog → Edit Category | [`apps/ecommerce/catalog/edit-category`](http://127.0.0.1:5173/?page=apps/ecommerce/catalog/edit-category) |
| Sales → Orders Listing | [`apps/ecommerce/sales/listing`](http://127.0.0.1:5173/?page=apps/ecommerce/sales/listing) |
| Sales → Order Details | [`apps/ecommerce/sales/details`](http://127.0.0.1:5173/?page=apps/ecommerce/sales/details) |
| Sales → Add Order | [`apps/ecommerce/sales/add-order`](http://127.0.0.1:5173/?page=apps/ecommerce/sales/add-order) |
| Sales → Edit Order | [`apps/ecommerce/sales/edit-order`](http://127.0.0.1:5173/?page=apps/ecommerce/sales/edit-order) |
| Customers → Customer Listing | [`apps/ecommerce/customers/listing`](http://127.0.0.1:5173/?page=apps/ecommerce/customers/listing) |
| Customers → Customer Details | [`apps/ecommerce/customers/details`](http://127.0.0.1:5173/?page=apps/ecommerce/customers/details) |
| Reports → Products Viewed | [`apps/ecommerce/reports/view`](http://127.0.0.1:5173/?page=apps/ecommerce/reports/view) |
| Reports → Sales | [`apps/ecommerce/reports/sales`](http://127.0.0.1:5173/?page=apps/ecommerce/reports/sales) |
| Reports → Returns | [`apps/ecommerce/reports/returns`](http://127.0.0.1:5173/?page=apps/ecommerce/reports/returns) |
| Reports → Customer Orders | [`apps/ecommerce/reports/customer-orders`](http://127.0.0.1:5173/?page=apps/ecommerce/reports/customer-orders) |
| Reports → Shipping | [`apps/ecommerce/reports/shipping`](http://127.0.0.1:5173/?page=apps/ecommerce/reports/shipping) |
| Settings | [`apps/ecommerce/settings`](http://127.0.0.1:5173/?page=apps/ecommerce/settings) |

<a id="group-13"></a>

## Contacts

| 菜单位置 | 本地页面 |
| --- | --- |
| Getting Started | [`apps/contacts/getting-started`](http://127.0.0.1:5173/?page=apps/contacts/getting-started) |
| Add Contact | [`apps/contacts/add-contact`](http://127.0.0.1:5173/?page=apps/contacts/add-contact) |
| Edit Contact | [`apps/contacts/edit-contact`](http://127.0.0.1:5173/?page=apps/contacts/edit-contact) |
| View Contact | [`apps/contacts/view-contact`](http://127.0.0.1:5173/?page=apps/contacts/view-contact) |

<a id="group-14"></a>

## Support Center

| 菜单位置 | 本地页面 |
| --- | --- |
| Overview | [`apps/support-center/overview`](http://127.0.0.1:5173/?page=apps/support-center/overview) |
| Tickets → Tickets List | [`apps/support-center/tickets/list`](http://127.0.0.1:5173/?page=apps/support-center/tickets/list) |
| Tickets → View Ticket | [`apps/support-center/tickets/view`](http://127.0.0.1:5173/?page=apps/support-center/tickets/view) |
| Tutorials → Tutorials List | [`apps/support-center/tutorials/list`](http://127.0.0.1:5173/?page=apps/support-center/tutorials/list) |
| Tutorials → Tutorial Post | [`apps/support-center/tutorials/post`](http://127.0.0.1:5173/?page=apps/support-center/tutorials/post) |
| FAQ | [`apps/support-center/faq`](http://127.0.0.1:5173/?page=apps/support-center/faq) |
| Licenses | [`apps/support-center/licenses`](http://127.0.0.1:5173/?page=apps/support-center/licenses) |
| Contact Us | [`apps/support-center/contact`](http://127.0.0.1:5173/?page=apps/support-center/contact) |

<a id="group-15"></a>

## User Management

| 菜单位置 | 本地页面 |
| --- | --- |
| Users → Users List | [`apps/user-management/users/list`](http://127.0.0.1:5173/?page=apps/user-management/users/list) |
| Users → View User | [`apps/user-management/users/view`](http://127.0.0.1:5173/?page=apps/user-management/users/view) |
| Roles → Roles List | [`apps/user-management/roles/list`](http://127.0.0.1:5173/?page=apps/user-management/roles/list) |
| Roles → View Role | [`apps/user-management/roles/view`](http://127.0.0.1:5173/?page=apps/user-management/roles/view) |
| Permissions | [`apps/user-management/permissions`](http://127.0.0.1:5173/?page=apps/user-management/permissions) |

<a id="group-16"></a>

## Customers

| 菜单位置 | 本地页面 |
| --- | --- |
| Getting Started | [`apps/customers/getting-started`](http://127.0.0.1:5173/?page=apps/customers/getting-started) |
| Customer Listing | [`apps/customers/list`](http://127.0.0.1:5173/?page=apps/customers/list) |
| Customer Details | [`apps/customers/view`](http://127.0.0.1:5173/?page=apps/customers/view) |

<a id="group-17"></a>

## Subscription

| 菜单位置 | 本地页面 |
| --- | --- |
| Getting Started | [`apps/subscriptions/getting-started`](http://127.0.0.1:5173/?page=apps/subscriptions/getting-started) |
| Subscription List | [`apps/subscriptions/list`](http://127.0.0.1:5173/?page=apps/subscriptions/list) |
| Add Subscription | [`apps/subscriptions/add`](http://127.0.0.1:5173/?page=apps/subscriptions/add) |
| View Subscription | [`apps/subscriptions/view`](http://127.0.0.1:5173/?page=apps/subscriptions/view) |

<a id="group-18"></a>

## Invoice Manager

| 菜单位置 | 本地页面 |
| --- | --- |
| View Invoices → Invoice 1 | [`apps/invoices/view/invoice-1`](http://127.0.0.1:5173/?page=apps/invoices/view/invoice-1) |
| View Invoices → Invoice 2 | [`apps/invoices/view/invoice-2`](http://127.0.0.1:5173/?page=apps/invoices/view/invoice-2) |
| View Invoices → Invoice 3 | [`apps/invoices/view/invoice-3`](http://127.0.0.1:5173/?page=apps/invoices/view/invoice-3) |
| Create Invoice | [`apps/invoices/create`](http://127.0.0.1:5173/?page=apps/invoices/create) |

<a id="group-19"></a>

## File Manager

| 菜单位置 | 本地页面 |
| --- | --- |
| Folders | [`apps/file-manager/folders`](http://127.0.0.1:5173/?page=apps/file-manager/folders) |
| Files | [`apps/file-manager/files`](http://127.0.0.1:5173/?page=apps/file-manager/files) |
| Blank Directory | [`apps/file-manager/blank`](http://127.0.0.1:5173/?page=apps/file-manager/blank) |
| Settings | [`apps/file-manager/settings`](http://127.0.0.1:5173/?page=apps/file-manager/settings) |

<a id="group-20"></a>

## Inbox

| 菜单位置 | 本地页面 |
| --- | --- |
| Messages | [`apps/inbox/listing`](http://127.0.0.1:5173/?page=apps/inbox/listing) |
| Compose | [`apps/inbox/compose`](http://127.0.0.1:5173/?page=apps/inbox/compose) |
| View & Reply | [`apps/inbox/reply`](http://127.0.0.1:5173/?page=apps/inbox/reply) |

<a id="group-21"></a>

## Chat

| 菜单位置 | 本地页面 |
| --- | --- |
| Private Chat | [`apps/chat/private`](http://127.0.0.1:5173/?page=apps/chat/private) |
| Group Chat | [`apps/chat/group`](http://127.0.0.1:5173/?page=apps/chat/group) |
| Drawer Chat | [`apps/chat/drawer`](http://127.0.0.1:5173/?page=apps/chat/drawer) |

<a id="group-22"></a>

## Calendar

| 菜单位置 | 本地页面 |
| --- | --- |
| Calendar | [`apps/calendar`](http://127.0.0.1:5173/?page=apps/calendar) |

<a id="group-23"></a>

## Layout Builder

| 菜单位置 | 本地页面 |
| --- | --- |
| Layout Builder | [`layout-builder`](http://127.0.0.1:5173/?page=layout-builder) |

<a id="group-24"></a>

## Components

| 菜单位置 | 本地页面 |
| --- | --- |
| Components | [`help/components`](http://127.0.0.1:5173/?page=help/components) |

<a id="group-25"></a>

## Documentation

| 菜单位置 | 本地页面 |
| --- | --- |
| Documentation | [`help/documentation`](http://127.0.0.1:5173/?page=help/documentation) |

<a id="group-26"></a>

## Changelog v1.1.4

| 菜单位置 | 本地页面 |
| --- | --- |
| Changelog v1.1.4 | [`help/changelog`](http://127.0.0.1:5173/?page=help/changelog) |
