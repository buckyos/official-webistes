# buckyos.ai 提交接口

官网上所有「发给团队」的表单共用一个接口：支持留言、卸载反馈、企业咨询、邀请码申请、作品投稿。每条成功提交的内容都是一条**记录**，有自己的页面 `/support/record/?id=…&key=…`，用户在那里看到原文和团队的回复。

本文写给维护这个接口的后端开发者，以及对接卸载反馈的安装器开发者。接口由 `script-host/`（BuckyOS script host 应用，Deno + SQLite）实现；开发服务器会把它以开发模式拉起来，见文末「开发模式」。后台页面 `/admin/` 用的管理接口也在文末。

## 地址

接口前缀默认与网站同源：`https://buckyos.ai/api`。构建时设置 `PUBLIC_API_BASE` 可以指向别处（例如 `https://api.buckyos.ai`），此时接口需要允许来自 `https://buckyos.ai` 的跨域请求（`POST`、`GET`，请求头 `content-type`）。

## 提交：`POST /v1/requests`

请求体（JSON）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `type` | string | `support`、`uninstall`、`enterprise`、`waitlist`、`work` 之一 |
| `client_request_id` | string | 客户端生成，8–64 位 `[A-Za-z0-9_-]`。同一个值只产生一条记录，见下文「幂等」 |
| `message` | string | 用户写的正文。除 `uninstall` 外必填 |
| `email` | string | 回复地址。`enterprise`、`waitlist`、`work` 必填，其余选填 |
| `fields` | object | 表单里的其他字段，键和值都是字符串，见下表 |
| `locale` | string | `en` 或 `zh`，回复邮件用这个语言 |
| `page` | string | 提交时所在页面的路径，例如 `/zh/support/` |

各表单放进 `fields` 的字段：

| type | fields |
| --- | --- |
| `support` | `topic`（install / files / remote / agent / account / other），`os`（windows / mac / other） |
| `uninstall` | 由卸载程序决定，建议 `os`、`version`，以及能说明卡在哪一步的状态 |
| `enterprise` | `name`、`company`、`about`（large-deployment / industry-app / ai-native-apps / hardware / other）、`size`、`region`（us / ca / mx / other） |
| `waitlist` | `computer`（windows / mac / none） |
| `work` | `work_name`、`kind`（template / extension / other）、`link`、`credit`（署名）、`consent`（`yes`） |

成功：`201`，同一个 `client_request_id` 再次提交时返回 `200` 和**同一条**记录。

```json
{ "id": "R-MXDN9CZ7", "key": "9YED_Knv9bcddxtK", "status": "received" }
```

失败：

| 状态码 | 含义 | 网站的提示 |
| --- | --- | --- |
| `400` 等 4xx | 拒收，**什么也没有保存**。返回 `{ "error": "<code>" }`，例如 `bad_type`、`empty_message`、`bad_email`、`missing_client_request_id` | 「没有发送成功：表单未被接受，也没有保存任何内容」 |
| 5xx、超时（15 秒）、断网 | 不确定是否送达 | 「无法确认是否已送达，再发一次不会产生重复记录」 |

所以 **4xx 只能用在确实没有保存的情况**；保存之后出的任何错误都要按成功返回，或者返回 5xx 让客户端重试。

### 幂等

PRD 要求「重复点击或重试一次提交，只产生一条反馈」。客户端为每次填写生成一个 `client_request_id`，在成功之前的所有重试都用它；服务端以它为唯一键：

- 第一次见到：创建记录，保存 `client_request_id → id` 的对应关系，返回 `201`。
- 再次见到：不再创建，返回 `200` 和已有记录的 `id`、`key`。
- 两个请求同时到达时也只能创建一条（唯一索引或事务）。

对应关系至少保留 30 天。

## 查看：`GET /v1/requests/{id}?key={key}`

```json
{
  "id": "R-MXDN9CZ7",
  "type": "support",
  "created_at": "2026-12-07T19:10:00Z",
  "status": "answered",
  "message": "安装程序结束后，设置页面没有打开。",
  "replies": [
    { "author": "BuckyOS 支持", "created_at": "2026-12-08T02:31:00Z", "body": "……" }
  ]
}
```

