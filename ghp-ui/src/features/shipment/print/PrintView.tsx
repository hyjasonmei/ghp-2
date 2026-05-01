import type { JSX } from 'react'
import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useShipment } from '@/services/shipments'
import { TransportMode } from '@/domain/enums'
import type { ShipmentDto, PackingLineDto, PackingSubLineDto } from '@/services/types'
import './print.css'

const SENDER = {
  name: 'Grand Hall Enterprise Co., Ltd.',
  addr1: '9th Fl., No. 298, Rueiguang Rd.,',
  addr2: 'Neihu, Taipei, 114063, Taiwan',
  phone: 'TEL: 886-2-26591119  FAX: 886-2-26591060',
}

export function PrintView() {
  const { id } = useParams<{ id: string }>()
  const { data: shipment, isLoading } = useShipment(id)

  useEffect(() => {
    if (shipment) document.title = `Packing List ${shipment.shipmentNo}`
  }, [shipment])

  if (isLoading || !shipment) return <div className="p-6">Loading…</div>

  const totals = computeTotals(shipment.packingLines)

  return (
    <div className="ghp-print">
      <table>
        <tbody>
          <tr>
            <td style={{ width: '60%', border: 'none' }}>
              <strong>{SENDER.name}</strong><br />
              {SENDER.addr1}<br />
              {SENDER.addr2}<br />
              {SENDER.phone}
            </td>
            <td style={{ border: 'none', textAlign: 'right' }}>
              <h1>PACKING/WEIGHT LIST</h1>
              <div>INVOICE NO.: <strong>{shipment.shipmentNo}</strong></div>
              <div>DATE: {shipment.invoiceDate}</div>
              <div>PAGE: 1</div>
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ marginTop: '6px' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%' }}>
              <strong>SHIP TO:</strong><br />
              <strong>{shipment.shipTo.company}</strong><br />
              {shipment.shipTo.address?.split('\n').map((l, i) => <div key={i}>{l}</div>)}
              {shipment.shipTo.phone && <div>TEL: {shipment.shipTo.phone}</div>}
              {shipment.shipTo.contact && <div>ATTN: {shipment.shipTo.contact}</div>}
            </td>
            <td>
              <strong>VESSEL NAME: </strong>{vesselLabel(shipment)}<br />
              {shipment.portOfDeparture && <>SHIPMENT FROM: {shipment.portOfDeparture}<br /></>}
              {shipment.onBoardDate && <>ON BOARD DATE: {shipment.onBoardDate}<br /></>}
              {shipment.portOfDestination && <>TO: {shipment.portOfDestination}<br /></>}
              {shipment.eta && <>ETA: {shipment.eta}</>}
            </td>
          </tr>
          <tr>
            <td>
              <strong>MAIN MARK:</strong>
              <pre style={{ font: 'inherit', whiteSpace: 'pre-wrap', margin: 0 }}>
                {shipment.markContent ?? ''}
              </pre>
              {shipment.mawbOrBlNo && <div>MAWB: {shipment.mawbOrBlNo}</div>}
              {shipment.flightRoute && <div>{shipment.flightRoute}</div>}
            </td>
            <td>
              <strong>BILL TO:</strong><br />
              <strong>{shipment.billTo.company}</strong><br />
              {shipment.billTo.address?.split('\n').map((l, i) => <div key={i}>{l}</div>)}
              {shipment.billTo.vatNo && <div>VAT {shipment.billTo.vatNo}</div>}
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ marginTop: '6px' }}>
        <thead>
          <tr>
            <th>PACKING No.</th>
            <th>DESCRIPTION</th>
            <th>Quantity</th>
            <th>N.W.(KGS)</th>
            <th>G.W.(KGS)</th>
            <th>Meas.(CUFT)</th>
          </tr>
        </thead>
        <tbody>
          {shipment.packingLines.flatMap((line) => renderLineGroup(line))}
          <tr>
            <td colSpan={2}><strong>{totals.totalCartons} CARTONS</strong></td>
            <td className="tabular-nums"><strong>{totals.totalQty.toLocaleString()} PCS</strong></td>
            <td className="tabular-nums"><strong>{totals.totalNw.toFixed(2)}</strong></td>
            <td className="tabular-nums"><strong>{totals.totalGw.toFixed(2)}</strong></td>
            <td className="tabular-nums"><strong>{totals.totalMeas.toFixed(2)}</strong></td>
          </tr>
          <tr>
            <td colSpan={6}>TOTAL: {totals.totalPallets} PLT = ({totals.totalCartons} CTNS)</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function renderLineGroup(line: PackingLineDto): JSX.Element[] {
  const rows: JSX.Element[] = []
  line.subLines.forEach((sl, idx) => {
    rows.push(
      <tr key={`pal-${sl.id}`} className="pallet-row group">
        <td colSpan={6}>
          PALLET NO. {idx + 1} <span className="pallet-meta">
            ({sl.palletHeight ?? '?'}*{sl.palletWidth ?? '?'}*{sl.palletLength ?? '?'}CM)
          </span>
        </td>
      </tr>
    )
    rows.push(
      <tr key={`row-${sl.id}`} className="group">
        <td className="tabular-nums">{sl.cartonFrom}-{sl.cartonTo}</td>
        <td>
          <div><strong>{line.itemNo}</strong></div>
          <div>{line.description}</div>
          <div className="composition">
            @{sl.itemQtyPerCarton.toLocaleString()} PCS/@{sl.nwPerCarton}/@{sl.gwPerCarton}KGS/@{sl.measPerCarton}CUFT, {sl.cartonQty}CTN
          </div>
        </td>
        <td className="tabular-nums">{(sl.itemQtyPerCarton * sl.cartonQty).toLocaleString()} PCS</td>
        <td className="tabular-nums">{sl.totalPalletNw.toFixed(2)}</td>
        <td className="tabular-nums">{sl.totalPalletGw.toFixed(2)}</td>
        <td className="tabular-nums">{sl.totalPalletMeas.toFixed(2)}</td>
      </tr>
    )
  })
  return rows
}

function vesselLabel(s: ShipmentDto): string {
  if (s.transportMode === TransportMode.AIR) return 'BY AIR'
  if (s.transportMode === TransportMode.SEA) return s.vesselName ?? 'BY SEA'
  return 'BY TRUCK'
}

function computeTotals(lines: PackingLineDto[]) {
  let totalCartons = 0, totalQty = 0, totalNw = 0, totalGw = 0, totalMeas = 0, totalPallets = 0
  lines.forEach((line) => {
    line.subLines.forEach((sl: PackingSubLineDto) => {
      totalCartons += sl.cartonQty
      totalQty     += sl.itemQtyPerCarton * sl.cartonQty
      totalNw      += sl.totalPalletNw
      totalGw      += sl.totalPalletGw
      totalMeas    += sl.totalPalletMeas
      totalPallets += 1
    })
  })
  return { totalCartons, totalQty, totalNw, totalGw, totalMeas, totalPallets }
}
