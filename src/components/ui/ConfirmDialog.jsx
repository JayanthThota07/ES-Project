import Button from "./Button";
import Modal, { ModalClose } from "./Modal";

/**
 * Controlled confirmation dialog used before destructive actions.
 * `trigger` is rendered as the element that opens the dialog.
 */
export default function ConfirmDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} trigger={trigger} title={title} description={description}>
      <div className="mt-6 flex justify-end gap-2">
        <ModalClose asChild>
          <Button variant="ghost">Cancel</Button>
        </ModalClose>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm();
            onOpenChange(false);
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
