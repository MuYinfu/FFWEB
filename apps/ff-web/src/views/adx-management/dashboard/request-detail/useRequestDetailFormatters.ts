/**
 * 请求明细页通用格式化函数与时间工具（SSP / DSP 共用）
 */

// 小时选项（0-24）
export const hourOptions = Array.from({ length: 25 }, (_, i) => ({
  label: String(i).padStart(2, '0'),
  value: String(i).padStart(2, '0'),
}));

export function getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

export function toNumber(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const num = parseInt(value, 10);
  return isNaN(num) ? undefined : num;
}

/** 将 HH 格式的时间转换为时间戳（秒级，支持 00-24） */
export function timeToTimestamp(timeStr: string, dateStr: string | null): number | undefined {
  if (!timeStr || !dateStr) return undefined;
  try {
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    if (timeStr === '24') {
      const nextDay = new Date(`${year}-${month}-${day}`);
      nextDay.setDate(nextDay.getDate() + 1);
      nextDay.setHours(0, 0, 0, 0);
      return Math.floor(nextDay.getTime() / 1000);
    }
    const timeFormatted = timeStr.length === 2 ? `${timeStr}:00:00` : timeStr;
    const date = new Date(`${year}-${month}-${day} ${timeFormatted}`);
    return Math.floor(date.getTime() / 1000);
  } catch {
    return undefined;
  }
}

// 表格列格式化
export function fmtDate(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) return '/';
  const dateStr = String(cellValue);
  if (dateStr.length === 8) {
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
  }
  return cellValue;
}

export function fmtId(_row: unknown, _col: unknown, cellValue: number | string | undefined) {
  if (cellValue == null || cellValue === '') return '/';
  return String(cellValue);
}

export function fmtInt(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) return '/';
  return Intl.NumberFormat().format(cellValue);
}

export function fmtPct(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) return '/';
  return `${(cellValue * 100).toFixed(2)}%`;
}

export function fmtCurrency(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) return '/';
  return `¥ ${Number(cellValue).toFixed(2)}`;
}

/** 平均出价（分转元） */
export function fmtPrice(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) return '/';
  return `¥ ${(Number(cellValue) / 100).toFixed(2)}`;
}

/** 平均延迟（毫秒） */
export function fmtLatency(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) return '/';
  return `${Number(cellValue).toFixed(2)}`;
}

export function fmtTime(_row: unknown, _col: unknown, cellValue: string | undefined) {
  if (cellValue == null || cellValue === '') return '/';
  const match = String(cellValue).match(/^(\d{2}):\d{2}:\d{2}$/);
  if (match) return `${parseInt(match[1], 10)}时`;
  return cellValue;
}
