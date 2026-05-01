export interface BiLabel {
  zh: string
  en: string
}

export const L = {
  // Nav
  navDashboard:     { zh: '儀表板',   en: 'Dashboard' },
  navShipments:     { zh: '出貨單',   en: 'Shipments' },
  navProfile:       { zh: '個人設定', en: 'Profile' },
  navAdmin:         { zh: '管理',     en: 'Admin' },
  navSuppliers:     { zh: '供應商',   en: 'Suppliers' },
  navUsers:         { zh: '使用者',   en: 'Users' },

  // Shipments list
  shipmentNo:       { zh: '出貨單號',          en: 'Shipment No.' },
  bcSalesOrderNo:   { zh: 'BC 銷售訂單號',     en: 'BC Sales Order No.' },
  invoiceDate:      { zh: '發票日期',          en: 'Invoice Date' },
  transport:        { zh: '運輸',              en: 'Transport' },
  status:           { zh: '狀態',              en: 'Status' },
  updatedAt:        { zh: '更新時間',          en: 'Updated' },
  actions:          { zh: '操作',              en: 'Actions' },
  newShipment:      { zh: '新增出貨單',        en: 'New Shipment' },
  searchShipment:   { zh: '搜尋出貨單號或 BC 訂單號', en: 'Search Shipment No. or BC Order No.' },
  filterAll:        { zh: '全部',              en: 'All' },
  emptyShipments:   { zh: '尚無出貨單',        en: 'No shipments yet' },
  createFirst:      { zh: '建立第一張出貨單',  en: 'Create your first shipment' },

  // BC picker
  pickBcOrder:      { zh: '挑選 BC 訂單',          en: 'Pick a BC Order' },
  bcOrderEmpty:     { zh: '目前沒有待處理的 BC 訂單', en: 'No open BC orders' },
  createShipment:   { zh: '建立出貨單',            en: 'Create Shipment' },
  pickerLoading:    { zh: '正在從 BC 載入訂單…',   en: 'Loading orders from BC…' },
  pickerError:      { zh: '載入失敗',              en: 'Failed to load' },
  retry:            { zh: '重試',                  en: 'Retry' },

  // Form sections
  sectionHeader:    { zh: '表頭',           en: 'Header' },
  sectionAddress:   { zh: '收/付款地址',    en: 'Address' },
  sectionMark:      { zh: '主嘜頭',         en: 'Main Mark' },
  sectionPacking:   { zh: '品項明細',       en: 'Packing Lines' },

  // Form actions
  back:             { zh: '返回列表',   en: 'Back' },
  saveDraft:        { zh: '存草稿',     en: 'Save Draft' },
  submit:           { zh: '提交',       en: 'Submit' },
  print:            { zh: '列印',       en: 'Print' },
  confirm:          { zh: '審核確認',   en: 'Confirm' },
  pushToBc:         { zh: '回寫 BC',    en: 'Push to BC' },
  open:             { zh: '開啟',       en: 'Open' },
  delete:           { zh: '刪除',       en: 'Delete' },
  cancel:           { zh: '取消',       en: 'Cancel' },

  // Header fields
  transportMode:    { zh: '運輸方式',         en: 'Transport Mode' },
  vesselName:       { zh: '船名',             en: 'Vessel Name' },
  flightNo:         { zh: '航班號',           en: 'Flight No.' },
  flightRoute:      { zh: '航線',             en: 'Flight Route' },
  onBoardDate:      { zh: '裝船/上機日',      en: 'On Board Date' },
  eta:              { zh: '預計到達日',       en: 'ETA' },
  portOfDeparture:  { zh: '起運港',           en: 'Port of Departure' },
  portOfDestination:{ zh: '目的港',           en: 'Port of Destination' },
  mawbOrBlNo:       { zh: 'MAWB / B/L 號碼',  en: 'MAWB / B/L No.' },

  // Address fields
  shipTo:           { zh: '收貨方',     en: 'Ship To' },
  billTo:           { zh: '帳單方',     en: 'Bill To' },
  company:          { zh: '公司',       en: 'Company' },
  address:          { zh: '地址',       en: 'Address' },
  phone:            { zh: '電話',       en: 'Phone' },
  contact:          { zh: '聯絡人',     en: 'Contact' },
  vatNo:            { zh: 'VAT 號碼',   en: 'VAT No.' },

  // Mark fields
  markContent:      { zh: '嘜頭內容',     en: 'Mark Content' },
  buyerPoNo:        { zh: '買方 PO#',    en: 'Buyer PO#' },
  madeIn:           { zh: '產地',        en: 'Made In' },

  // Packing fields
  itemNo:           { zh: '品號',           en: 'Item No.' },
  description:      { zh: '品名',           en: 'Description' },
  containerNo:      { zh: '貨櫃號',         en: 'Container No.' },
  shippingUom:      { zh: '出貨單位',       en: 'Shipping UOM' },
  shippingQty:      { zh: '出貨數量',       en: 'Shipping Qty' },
  packingUom:       { zh: '裝箱單位',       en: 'Packing UOM' },
  qtyPerPackingUom: { zh: '每箱數量',       en: 'Qty per UOM' },
  packingNwPerUom:  { zh: '每箱淨重 (KGS)', en: 'NW per UOM (KGS)' },
  cartonRange:      { zh: 'C/NO 範圍',      en: 'Carton Range' },
  totalNw:          { zh: '總淨重',         en: 'Total NW' },
  totalGw:          { zh: '總毛重',         en: 'Total GW' },
  totalMeas:        { zh: '總材積',         en: 'Total Meas' },
  addPackingLine:   { zh: '新增 Packing Line', en: 'Add Packing Line' },

  // Pallet sub-line fields
  palletNo:         { zh: '棧板編號',       en: 'Pallet No.' },
  cartonFrom:       { zh: 'C/NO 起',        en: 'Carton From' },
  cartonTo:         { zh: 'C/NO 迄',        en: 'Carton To' },
  cartonQty:        { zh: '箱數',           en: 'Carton Qty' },
  itemQtyPerCarton: { zh: '每箱件數',       en: 'Item Qty/CTN' },
  nwPerCarton:      { zh: '每箱 NW',        en: 'NW/CTN' },
  gwPerCarton:      { zh: '每箱 GW',        en: 'GW/CTN' },
  measPerCarton:    { zh: '每箱材積',       en: 'Meas/CTN' },
  palletHeight:     { zh: '棧板高 (CM)',    en: 'H (CM)' },
  palletWidth:      { zh: '棧板寬 (CM)',    en: 'W (CM)' },
  palletLength:     { zh: '棧板長 (CM)',    en: 'L (CM)' },
  totalPalletNw:    { zh: '棧板總 NW',      en: 'Total Pallet NW' },
  totalPalletGw:    { zh: '棧板總 GW',      en: 'Total Pallet GW' },
  totalPalletMeas:  { zh: '棧板總材積',     en: 'Total Pallet Meas' },
  addPallet:        { zh: '新增棧板',       en: 'Add Pallet' },

  // Toasts
  draftSaved:       { zh: '草稿已儲存',     en: 'Draft saved' },
  submitted:        { zh: '已提交',         en: 'Submitted' },
  comingSoon:       { zh: '即將推出',       en: 'Coming soon' },

  // Auth
  login:            { zh: '登入',           en: 'Sign in' },
  logout:           { zh: '登出',           en: 'Log out' },
  register:         { zh: '註冊',           en: 'Register' },
  email:            { zh: '電子郵件',       en: 'Email' },
  password:         { zh: '密碼',           en: 'Password' },
  confirmPassword:  { zh: '確認密碼',       en: 'Confirm Password' },
  forgotPassword:   { zh: '忘記密碼？',     en: 'Forgot password?' },
  resetPassword:    { zh: '重設密碼',       en: 'Reset Password' },
  noAccount:        { zh: '還沒有帳號？',   en: "Don't have an account?" },
  haveAccount:      { zh: '已經有帳號？',   en: 'Already have an account?' },
  signInHere:       { zh: '登入',           en: 'Sign in here' },
  registerHere:     { zh: '立即註冊',       en: 'Register here' },
  contactName:      { zh: '聯絡人姓名',     en: 'Contact Name' },
  supplierCode:     { zh: '供應商代碼',     en: 'Supplier Code' },
  sendResetLink:    { zh: '寄送重設連結',   en: 'Send Reset Link' },
  newPassword:      { zh: '新密碼',         en: 'New Password' },

  // Profile
  userInfo:         { zh: '個人資料',       en: 'User Info' },
  supplierInfo:     { zh: '供應商資料',     en: 'Supplier Info' },
  changePassword:   { zh: '變更密碼',       en: 'Change Password' },
  currentPassword:  { zh: '目前密碼',       en: 'Current Password' },
  save:             { zh: '儲存',           en: 'Save' },
  role:             { zh: '角色',           en: 'Role' },

  // Dashboard
  totalShipments:   { zh: '出貨單總數',     en: 'Total Shipments' },
  draftCount:       { zh: '草稿',           en: 'Draft' },
  submittedCount:   { zh: '已提交',         en: 'Submitted' },
  confirmedCount:   { zh: '已確認',         en: 'Confirmed' },
  postedCount:      { zh: '已過帳',         en: 'Posted' },
  recentShipments:  { zh: '近期出貨單',     en: 'Recent Shipments' },

  // Admin
  approve:          { zh: '通過',           en: 'Approve' },
  reject:           { zh: '拒絕',           en: 'Reject' },
  approved:         { zh: '已審核',         en: 'Approved' },
  pending:          { zh: '待審核',         en: 'Pending' },
  edit:             { zh: '編輯',           en: 'Edit' },
  taxId:            { zh: '統編',           en: 'Tax ID' },
  bankName:         { zh: '銀行',           en: 'Bank' },
  bankAccount:      { zh: '帳號',           en: 'Account' },

  // Toast / status
  loginSuccess:     { zh: '登入成功',         en: 'Signed in' },
  registerSent:     { zh: '申請已送出，待管理員審核', en: 'Registration submitted for review' },
  resetSent:        { zh: '重設連結已寄出',   en: 'Reset link sent' },
  passwordReset:    { zh: '密碼已重設',       en: 'Password has been reset' },
  passwordChanged:  { zh: '密碼已變更',       en: 'Password changed' },
  saved:            { zh: '已儲存',           en: 'Saved' },
} as const satisfies Record<string, BiLabel>

export type LabelKey = keyof typeof L

export function bi(key: LabelKey): string {
  const l = L[key]
  return `${l.zh} / ${l.en}`
}
