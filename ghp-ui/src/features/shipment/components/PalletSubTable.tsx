import { useEffect, useState } from 'react'
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CalculatedCell } from '@/components/CalculatedCell'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { calcSubLineDerived } from '@/domain/calc'
import { bi, L } from '@/i18n/labels'
import type { ShipmentFormValues } from '../schema'

interface Props {
  lineIndex: number
  readOnly: boolean
}

export function PalletSubTable({ lineIndex, readOnly }: Props) {
  const { control, register, setValue } = useFormContext<ShipmentFormValues>()
  const { fields, append, remove } = useFieldArray({
    control,
    name: `packingLines.${lineIndex}.subLines`,
  })

  const subLines = useWatch({
    control,
    name: `packingLines.${lineIndex}.subLines`,
  })

  // Auto-calc derived fields whenever inputs change
  useEffect(() => {
    if (!subLines) return
    subLines.forEach((s, idx) => {
      const out = calcSubLineDerived({
        cartonFrom: s.cartonFrom,
        cartonQty: s.cartonQty,
        nwPerCarton: s.nwPerCarton,
        gwPerCarton: s.gwPerCarton,
        measPerCarton: s.measPerCarton,
      })
      const path = `packingLines.${lineIndex}.subLines.${idx}` as const
      if (s.cartonTo !== out.cartonTo)             setValue(`${path}.cartonTo`, out.cartonTo, { shouldDirty: false })
      if (s.totalPalletNw !== out.totalPalletNw)   setValue(`${path}.totalPalletNw`, out.totalPalletNw, { shouldDirty: false })
      if (s.totalPalletGw !== out.totalPalletGw)   setValue(`${path}.totalPalletGw`, out.totalPalletGw, { shouldDirty: false })
      if (s.totalPalletMeas !== out.totalPalletMeas) setValue(`${path}.totalPalletMeas`, out.totalPalletMeas, { shouldDirty: false })
    })
  }, [subLines, lineIndex, setValue])

  const [pendingDelete, setPendingDelete] = useState<number | null>(null)

  const handleAdd = () => {
    const nextSort = fields.length
    append({
      id: `new-${Date.now()}`,
      packingLineId: 'temp',
      sortOrder: nextSort,
      palletNo: `PAL${String(nextSort + 1).padStart(2, '0')}`,
      cartonFrom: 0,
      cartonTo: 0,
      cartonQty: 0,
      itemQtyPerCarton: 0,
      nwPerCarton: 0,
      gwPerCarton: 0,
      measPerCarton: 0,
      palletHeight: null,
      palletWidth: null,
      palletLength: null,
      totalPalletNw: 0,
      totalPalletGw: 0,
      totalPalletMeas: 0,
    })
  }

  return (
    <div className="border-t border-[var(--ghp-border)] pt-3">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="text-[var(--ghp-text-muted)]">
            <tr>
              <th className="px-2 py-1.5 text-left font-medium">{bi('palletNo')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('cartonFrom')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('cartonTo')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('cartonQty')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('itemQtyPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('nwPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('gwPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('measPerCarton')}</th>
              <th className="px-2 py-1.5 text-left font-medium">H</th>
              <th className="px-2 py-1.5 text-left font-medium">W</th>
              <th className="px-2 py-1.5 text-left font-medium">L</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('totalPalletNw')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('totalPalletGw')}</th>
              <th className="px-2 py-1.5 text-left font-medium">{bi('totalPalletMeas')}</th>
              <th className="px-2 py-1.5"></th>
            </tr>
          </thead>
          <tbody>
            {fields.map((f, idx) => (
              <tr key={f.id} className="border-t border-[var(--ghp-border)]">
                <td className="px-2 py-1"><Input className="h-8" disabled={readOnly} {...register(`packingLines.${lineIndex}.subLines.${idx}.palletNo`)} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.cartonFrom`} /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.cartonTo`} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.cartonQty`} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.itemQtyPerCarton`} /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.nwPerCarton`} step="0.01" /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.gwPerCarton`} step="0.01" /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.measPerCarton`} step="0.01" /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.palletHeight`} step="0.01" allowNull /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.palletWidth`} step="0.01" allowNull /></td>
                <td className="px-2 py-1"><NumInput disabled={readOnly} name={`packingLines.${lineIndex}.subLines.${idx}.palletLength`} step="0.01" allowNull /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.totalPalletNw`} /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.totalPalletGw`} /></td>
                <td className="px-2 py-1"><CalcWatch name={`packingLines.${lineIndex}.subLines.${idx}.totalPalletMeas`} /></td>
                <td className="px-2 py-1">
                  {!readOnly && (
                    <button
                      type="button"
                      className="text-[var(--ghp-text-muted)] hover:text-[var(--ghp-error)]"
                      onClick={() => setPendingDelete(idx)}
                      aria-label="delete pallet"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!readOnly && (
        <div className="pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={handleAdd}>
            <Plus size={14} /> {bi('addPallet')}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete pallet?"
        description="This pallet sub-line will be removed from the packing list."
        confirmText={`${L.delete.zh} / ${L.delete.en}`}
        cancelText={`${L.cancel.zh} / ${L.cancel.en}`}
        destructive
        onConfirm={() => { if (pendingDelete !== null) remove(pendingDelete); setPendingDelete(null) }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

function NumInput({ name, disabled, step, allowNull }: { name: string; disabled?: boolean; step?: string; allowNull?: boolean }) {
  const { register } = useFormContext<ShipmentFormValues>()
  return (
    <Input
      type="number"
      step={step}
      disabled={disabled}
      className="h-8 text-xs tabular-nums"
      {...register(name as never, {
        setValueAs: (v: string) => {
          if (v === '' || v == null) return allowNull ? null : 0
          return Number(v)
        },
      })}
    />
  )
}

function CalcWatch({ name }: { name: string }) {
  const { control } = useFormContext<ShipmentFormValues>()
  const v = useWatch({ control, name: name as never })
  return <CalculatedCell value={typeof v === 'number' ? v : null} className="h-8 text-xs" />
}
