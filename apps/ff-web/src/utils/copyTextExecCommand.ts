/**
 * 使用临时 textarea + document.execCommand('copy') 复制文本。
 * 适用于非安全上下文等 navigator.clipboard 不可用或易失败的场景。
 *
 * @returns 是否复制成功
 */
export function copyTextExecCommand(text: string): boolean {
  if (text === undefined || text === null) return false;
  const value = String(text);
  if (value === '') return false;

  const ta = document.createElement('textarea');
  ta.value = value;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.pointerEvents = 'none';
  ta.style.opacity = '0';
  ta.style.left = '-9999px';
  ta.style.top = '0';
  document.body.appendChild(ta);

  const selection = document.getSelection();
  const prevRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  ta.focus();
  ta.select();
  ta.setSelectionRange(0, value.length);

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(ta);
    if (prevRange && selection) {
      selection.removeAllRanges();
      selection.addRange(prevRange);
    }
  }
  return ok;
}
