import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '@/components/ui/button'

interface Props {
  open: boolean
  title: string
  description?: string
  confirmText: string
  cancelText: string
  onConfirm: () => void
  onCancel: () => void
  destructive?: boolean
}

export function ConfirmDialog({ open, title, description, confirmText, cancelText, onConfirm, onCancel, destructive }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[420px] bg-white rounded-lg p-6 shadow-xl">
          <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
          {description && <Dialog.Description className="text-sm text-[var(--ghp-text-muted)] mt-2">{description}</Dialog.Description>}
          <div className="flex justify-end gap-2 mt-5">
            <Button variant="secondary" onClick={onCancel}>{cancelText}</Button>
            <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>{confirmText}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
