# 按钮、弹窗与可点击内容对照

## 验证器 · 手机与桌面

在 **User Management → Users → View User → Security** 中展开 **Add Authentication Step**，选择 **Use authenticator app**。客户详情页 **Advanced Settings** 也有同一入口。[直接打开验证器](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/user-management/users/view&modal=kt_modal_add_auth_app)

390 × 844 视口下，原版用 503 × 497 的二维码撑出了横向滚动条，占用 15 px 高度；旧发布版能放下二维码，但弹窗矮了 15.14 px。本版利用正文两侧的可用空间，将完整图像等比显示为 348 × 343.84，同时把切换按钮上下留白纳入可点区域。按钮的外观高度为 38.59，触摸区域高 68.59。桌面保留原图的 503 × 497 尺寸。

| 视口与状态 | Good 原版高度 | Agenlas 本版高度 | 正文横向溢出 |
| --- | ---: | ---: | ---: |
| 390 × 844 · 扫码 | 793.89 | 793.89 | 0 |
| 390 × 844 · 手动输入 | 322.80 | 322.80 | 0 |
| 1868 × 893 · 扫码 | 782.44 | 782.44 | 0 |
| 1868 × 893 · 手动输入 | 354.06 | 354.06 | 0 |

![390 × 844 同比例截图。从左到右为 Good 原版、上一发布版、本版。右侧可看到完整二维码和模式切换按钮。](authenticator-mobile.png)

在 320–1868 px 的 16 种宽度下分别测量了扫码、手动输入和切回扫码。48 组中，外框、标题、说明和可见切换按钮的边界均与参考值一致。另取七种视口的浏览器截图，用 ZXing 解码并与原图的解码结果比对，覆盖 DPR 1、2、3。[验证器逐视口记录](authenticator-fidelity.csv)

点 **Enter code manually** 显示演示码，点 **Scan barcode instead** 回到二维码。右上角 **×** 会先询问是否关闭，**No, return** 回到原模式，**Yes, close it!** 关闭。点遮罩或按 Esc 可直接关闭。同一页重新打开会保留模式，换用户、换页或刷新则从扫码开始。

## 支持工单

