// What the confirmation window shows. main.js (confirm.js) puts it in the address of the page,
// so it is there from the first frame. The values are only text: React escapes them.

export interface ConfirmRequest {
  message: string;
  detail: string;
  confirmLabel: string;
  cancelLabel: string;
  /** warning: a destructive action, the confirm button is red. question: a normal one */
  type: 'warning' | 'question';
}

export function readConfirmRequest(): ConfirmRequest {
  const params = new URLSearchParams(window.location.search);
  return {
    message: params.get('message') ?? '',
    detail: params.get('detail') ?? '',
    confirmLabel: params.get('confirmLabel') ?? 'OK',
    cancelLabel: params.get('cancelLabel') ?? 'Cancel',
    type: params.get('type') === 'question' ? 'question' : 'warning',
  };
}
