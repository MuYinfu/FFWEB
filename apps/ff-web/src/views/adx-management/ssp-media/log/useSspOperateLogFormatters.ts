import type { SspOperateLogExtInfo, SspOperateLogItem } from '@/api/ssp';

const FIELD_ORDER = [
  'ssp_name',
  'company_name',
  // 'mid',
  // 'ssp_key',
  'access_status',
  'timeout_threshold',
  'billing_rule',
  'deduction_ratio',
  'deduction_time',
  // 'current_deduction_ratio',
  // 'current_deduction_time',
  // 'qps_limit',
];

const ALLOWED_FIELDS = new Set<string>(FIELD_ORDER);

const FIELD_LABELS: Record<string, string> = {
  ssp_name: 'SSP名称',
  company_name: '公司名称',
  // mid: '媒体号',
  // ssp_key: 'SSP_KEY',
  access_status: '接入状态',
  qps_limit: '接收请求QPS',
  timeout_threshold: '超时阈值',
  deduction_ratio: '扣费比例',
  deduction_time: '扣费时间',
  // current_deduction_ratio: '当前生效扣费比例',
  // current_deduction_time: '当前生效扣费时间',
  billing_rule: '计费规则',
};

const HIDDEN_FIELDS = new Set(['id']);

function isDisplayField(field: string): boolean {
  return ALLOWED_FIELDS.has(field) && !HIDDEN_FIELDS.has(field);
}

function isEmptyValue(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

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
  if (isEmptyValue(value)) {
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
    // case 'current_deduction_ratio':
    //   return `${value}%`;
    default:
      return String(value);
  }
}

function getFieldLabel(field: string): string {
  return FIELD_LABELS[field] || field;
}

function sortFields(fields: string[]): string[] {
  const orderMap = new Map(FIELD_ORDER.map((field, index) => [field, index]));
  return [...fields].sort((a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0));
}

function getDisplayFields(extInfo: SspOperateLogExtInfo, operateType: number): string[] {
  if (operateType === 1) {
    return sortFields(
      Object.keys(extInfo.after || {}).filter(isDisplayField)
    );
  }
  if (extInfo.change_fields?.length) {
    return sortFields(extInfo.change_fields.filter(isDisplayField));
  }
  return [];
}

export function formatOperateAction(operateType: number): string {
  if (operateType === 1) return '新建';
  if (operateType === 2) return '修改';
  if (operateType === 3) return '删除';
  return '-';
}

export function formatOperator(item: SspOperateLogItem): string {
  return item.operator_account || item.operator_email || '-';
}

export function formatOperateResult(item: SspOperateLogItem): string[] {
  const extInfo = item.ext_info;
  if (!extInfo) {
    return ['-'];
  }

  const fields = getDisplayFields(extInfo, item.operate_type);
  if (!fields.length) {
    return ['-'];
  }

  if (item.operate_type === 1) {
    return fields.map((field) => {
      const label = getFieldLabel(field);
      const value = formatFieldValue(field, extInfo.after?.[field]);
      return `${label}：${value}`;
    });
  }

  return fields.map((field) => {
    const label = getFieldLabel(field);
    const oldValue = formatFieldValue(field, extInfo.before?.[field]);
    const newValue = formatFieldValue(field, extInfo.after?.[field]);
    return `${label}：${oldValue} -> ${newValue}`;
  });
}