从支持中心的 **Create Ticket** 开始，分别打开原版、旧发布版和本版。最明显的差异在正文区域。旧版又包了一层标题，所有字段都挤进一个窄弹窗；本版使用单一标题、两列表单、可选日期和时间的控件以及可添加、移除附件的上传区。[原版支持中心](https://preview.keenthemes.com/good/?page=apps/support-center/overview) · [打开本版工单](https://mrnobody-zst.github.io/AgenlasTheme/?page=apps/support-center/overview&modal=kt_modal_new_ticket)

![从左到右为 Good 原版、旧发布版和本版的 Create Ticket。三栏保持相同缩放，按面板顶边对齐。](create-ticket-comparison.webp)

## 弹窗尺寸

下表单位为 CSS px，采用 Chromium，相同视口宽度、缩放和字体就绪状态。高度取打开动画结束后的面板边界，可滚动弹窗的完整高度可以超过视口。截图使用 1868 × 1040 的视口，让桌面表单的底部按钮也能入镜。

| 入口 | 桌面原版 → 本版（宽 × 高） | 390 px 手机原版 → 本版（宽 × 高） |
| --- | --- | --- |
| Create Ticket | 750 × 942.64 → 750 × 942.67 | 363 × 1099.64 → 363 × 1099.53 |
| Calendar → Add Event | 650 × 778.08 → 650 × 778.16 | 378 × 719.66 → 378 × 719.66 |
| Calendar → All Day Event | 650 × 328.73 → 650 × 328.73 | 378 × 301.13 → 378 × 301.13 |
| File Manager → Upload Files | 650 × 231.31 → 650 × 231.31 | 378 × 213.95 → 378 × 213.95 |
| 文件行操作 → Move to folder | 650 × 794.69 → 650 × 794.28 | 378 × 718.58 → 378 × 718.98 |

Utilities 的 19 种弹窗在 390 和 768 px 宽时，面板宽高全部与参考一致；1868 px 的最大高度差为 0.016 px。320 px 下，18 种弹窗的宽高一致。**Share & Earn** 的三个分享按钮可以在同一屏内完整使用，省去了原版 15 px 的横向滚动条，面板也相应矮 15 px。CSV 中 before 对应本轮调整前的发布版，320 px 是新增视口，因此该列留空。[四种宽度的 76 组测量](modal-fidelity.csv)

**Move to folder** 原先把文件夹列表限制为半个视口高，390 px 手机上比原版矮 116.48 px，桌面矮 155.92 px。本版按十行选择项及分隔线计算列表高度。可滚动选择更多真实目录和自行创建的目录，也可选择根目录。数据保存在本机浏览器。日历事件详情同步了标题、徽章、描述和起止时间的基线，空的描述和地点显示为 `--`。全天事件的结束时间为占用最后一天之后的午夜。

## 从入口复查操作

| 在页面上执行 | 应观察到的响应 |
| --- | --- |
| 支持中心 → Create Ticket | 桌面 Product 与 Assign 同行，手机按顺序堆叠。点 Due Date 选日期和时间。选取附件后可移除。提交或取消会展示相应反馈。 |
| Bidding → Place a Bid / View Item | 分别打开竞价弹窗和 Search Users。可以更改预设金额、切换币种，或在搜索框里试一个无匹配项的名字。 |
| Logistics → Review Fleet | 指针进入或聚焦入口时显示 “Logistics App is coming soon” 提示，页面停在原位置。 |
| 默认仪表盘 → 卡片省略号 | Quick Actions 和 Payments 使用各自的菜单。Payments → Subscription 展开二级菜单，Recurring 可以勾选。手机上点按展开。 |
| 顶栏通知 → Alerts / Updates / Logs | 首次打开默认显示 Updates。Upgrade 打开套餐选择，Alerts 显示 7 行，Logs 显示 12 行。点示例通知后保留当前面板。 |
| 顶栏搜索 → 设置或更多选项 | Search Preferences 的 Cancel 恢复原选项，Save Changes 保留选择。Advanced Search 的 Search 进入横向搜索页。 |
| 侧栏项目加号 → Create Project | 打开分步向导，填写必填项目后可继续或返回。完成后新项目出现在侧栏选择器中。 |
| Account → Settings 和社交设置 → 可折叠标题 | 初次进入时卡片展开，点标题收起对应正文，再点展开。Account → Billing 取消订阅、删除卡或地址会要求确认。在确认框中按浏览器后退，返回的页面恢复滚动。 |
| Landing → 项目图片 | 点击打开灯箱。上一张、下一张和左右方向键在 16 张大图间循环，Esc 关闭。 |
| Inbox → 邮件行 → 单封邮件 | 点整行进入会话，展开信头可查看具体发件人。回复出现在该会话，转发生成独立草稿并带引文。 |
| Chat → 选联系人并发送 | 约两秒后收到演示回复。中途切换联系人，再回到原会话查看回复。群聊头像末尾的 +42 打开用户列表。 |
| Calendar → Add Event → All Day | 勾选后隐藏开始与结束时间。提交空表单显示校验提示；成功提交并确认后，可从 List 打开事件继续编辑。选择删除后点 No, return 会保留事件，再次确认删除才更新列表。 |
| File Manager → New Folder / Upload Files | 新文件夹在表格首行编辑。上传队列先显示 Attach files，选择文件后出现逐个及批量操作。 |
| 文件行末的链接和省略号 | 链接图标生成可复制的地址。省略号展开下载、原行重命名、移动、删除。上传文件经重命名和移动后，下载应仍得到原字节。 |
| 右侧 Help → Layout Builder | 桌面打开 525 px 宽的抽屉，手机为 350 px。点 Layout Builder 进入布局构建页。Documentation、Plugins & Components 和 What's New 分别进入本模板的对应资料页。 |

## 检查覆盖范围

- 162 个注册页面在手机和桌面共检查 324 次。逐页检查首屏挂载、正文宽度、运行时异常、图片加载和站内链接。10,370 个站内链接均指向已注册页，检查到的图片引用均成功加载，整页横向溢出和运行时异常为零。链接和图片按出现次数计，JSON 内的未展开链接另行核对。
- 在 79 个账户、页面及工具路由中，从页面按钮打开了 64 个弹窗入口，各在手机和桌面核对一次目标与 Esc 关闭。另对可判定前后状态的标题、页签、菜单、关注、图片及抽屉等实点 354 个实例。两个视口可见的控件数量随响应式布局变化。
- 通用 Apps 的 54 页中，有 28 页提供可见弹窗入口。从对应页签、菜单或表格行实际点击 90 个控件，两端合计 180/180 次打开了预期弹窗。[逐次点击记录 CSV](apps-modal-triggers.csv)
- 通用 Apps 的 29 种弹窗按手机端原有高度差排序校准。客户与订阅导出原先各高出 5.94 px，添加角色高出 5.16 px，余额调整高出 4.67 px，添加权限高出 4.08 px。修正复选框尺寸、权限行间距和文字行高后，这五项高度差均为零。58 组外框宽度与参考一致，面板横向溢出均为零。剩余最大高度差出现在 Search Users，手机 0.234 px、桌面 0.250 px。另测了同一弹窗标识下的两种角色编辑界面：用户详情显示角色选择，角色管理显示权限表。CSV 按每个视口的旧高度误差绝对值降序排列，差值为本地减参考。[应用弹窗逐项宽高](apps-modal-fidelity.csv)
- 按右上角关闭时，29 个代表弹窗有三种响应：16 个表单询问是否取消，选择返回后还有一条反馈；6 个询问是否关闭，选择返回即恢复内容；7 个直接关闭。手机和桌面都核对了这三种流程。导出日期范围、密码显隐与强度、余额预览也分别从实际入口复测。
- 工单详情、客户地址和报表 CSV 等单独验证了操作结果。Utilities 的六套向导合计 30 个步骤，另测回退、校验和提交。七个专题仪表盘每种视口实点 20 个弹窗入口，并核对 10 个页面跳转目标。
- 行为对照的依据是原版公开预览的可见结果。第三方登录、发信、支付与远端账户写入属于后端集成。模板中的邮件、聊天、订阅、上传和工单使用演示数据。示例 View、PDF 或订单号中，部分原始链接只有 `#`，本版提供本地详情。顶栏聊天和部分 Payments 链接也保留了可用的本地入口。这些入口的业务结果与原版演示有区别。

## 自己运行点击回归

先在项目根目录运行 `npm ci` 和 `npm run dev`。另开终端安装 Python 的 Playwright 包和 Chromium，再执行下列命令。脚本为两个视口分别创建独立浏览器上下文，结束时自动关闭。可在开发、预览构建或已发布的模板上运行。[测试脚本](examples/check-interactions.py)

```sh
python -m pip install playwright
python -m playwright install chromium
python docs/examples/check-interactions.py http://127.0.0.1:5173/
```

若使用本机 Edge，在 PowerShell 指定浏览器路径后再运行脚本。

```powershell
$env:BROWSER_BIN = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
python docs/examples/check-interactions.py http://127.0.0.1:5173/
```

每种尺寸依次输出 `authenticator`、`ticket`、`header`、`navigation`、`billing_history`、`calendar` 和 `files`。验证器从两个入口打开，检查图片比例、边界、键盘切换、关闭确认和同页重开。其他流程会选择工单成员、添加和移除附件、检查表单反馈、编辑日历事件，以及移动文件、下载并比对字节。写入的数据只存在于该次运行的独立浏览器上下文。要复测生产构建，运行 `npm run build` 和 `npm run preview`，再把测试地址替换为预览服务输出的 URL。