- `status`：`received`（已收到，等待回复）、`answered`（已回复）、`closed`（已关闭）。
- 返回内容**不含**邮箱和 `fields`。
- `id` 不存在或 `key` 不对，一律 `404`，不区分两种情况。
- 响应加 `cache-control: no-store`。

## 链接就是凭据

记录页的链接里带着 `key`，拿到链接的人就能看到这条记录，所以：

- `key` 用安全随机数生成，至少 96 位（base64url 16 个字符），比较时用常量时间比较。
- 团队回复时，如果记录有邮箱，按 `locale` 发一封邮件，正文里放记录页链接 `https://buckyos.ai[/zh]/support/record/?id=…&key=…`。为此服务端需要保存 `key` 本身，而不只是哈希。
- 记录页带 `noindex`；网站使用浏览器默认的 Referrer 策略，跨站时不会带出查询参数。

浏览器会把这台设备上提交过的记录（`id`、`key`、类型、时间）保存在 `localStorage` 的 `buckyos.requests` 里，支持页据此列出「这个浏览器发出的留言」。换设备时靠邮件或用户自己保存的链接回访。和 SN 账号的关联方式按 PRD 在对接时确定，届时可以在提交时附带已登录的账号。

## 卸载反馈：卸载程序怎样对接

PRD：卸载页给一个可选的留言框；填写后点卸载，自动创建反馈并打开对应记录；提交失败时清楚提示是否送达；卸载在任何情况下都能完成。

1. 用户没有填写：直接卸载，不调用接口。
2. 用户填写了：生成 `client_request_id`（例如去掉横线的 UUID），提交：

   ```json
   {
     "type": "uninstall",
     "client_request_id": "3f9c0a7e5b2d4c18a6e1f0b9d8c7a6e5",
     "message": "<用户写的内容>",
     "email": "",
     "fields": { "os": "windows", "version": "0.7.0" },
     "locale": "zh",
     "page": "uninstaller"
   }
   ```

   超时建议 10 秒。然后按结果处理，**每种情况都继续卸载**：

   | 结果 | 卸载程序显示 | 打开的页面 |
   | --- | --- | --- |
   | 2xx | 「反馈已收到」 | 记录页 `https://buckyos.ai[/zh]/support/record/?id=<id>&key=<key>` |
   | 4xx | 「反馈没有发送成功」 | 支持页的转交地址（下一行），用户可以在网页上重发 |
   | 5xx、超时、断网 | 「无法确认反馈是否送达」 | 转交地址，**沿用同一个** `client_request_id` |

3. 转交地址：

   ```
   https://buckyos.ai[/zh]/support/?from=uninstall&rid=<client_request_id>&message=<URL 编码的留言>&os=<windows|mac>#contact
   ```

   支持页会填好留言，以 `uninstall` 类型提交，并沿用 `rid`。如果第一次其实已经送达，网页再发一次拿到的是同一条记录，不会重复。`message` 在地址里最多保留 4000 个字符，建议卸载程序截到 1500 字以内。

## 邀请码限量出售

除了朋友传递和等候名单，邀请码也按月限量出售：默认每个 9.90 美元，账号附带 20 美元 AI 额度（也就是一个邀请码的成本），不能放开卖。售价、额度、每月数量都在后台「设置」里改，网页显示接口给的值。广场的「购买邀请码」面板和首页广场区显示四种状态：**名额充足**、**即将抢完**、**已售罄**、**暂未开售**。

邀请码本身由 SN 生成，管理员在后台「邀请码库存」里按批导入；网站只负责保管、预留、发放，不生成邀请码。

### 库存：`GET /v1/invite-sale`

```json
{ "state": "sold-out", "price_usd": 9.9, "credits_usd": 20, "next_batch": "2027-01-01" }
```

- `state`：`plenty`、`low`、`sold-out`、`paused`。
  - 本月还能卖的数量 = min(库存里可用的邀请码, 每月数量 − 本月已售 − 正在为未付款订单保留的)。
  - 剩余不多于「即将抢完」阈值时为 `low`，为 0 时为 `sold-out`。
  - 后台关闭了销售，或者还没有配置 PayPal 时为 `paused`（开发模式下不需要 PayPal）。
