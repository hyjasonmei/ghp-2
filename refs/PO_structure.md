我正在開發一個 Packing List 系統，技術棧為：

\- Backend: C# / Node.js

\- Database: SQL Server

\- ERP 整合: Microsoft Dynamics 365 Business Central (SaaS)



請幫我設計 DB Schema，需求如下：



\---



\## 系統定位

\- BC 負責訂單/財務，本系統負責物流執行細節

\- 資料來源：從 BC Sales Order API 讀取，由使用者補充包裝資訊

\- 最終產出：Packing List PDF 文件，並回寫 BC Post Shipment



\---



\## 資料層次（三層結構）



\### Layer 1：Shipment Header（出貨單頭）

\- 出貨單號（自動產生，如 GH26-0029）

\- 對應 BC Sales Order No.

\- Invoice Date

\- 運輸方式（AIR / SEA / TRUCK）

\- Vessel Name / Flight No.

\- On Board Date

\- ETA

\- 出發港口

\- 目的港口

\- MAWB / B/L No.

\- 航班明細（如 TPE-AUH EY899/27JAN）

\- 狀態（Draft / Confirmed / Posted）

\- 是否已回寫 BC



\### Layer 2：Ship To / Bill To

\- 兩組地址資訊（公司名稱、地址、電話、聯絡人、VAT No.）

\- 來自 BC，但可覆寫



\### Layer 3：Main Mark（嘜頭）

\- Mark 內容（多行文字）

\- Buyer PO#

\- Made in

\- C/NO. 範圍（自動計算）



\---



\### Layer 4：Packing Line（品項明細）

\- 對應 BC Sales Order Line No.

\- Item No.（品號）

\- Description（品名）

\- Container No.

\- Shipping UOM（PAL / CTN / PCS）

\- Shipping Qty

\- Packing UOM（CTN / PCS）

\- Qty per Packing UOM（每箱數量）

\- Packing N.W per UOM

\- Starting Carton No.（自動計算）

\- Ending Carton No.（自動計算）

\- Total N.W.（自動計算）

\- Total G.W.（自動計算）

\- Total Meas.（自動計算）



\---



\### Layer 5：Packing Sub-Line（棧板明細）

\- 對應的 Packing Line

\- Pallet No.（PAL01, PAL02...）

\- Carton No. From

\- Carton No. To

\- Carton Qty

\- Item Qty per Carton

\- N.W. per CTN (KGS)

\- G.W. per CTN (KGS)

\- Meas. per CTN (CUFT)

\- Pallet 尺寸 H / W / L (CM)

\- Total Pallet N.W.（自動計算）

\- Total Pallet G.W.（自動計算）

\- Total Pallet Meas.（自動計算）



\---



\## 關係說明

\- 1 Shipment → 多個 Packing Lines

\- 1 Packing Line → 多個 Packing Sub-Lines（棧板）

\- 棧板與品項為多對多關係，但本系統以品項為主體

\- Carton No. 跨 Sub-Lines 連續編號



\---



\## 其他需求

\- 所有 Table 需有 CreatedAt / UpdatedAt / CreatedBy 欄位

\- 保留 BC 回傳的原始資料欄位（BC Order No., BC Line No.）

\- 需支援同一 Sales Order 分多次出貨（partial shipment）



\---



請輸出：

1\. SQL Server 建表語法（T-SQL）

2\. 各 Table 的關聯說明

3\. 需要注意的 Index 設計

