# GHP — GrandHall Supplier Packing Portal
# GHP — 廣鑫供應商出貨包裝資訊平台

## Overview / 專案概述

GHP is a web application that allows GrandHall's suppliers to submit shipping and packaging information online.  
GHP 是一套讓廣鑫公司供應商線上填寫出貨包裝資訊的 Web 應用程式。

---

## User Roles / 使用者角色

GHP uses a two-layer model: a **Supplier** is a company (the BC vendor entity) and may have **multiple users** under it (e.g. one for shipping, one for finance). Shipments belong to the Supplier, not to a single user.

GHP 採兩層設計：**供應商（Supplier）** 是公司實體（對應 BC vendor），底下可有 **多位使用者**（例如出貨人員與會計各一位）。出貨單歸屬於供應商而非個別使用者。

| Role | Scope | Description |
|------|-------|-------------|
| Supplier Owner / 供應商主帳號 | per-Supplier | First user registered for a company; can approve additional Members under the same Supplier |
| Supplier Member / 供應商一般使用者 | per-Supplier | Additional users belonging to the same Supplier; share the company's shipment list |
| Admin / 管理員 | system-wide | Approves new Suppliers (companies) and any user, manages BC vendor mapping, reviews submitted data |

### Registration / 註冊流程
1. New user registers with **CompanyName + TaxId** + personal contact + password
2. System looks up Supplier by TaxId:
   - **No match** → create new Supplier (pending) and make this user the Owner (pending). Admin approves both.
   - **Match** → attach user as a Member of the existing Supplier (pending). Admin or that Supplier's Owner approves.

---

## Core Modules / 核心模組

### 1. Authentication / 身份驗證
- Supplier self-registration (username + password)  
  供應商自助註冊（帳號 + 密碼）
- Account inactive by default; admin must activate  
  帳號預設停用，管理員審核後開通
- JWT-based session  
  JWT 令牌驗證

### 2. Supplier Portal / 供應商入口
- Login / 登入
- Shipping form — fill in packing/shipment details  
  出貨包裝資訊填寫表單（欄位待補）
- View own submission history  
  查看自己的歷史提交記錄
- Print shipping order (format TBD)  
  列印出貨單（格式待確認）

### 3. Admin Panel / 管理員後台
- Supplier (company) management: approve / deactivate Suppliers, map BC vendor code  
  供應商管理：審核 / 停用供應商公司、設定對應的 BC vendor code
- User management: approve / deactivate individual users under each Supplier  
  使用者管理：審核 / 停用各供應商底下的個別使用者
- View all submissions  
  查看所有供應商提交的出貨資訊
- Filter / search by supplier, date, status  
  依供應商、日期、狀態篩選搜尋

### 4. Print / Export / 列印與匯出
- Printable shipping order view (browser print / PDF)  
  可列印的出貨單頁面（瀏覽器列印 / PDF）
- Format to be confirmed  
  格式待確認

---

## Language / 語言

Bilingual: Chinese + English displayed together on each page.  
中英雙語：每個頁面同時顯示中文與英文。

---

## D365 Business Central Integration / BC 整合

GHP integrates with Microsoft Dynamics 365 Business Central in three areas:  
GHP 與微軟 D365 Business Central 有三個整合點：

### 1. Exchange Rate Crawler / 匯率爬蟲
- GHP periodically crawls exchange rates from a government website  
  GHP 定期爬取政府網站匯率
- Rates are stored locally in GHP's database  
  匯率存入 GHP 資料庫
- GHP exposes an API endpoint for BC to query current rates  
  GHP 提供 API 讓 BC 查詢當前匯率
- Government source / 資料來源：TBD

### 2. Order Pull from BC / 從 BC 拉取訂單
- When a supplier logs in, GHP calls BC to fetch their open purchase/sales orders  
  供應商登入後，GHP 呼叫 BC API 撈取該供應商的訂單
- Orders are displayed for the supplier to select and fill in packing info  
  訂單列表供供應商選擇並填寫包裝資訊

### 3. Push Shipping Data to BC / 將出貨資料推回 BC
- After the supplier submits the packing form, GHP pushes the data back to BC  
  供應商提交出貨包裝資訊後，GHP 將資料回寫至 BC
- BC connection: OData v4 / Web Services (TBD)  
  BC 連接方式：OData v4 / Web Services（待確認）
- BC Auth: OAuth 2.0 service-to-service (TBD)  
  BC 驗證：OAuth 2.0 service-to-service（待確認）

---

## Out of Scope (v1) / 本版本不包含

- Email notifications / 電子郵件通知（待評估）
- Mobile app / 行動裝置 App
- Packing fields definition (TBD by GrandHall) / 出貨欄位定義（待廣鑫確認）
- BC connection details (TBD) / BC 連接細節（待確認）