- `next_batch`：只在售罄时出现，日期 `YYYY-MM-DD`；后台没填时为下月 1 日。
- 网页先显示构建时写在 `src/data/invite.ts` 里的状态和价格，再换成这个接口的结果；接口不可用时保持构建时的内容。**库存以下单接口为准**，这里只是展示。
- 响应缓存 15 秒。

### 下单：`POST /v1/invite-orders`

```json
{ "email": "a@example.com", "client_request_id": "3f9c0a7e…", "locale": "zh" }
```

- 成功：`201`（同一个 `client_request_id` 再次提交返回 `200` 和同一个订单），`{ "order_id": "O-…", "checkout_url": "https://www.sandbox.paypal.com/…" }`。网页随即跳转到 `checkout_url` 付款。
- 售罄：`409 { "error": "sold_out", "next_batch": "…" }`；暂停销售：`409 { "error": "sale_paused" }`。网页切换到对应状态。
- 同一邮箱已有 3 笔未付款订单：`429 { "error": "too_many_pending" }`。同一来源 10 分钟内超过 10 次下单：`429 { "error": "rate_limited" }`。
- 其他 4xx：拒收，没有创建订单；`502 checkout_unavailable`、其他 5xx 或超时：网页提示「连不上付款页面，没有产生扣款」，重试沿用同一个 `client_request_id`。

服务端的做法（`script-host/lib/service.ts`）：

1. 下单时在同一个事务里预留一个邀请码，避免超卖；预留时间默认 30 分钟（后台可改）。
2. 直接调用 PayPal Orders v2（与 `sn-business` 的 `paypal.rs` 同样的流程：`client_credentials` 取 token → 创建 `CAPTURE` 订单 → 用户在 PayPal 批准 → 服务端 capture）。PayPal 创建订单失败时，订单和预留一起撤销，返回 `502`。
3. 付款页返回网站的地址由服务端按 `locale` 和后台的「公开地址」生成，**不接受客户端传入的跳转地址**：
   - `GET /v1/paypal/return?order=…&token=…`：核对 PayPal 订单号，capture，然后 `303` 到广场：
     - 付款完成：`[/zh]/plaza/?purchase=done&order=…&key=…#buy`，网页读订单，直接显示邀请码。
     - PayPal 还在确认：`purchase=pending&order=…&key=…`，网页每 5 秒读一次订单（最多 5 分钟），付款完成后显示邀请码。
     - 付款成功但邀请码已经没有了（极少见，见下）：`purchase=unfilled&order=…&key=…`，网页说明会全额退款。
     - 其他失败：`purchase=failed`，网页说明没有扣款。
   - `GET /v1/paypal/cancel?order=…`：释放预留，`303` 到 `purchase=cancelled`。
4. 付款完成后把邀请码放进待发邮件（语言按 `locale`）。配置了发信就自动发出，否则留在后台「待发邮件」里由管理员发送；买家在返回页上已经看到了邀请码，邮件是备份。
5. 不用 PayPal webhook。返回地址处理正常情况；后台每 60 秒巡检一次未付款订单（同一笔至少间隔 1 分钟）：用户批准后没回到网站的照样 capture，超过预留时间未付款的释放邀请码。预留过期之后才批准的订单，只有还能重新预留到邀请码才 capture，否则不扣款。
6. 金额或币种与订单不符、或付款完成时已经没有可用的邀请码，订单记为「已付款但没有码」（`unfilled`），在后台标红，由管理员在 PayPal 退款后点「标记为已退款」。

### 订单：`GET /v1/invite-orders/{id}?key={key}`

返回页用它显示结果。`key` 只出现在返回地址里，和记录页一样是查看凭据。

```json
{ "order_id": "O-9KQ2M4TX", "status": "paid", "email": "a@example.com", "created_at": "…", "code": "ABCD-1234" }
```

`status`：`created`、`pending`、`paid`、`cancelled`、`expired`、`failed`、`unfilled`、`refunded`。`code` 只在 `paid` 时给出。`id` 或 `key` 不对时返回 `404`。

## 后台接口：`/api/admin/v1`

后台页面 `/admin/`（中文 `/zh/admin/`，不在网站导航里，`noindex`）全部通过这组接口工作。除 `GET /config` 外，每个请求都要带 `Authorization: Bearer <session_token>`。

