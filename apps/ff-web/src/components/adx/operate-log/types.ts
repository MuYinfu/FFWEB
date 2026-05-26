import type { SspOperateLogItem } from '@/api/ssp';

export interface OperateLogFetchResult {
  breadcrumbTitle: string;
  list: SspOperateLogItem[];
}

export interface OperateLogFormatters {
  formatOperateAction: (operateType: number) => string;
  formatOperator: (item: SspOperateLogItem) => string;
  formatOperateResult: (item: SspOperateLogItem) => string[];
}
