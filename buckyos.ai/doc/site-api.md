# buckyos.ai 提交接口

官网上所有「发给团队」的表单共用一个接口：支持留言、卸载反馈、企业咨询、邀请码申请、作品投稿。每条成功提交的内容都是一条**记录**，有自己的页面 `/support/record/?id=…&key=…`，用户在那里看到原文和团队的回复。

本文写给实现这个接口的后端，以及对接卸载反馈的安装器开发者。开发服务器自带一个模拟实现（`src/dev/api-mock.mjs`），行为与本文一致，可以先对着它联调。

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

除了朋友传递和等候名单，邀请码也按月限量出售：每个 9.90 美元，账号附带 20 美元 AI 额度（也就是一个邀请码的成本），不能放开卖。广场的「购买邀请码」面板和首页广场区显示当月库存的三种状态：**名额充足**、**即将抢完**、**已售罄**。

### 库存：`GET /v1/invite-sale`

```json
{ "state": "sold-out", "price_usd": 9.9, "credits_usd": 20, "next_batch": "2027-01-01" }
```

- `state`：`plenty`、`low`、`sold-out`。「即将抢完」从多少个开始由运营决定，网站只显示服务端给的状态。
- `next_batch`：选填，日期 `YYYY-MM-DD`，售罄时显示「下一批：1 月 1 日」。
- 网页先显示构建时写在 `src/data/invite.ts` 里的状态，再换成这个接口的结果；接口不可用时保持构建时的状态。所以**库存以下单接口为准**，这里只是展示。
- 响应可以缓存几十秒，但售罄后要尽快反映出来。

### 下单：`POST /v1/invite-orders`

```json
{ "email": "a@example.com", "client_request_id": "3f9c0a7e…", "locale": "zh" }
```

- 成功：`201`（同一个 `client_request_id` 再次提交返回 `200` 和同一个订单），`{ "order_id": "…", "checkout_url": "https://…" }`。网页随即跳转到 `checkout_url` 付款。
- 售罄：`409 { "error": "sold_out", "next_batch": "…" }`，网页切换到「已售罄」。
- 其他 4xx：拒收，没有创建订单；5xx 或超时：网页提示「连不上付款页面，没有产生扣款」，重试沿用同一个 `client_request_id`。

服务端要做的：

1. 下单时预留一个邀请码并扣减库存，在同一事务里完成，避免超卖；付款超时或取消后释放。
2. 付款页由服务端创建。SN 的 `payment` 模块已经对接 PayPal，可以在那里新增「邀请码」这类订单，不必让网站直接接触支付。
3. 付款完成后把邀请码发到订单邮箱，邮件语言按 `locale`。
4. 付款页返回网站的地址由服务端按 `locale` 固定生成，**不接受客户端传入的跳转地址**：
   - 完成：`https://buckyos.ai[/zh]/plaza/?purchase=done#buy`，网页显示「已收到付款，邀请码正在发往你的邮箱」。
   - 取消：`https://buckyos.ai[/zh]/plaza/?purchase=cancelled#buy`，网页显示「已取消付款，没有扣款」。

## 开发时的模拟接口

`pnpm dev` 和 `pnpm preview` 下，`/api/v1/*` 由 `src/dev/api-mock.mjs` 回答，数据存在项目根目录的 `.dev-api-data.json`（已加入 `.gitignore`）。两个便于手工测试的行为：

- 正文里含有 “reply” 或 “回复” 的记录会立即带上一条模拟回复，用来看记录页的「已回复」状态。
- 任何带 `?fail=1` 的接口调用返回 `503`，用来看「无法确认是否送达」的提示。
- 邀请码库存从 12 个开始，剩 5 个起显示「即将抢完」，卖完返回 `409`。下单不经过付款页，直接带着 `purchase=done` 回到广场。在页面地址后加 `?sale=low` 或 `?sale=sold-out` 可以直接预览这两种状态（只在开发服务器上生效）。

`pnpm build` 产出的静态站点不包含模拟接口。
