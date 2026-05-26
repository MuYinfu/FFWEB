import { createOperateLogFormatters } from '@/components/adx/operate-log/createOperateLogFormatters';

const FIELD_ORDER = [
  'dsp_name',
  'company_name',
  'request_url',
  'split_os_m_cid',
  'm_cid',
  'm_cid_ios',
  'm_cid_android',
  'need_split_media',
  'auth_params',
  'timeout_threshold',
  'billing_rule',
  'access_status',
  // 'qps_limit',
] as const;

const FIELD_LABELS: Record<string, string> = {
  dsp_name: 'DSP名称',
  company_name: '公司名称',
  request_url: '请求地址',
  split_os_m_cid: '媒体ID',
  m_cid: '媒体ID',
  m_cid_ios: 'iOS媒体ID',
  m_cid_android: 'Android媒体ID',
  need_split_media: '拆分媒体投放',
  auth_params: '鉴权参数',
  timeout_threshold: '超时阈值',
  billing_rule: '计费规则',
  access_status: '接入状态',
  // qps_limit: 'QPS限额',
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

function formatSplitOsMCid(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '不拆分OS';
  if (num === 1) return '拆分OS';
  return String(value);
}

function formatNeedSplitMedia(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '否';
  if (num === 1) return '是';
  return String(value);
}

function isEmptyValue(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

/** 新建时判断字段是否有有效配置值 */
function isDspFieldSetOnCreate(
  field: string,
  value: unknown,
  after: Record<string, unknown>
): boolean {
  if (isEmptyValue(value)) {
    return false;
  }
  switch (field) {
    case 'm_cid':
      return Number(after.split_os_m_cid) === 0;
    case 'm_cid_ios':
    case 'm_cid_android':
      return Number(after.split_os_m_cid) === 1;
    default:
      return true;
  }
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
    case 'split_os_m_cid':
      return formatSplitOsMCid(value);
    case 'need_split_media':
      return formatNeedSplitMedia(value);
    case 'timeout_threshold':
      return `${value}ms`;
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
  hiddenFields: ['id', 'cid', 'dsp_key'],
  skipEmptyOnCreate: true,
  isFieldSetOnCreate: isDspFieldSetOnCreate,
  formatFieldValue,
});
