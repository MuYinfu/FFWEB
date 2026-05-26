import { createOperateLogFormatters } from '@/components/adx/operate-log/createOperateLogFormatters';

const FIELD_ORDER = [
  'ssp_name',
  'company_name',
  'access_status',
  'timeout_threshold',
  'billing_rule',
  'deduction_ratio',
  'deduction_time',
] as const;

const FIELD_LABELS: Record<string, string> = {
  ssp_name: 'SSP名称',
  company_name: '公司名称',
  access_status: '接入状态',
  qps_limit: '接收请求QPS',
  timeout_threshold: '超时阈值',
  deduction_ratio: '扣费比例',
  deduction_time: '扣费时间',
  billing_rule: '计费规则',
};

function formatAccessStatus(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '已下线';
  if (num === 1) return '已上线';
  return String(value);
}

function formatBillingRule(value: unknown): string {
  const num = Number(value);
  if (num === 1) return '最高价计费';
  if (num === 2) return '次高价计费';
  return String(value);
}

function formatFieldValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  switch (field) {
    case 'access_status':
      return formatAccessStatus(value);
    case 'billing_rule':
      return formatBillingRule(value);
    case 'timeout_threshold':
      return `${value}ms`;
    case 'deduction_ratio':
      return `${value}%`;
    default:
      return String(value);
  }
}

export const {
  formatOperateAction,
  formatOperator,
  formatOperateResult,
} = createOperateLogFormatters({
  fieldOrder: FIELD_ORDER,
  fieldLabels: FIELD_LABELS,
  hiddenFields: ['id'],
  skipEmptyOnCreate: true,
  formatFieldValue,
});
