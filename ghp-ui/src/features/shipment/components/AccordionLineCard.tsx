import { useEffect, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BilingualLabel } from '@/components/BilingualLabel'
import { CalculatedCell } from '@/components/CalculatedCell'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { SegmentedControl } from '@/components/SegmentedControl'
import { ShippingUom, ShippingUomLabel, PackingUom, PackingUomLabel } from '@/domain/enums'
import { calcLineDerived } from '@/domain/calc'
import { L, bi } from '@/i18n/labels'
import { cn } from '@/lib/cn'
import { PalletSubTable } from './PalletSubTable'
import type { ShipmentFormValues } from '../schema'

interface Props {
  index: number
  readOnly: boolean
  onDelete: () => void
}

export function AccordionLineCard({ index, readOnly, onDelete }: Props) {
  const { register, control, setValue } = useFormContext<ShipmentFormValues>()
  const [open, setOpen] = useState(true)
  const [confirmDel, setConfirmDel] = useState(false)

  const line = useWatch({ control, name: `packingLines.${index}` })

  // Auto-recalc line totals from sub-lines
  useEffect(() => {
    if (!line) return
    const out = calcLineDerived({ subLines: line.subLines.map((s) => ({
      cartonFrom: s.cartonFrom,
      cartonTo: s.cartonTo,
      totalPalletNw: s.totalPalletNw,
      totalPalletGw: s.totalPalletGw,
      totalPalletMeas: s.totalPalletMeas,
    })) })
    if (line.cartonFrom !== out.cartonFrom) setValue(`packingLines.${index}.cartonFrom`, out.cartonFrom, { shouldDirty: false })
    if (line.cartonTo !== out.cartonTo)     setValue(`packingLines.${index}.cartonTo`, out.cartonTo, { shouldDirty: false })
    if (line.totalNw !== out.totalNw)       setValue(`packingLines.${index}.totalNw`, out.totalNw, { shouldDirty: false })
    if (line.totalGw !== out.totalGw)       setValue(`packingLines.${index}.totalGw`, out.totalGw, { shouldDirty: false })
    if (line.totalMeas !== out.totalMeas)   setValue(`packingLines.${index}.totalMeas`, out.totalMeas, { shouldDirty: false })
  }, [line, index, setValue])

  return (
    <div className="bg-[var(--ghp-card)] border border-[var(--ghp-border)] rounded-lg">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
      >
        {open ? <ChevronDown size={16} className="shrink-0 text-[var(--ghp-text-muted)]" /> : <ChevronRight size={16} className="shrink-0 text-[var(--ghp-text-muted)]" />}
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">
            <span className="tabular-nums">{line?.itemNo || '—'}</span>
            <span className="text-[var(--ghp-text-muted)] ml-2">{line?.description || ''}</span>
          </div>
          <div className="text-xs text-[var(--ghp-text-muted)] tabular-nums">
            C/NO {line?.cartonFrom ?? '—'}-{line?.cartonTo ?? '—'} · NW {line?.totalNw ?? '—'} · GW {line?.totalGw ?? '—'} · Meas {line?.totalMeas ?? '—'}
          </div>
        </div>
        {!readOnly && (
          <span
            className="p-1.5 text-[var(--ghp-text-muted)] hover:text-[var(--ghp-error)]"
            onClick={(e) => { e.stopPropagation(); setConfirmDel(true) }}
            role="button"
            aria-label="delete line"
          >
            <Trash2 size={14} />
          </span>
        )}
      </button>

      <div className={cn('border-t border-[var(--ghp-border)]', !open && 'hidden')}>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <Field label="itemNo">     <Input disabled={readOnly} {...register(`packingLines.${index}.itemNo`)} /></Field>
          <Field label="description"><Input disabled={readOnly} {...register(`packingLines.${index}.description`)} /></Field>
          <Field label="containerNo"><Input disabled={readOnly} {...register(`packingLines.${index}.containerNo`)} /></Field>

          <Field label="shippingUom">
            <SegmentedControl
              value={line?.shippingUom ?? ShippingUom.PCS}
              options={[ShippingUom.PAL, ShippingUom.CTN, ShippingUom.PCS].map((v) => ({ value: v, label: ShippingUomLabel[v] }))}
              onChange={(v) => setValue(`packingLines.${index}.shippingUom`, v)}
              disabled={readOnly}
            />
          </Field>
          <Field label="shippingQty">
            <Input type="number" disabled={readOnly} {...register(`packingLines.${index}.shippingQty`, { valueAsNumber: true })} />
          </Field>

          <Field label="packingUom">
            <SegmentedControl
              value={line?.packingUom ?? PackingUom.CTN}
              options={[PackingUom.CTN, PackingUom.PCS].map((v) => ({ value: v, label: PackingUomLabel[v] }))}
              onChange={(v) => setValue(`packingLines.${index}.packingUom`, v)}
              disabled={readOnly}
            />
          </Field>
          <Field label="qtyPerPackingUom">
            <Input type="number" disabled={readOnly} {...register(`packingLines.${index}.qtyPerPackingUom`, { valueAsNumber: true })} />
          </Field>
          <Field label="packingNwPerUom">
            <Input
              type="number"
              step="0.01"
              disabled={readOnly}
              {...register(`packingLines.${index}.packingNwPerUom`, {
                setValueAs: (v: string) => v === '' || v == null ? null : Number(v),
              })}
            />
          </Field>
          <Field label="cartonRange"><CalculatedCell value={line?.cartonFrom != null ? `${line.cartonFrom}-${line.cartonTo}` : '—'} /></Field>
          <Field label="totalNw">  <CalculatedCell value={line?.totalNw} /></Field>
          <Field label="totalGw">  <CalculatedCell value={line?.totalGw} /></Field>
          <Field label="totalMeas"><CalculatedCell value={line?.totalMeas} /></Field>
        </div>

        <div className="px-4 pb-4">
          <PalletSubTable lineIndex={index} readOnly={readOnly} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmDel}
        title="Delete packing line?"
        description="This line and all its pallet sub-lines will be removed."
        confirmText={`${L.delete.zh} / ${L.delete.en}`}
        cancelText={`${L.cancel.zh} / ${L.cancel.en}`}
        destructive
        onConfirm={() => { onDelete(); setConfirmDel(false) }}
        onCancel={() => setConfirmDel(false)}
      />
    </div>
  )
}

function Field({ label, children }: { label: keyof typeof L; children: React.ReactNode }) {
  return (
    <div>
      <BilingualLabel k={label} className="mb-1" />
      {children}
    </div>
  )
}
