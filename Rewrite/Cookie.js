/***********************************

> ScriptName        RevenueCat - Cookie
> UpdateTime        2026-12-07

[rewrite_local]
^https:\/\/api\.revenuecat\.com\/.+\/(receipts|subscribers(\/[^\/?]+)?)(\?.*)?$ url script-request-header https://raw.githubusercontent.com/CarlCit/QuantumultX/refs/heads/main/Rewrite/Cookie.js
^https:\/\/api\.revenuecat\.com\/.+\/(receipts|subscribers(\/[^\/?]+)?)(\?.*)?$ url script-response-body https://raw.githubusercontent.com/CarlCit/QuantumultX/refs/heads/main/Rewrite/Cookie.js

[mitm]
hostname = api.revenuecat.com

***********************************/

const TARGET_UA = "Cookie";
const ENTITLEMENT_ID = "allaccess";
const PRODUCT_ID = "app.ft.Bookkeeping.lifetime";

const headers = ($request && $request.headers) || {};
const ua = headers["User-Agent"] || headers["user-agent"] || "";

// 非目标 App 原样放行，避免误伤其他接入 RevenueCat 的应用
if (!ua.includes(TARGET_UA)) {
  $done({});
} else if (typeof $response === "undefined") {
  // 1. 请求阶段：移除缓存校验头，避免服务端返回 304 空响应
  const modifiedHeaders = Object.assign({}, headers);
  for (const key of Object.keys(modifiedHeaders)) {
    const lower = key.toLowerCase();
    if (lower === "x-revenuecat-etag" || lower === "if-none-match") {
      delete modifiedHeaders[key];
    }
  }
  $done({ headers: modifiedHeaders });
} else {
  // 2. 响应阶段：带容错校验的精准注入
  if (!$response.body) {
    $done({});
  } else {
    try {
      const obj = JSON.parse($response.body);
      if (!obj || !obj.subscriber) {
        $done({});
      } else {
        const subData = {
          is_sandbox: false,
          ownership_type: "PURCHASED",
          billing_issues_detected_at: null,
          period_type: "normal",
          expires_date: "2099-12-18T01:04:17Z",
          grace_period_expires_date: null,
          unsubscribe_detected_at: null,
          original_purchase_date: "2022-09-08T01:04:18Z",
          purchase_date: "2022-09-08T01:04:17Z",
          store: "app_store"
        };

        const entData = {
          grace_period_expires_date: null,
          purchase_date: "2022-09-08T01:04:17Z",
          product_identifier: PRODUCT_ID,
          expires_date: "2099-12-18T01:04:17Z"
        };

        obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
        obj.subscriber.entitlements = obj.subscriber.entitlements || {};
        obj.subscriber.subscriptions[PRODUCT_ID] = subData;
        obj.subscriber.entitlements[ENTITLEMENT_ID] = entData;

        $done({ body: JSON.stringify(obj) });
      }
    } catch (e) {
      $done({});
    }
  }
}