登录用 BuckyOS SDK 的身份管理：页面调用 `buckyos/browser` 的 `initBuckyOS` 和 `getAccountInfo`，没有会话时 `login()` 跳到 Zone 自己的登录页 `sys.<zone>/login`，登录后回到原来的后台页面。服务端（`script-host/lib/auth.ts`）这样确认身份：

1. 向 verify-hub `verify_token` 校验令牌，目标是本应用实例（`{kind: "app", app_instance_id}`）或 Zone 的 Desktop（`{kind: "system", service_id: "control-panel"}`）。网站占用 Zone 根域名时，根域名上的会话可能属于 Desktop，所以两种都接受。
2. 用这个令牌调用 control-panel 的 `auth.current_identity`，要求是本 Zone 的账号、`user_id` 与令牌一致、不是受限会话，并且 `user_type` 为 `admin` 或 `root`。
3. 结果缓存 60 秒。令牌无效返回 `401`，不是管理员返回 `403 not_admin`，Zone 不可达返回 `503 zone_unreachable`。

| 接口 | 用途 |
| --- | --- |
| `GET /config` | `{ dev, app_id, app_instance_id }`，不需要登录 |
| `GET /session` | 当前管理员 |
| `GET /overview` | 各类留言按状态计数、库存、近 30 天订单、待发邮件、销售状态、PayPal 和发信是否就绪 |
| `GET /requests?type&status&q&limit&offset` | 留言列表；`status` 可以是 `open`（待处理）、`answered`、`closed` |
| `GET /requests/{id}` | 留言详情：原文、附加字段、回复、记录页 `key`、相关邮件 |
| `POST /requests/{id}/reply` `{ body, notify }` | 回复，显示在记录页；`notify` 时生成邮件 |
| `POST /requests/{id}/status` `{ status }`、`/note` `{ note }` | 关闭或重新打开、内部备注 |
| `POST /requests/{id}/grant-invite` | 给等候名单的申请发一个邀请码（从库存取，生成邮件） |
| `GET /codes?state&q`、`POST /codes` `{ codes, batch }`、`POST /codes/{code}/void` | 库存、导入、作废 |
| `GET /orders?status&q`、`GET /orders/{id}` | 订单 |
| `POST /orders/{id}/sync`、`/refunded` `{ note }` | 向 PayPal 核对；在 PayPal 退款后记录退款（邀请码作废） |
| `GET /outbox?status`、`POST /outbox/{id}/send｜sent｜dismiss｜restore` | 待发邮件 |
| `GET /settings`、`PUT /settings` | 销售、PayPal、发信、站点设置；密钥只返回是否已设置 |
| `POST /settings/paypal-test`、`/settings/mail-test` `{ to }` | 测试 PayPal 凭据、发测试邮件 |
| `GET /audit` | 管理员操作记录 |

## 开发模式

`pnpm dev` 和 `pnpm preview` 下，Vite 插件 `src/dev/api-dev.mjs` 以开发模式（`SITE_DEV=1`）启动 `script-host/main.ts`，把 `/api/*` 转给它。需要本机装有 Deno；没有时接口返回 `503 dev_backend_unavailable`。数据在项目根目录的 `.dev-site-data/`（已加入 `.gitignore`），删掉即清空。开发模式和正式运行只有这些差别：

- 后台免登录，以 `dev-admin` 身份操作。
- 没有配置 PayPal 也能下单：`checkout_url` 指向本机的模拟付款页 `/api/v1/dev/checkout?order=…`，可以选「付款」或「取消」，然后按正式流程返回广场。
- 任何带 `?fail=1` 的公开接口调用返回 `503`，用来看「无法确认是否送达」的提示。
- 在广场地址后加 `?sale=low`、`?sale=sold-out`、`?sale=paused` 可以预览这几种状态。
- 库存一开始是空的（显示「已售罄」），先在 `/admin/#/codes` 里随便导入几个邀请码。

后端自己的测试：`cd script-host && deno test -A test/`（模拟 PayPal 和 Zone，覆盖留言、后台登录、下单、返回、取消、超时、巡检、发码、设置）。
