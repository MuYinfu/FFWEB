import type { AdSlotListItem } from '@/api/adslot';

export interface TieredDeductionRange {
  min_bid: number;
  max_bid: number;
  ratio: number;
}

export interface CurrentDeductionDisplay {
  text: string;
  isTiered: boolean;
  tieredRanges: TieredDeductionRange[];
}

/** 广告位是否已有生效的当前扣费配置 */
function hasAdslotCurrentDeduction(row: AdSlotListItem): boolean {
  return Boolean(row.current_deduction_time);
}

export function formatTieredRangeLine(range: TieredDeductionRange): string {
  return `出价范围：${range.min_bid} 至 ${range.max_bid} 扣费比例：${range.ratio}%`;
}

export function getCurrentDeductionDisplay(
  row: AdSlotListItem,
  sspCurrentDeductionRatio?: number
): CurrentDeductionDisplay {
  if (hasAdslotCurrentDeduction(row)) {
    if (row.current_deduction_type === 'tiered') {
      const ranges = row.current_tiered_deduction || [];
      return {
        text: '阶梯扣费',
        isTiered: true,
        tieredRanges: ranges,
      };
    }

    const ratio = row.current_deduction_ratio ?? sspCurrentDeductionRatio;
    return {
      text: ratio != null ? `${ratio}%` : '-',
      isTiered: false,
      tieredRanges: [],
    };
  }

  return {
    text: sspCurrentDeductionRatio != null ? `${sspCurrentDeductionRatio}%` : '-',
    isTiered: false,
    tieredRanges: [],
  };
}
