import * as Dialog from '@radix-ui/react-dialog'
import { useNavigate } from 'react-router-dom'
import { useBcOrders } from '@/services/bcOrders'
import { useCreateShipment } from '@/services/shipments'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { L, bi } from '@/i18n/labels'
import { toast } from 'sonner'
import { useState } from 'react'

interface Props {
  open: boolean
  onClose: () => void
}

export function BcOrderPickerDialog({ open, onClose }: Props) {
  const { data: orders, isLoading, isError, refetch } = useBcOrders(open)
  const createMut = useCreateShipment()
  const navigate = useNavigate()
  const [creatingFor, setCreatingFor] = useState<string | null>(null)

  const handlePick = async (bcOrderNo: string) => {
    setCreatingFor(bcOrderNo)
    try {
      const created = await createMut.mutateAsync(bcOrderNo)
      onClose()
      navigate(`/shipments/${created.id}`)
    } catch (e) {
      toast.error(`${L.pickerError.zh} / ${L.pickerError.en}: ${(e as Error).message}`)
    } finally {
      setCreatingFor(null)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[680px] max-h-[80vh] bg-white rounded-lg shadow-xl flex flex-col">
          <div className="px-6 py-4 border-b border-[var(--ghp-border)]">
            <Dialog.Title className="text-base font-semibold">{bi('pickBcOrder')}</Dialog.Title>
          </div>
          <div className="flex-1 overflow-auto p-2">
            {isLoading && (
              <div className="space-y-2 p-4">
                {[0, 1, 2].map((i) => <div key={i} className="h-12 bg-[var(--ghp-row-hover)] rounded animate-pulse" />)}
                <p className="text-xs text-[var(--ghp-text-muted)] text-center mt-2">{bi('pickerLoading')}</p>
              </div>
            )}
            {isError && (
              <EmptyState
                title={`${L.pickerError.zh} / ${L.pickerError.en}`}
                action={<Button variant="secondary" onClick={() => refetch()}>{bi('retry')}</Button>}
              />
            )}
            {!isLoading && !isError && (orders?.length ?? 0) === 0 && (
              <EmptyState title={bi('bcOrderEmpty')} />
            )}
            {!isLoading && !isError && orders && orders.length > 0 && (
              <table className="w-full text-sm">
                <thead className="text-xs text-[var(--ghp-text-muted)]">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">{bi('bcSalesOrderNo')}</th>
                    <th className="px-3 py-2 text-left font-medium">Lines</th>
                    <th className="px-3 py-2 text-left font-medium">Total Qty</th>
                    <th className="px-3 py-2 text-left font-medium">{bi('shipTo')}</th>
                    <th className="px-3 py-2 text-right font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => {
                    const totalQty = o.lines.reduce((a, l) => a + l.outstandingQty, 0)
                    return (
                      <tr key={o.bcSalesOrderNo} className="border-t border-[var(--ghp-border)]">
                        <td className="px-3 py-2 font-medium tabular-nums">{o.bcSalesOrderNo}</td>
                        <td className="px-3 py-2 tabular-nums">{o.lines.length}</td>
                        <td className="px-3 py-2 tabular-nums">{totalQty.toLocaleString()}</td>
                        <td className="px-3 py-2 text-[var(--ghp-text-muted)]">{o.shipTo.company}</td>
                        <td className="px-3 py-2 text-right">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={creatingFor !== null}
                            onClick={() => handlePick(o.bcSalesOrderNo)}
                          >
                            {creatingFor === o.bcSalesOrderNo ? '…' : bi('createShipment')}
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
          <div className="px-6 py-3 border-t border-[var(--ghp-border)] flex justify-end">
            <Button variant="secondary" onClick={onClose}>{bi('cancel')}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
