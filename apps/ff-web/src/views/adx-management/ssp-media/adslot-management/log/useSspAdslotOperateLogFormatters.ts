import type { SspOperateLogExtInfo, SspOperateLogItem } from '@/api/ssp';
import { getAdSlotTypeName } from '@/constants/adSlotTypes';
import { formatTieredRangeLine } from '../useCurrentDeductionRatio';

const FIELD_ORDER = [
  'ad_slot_type',
  'ad_slot_name',
  'os',
  'slot_attr',
  'status',
  'material_types',
  'image_types',
  'video_types',
  'material_sizes',
  'video_duration_min',
  'video_duration_max',
  'deduction_type',
  'deduction_ratio',
  'deduction_tiered_ranges',
  'deduction_time',
  'interaction_types',
  'request_dsp_type',
  'dsp_target_configs',
  'request_start_time',
  'request_end_time',
  'ad_config_status',
];

const ALLOWED_FIELDS = new Set<string>(FIELD_ORDER);

const FIELD_LABELS: Record<string, string> = {
  ad_slot_type: '广告位',
  ad_slot_name: '广告位名称',
  os: 'OS',
  slot_attr: '属性',
  status: '状态',
  material_types: '素材类型',
  image_types: '图片类型',
  video_types: '视频类型',
  material_sizes: '素材尺寸',
  video_duration_min: '视频时长最小值',
  video_duration_max: '视频时长最大值',
  deduction_type: '扣费方式',
  deduction_ratio: '扣费比例',
  deduction_tiered_ranges: '阶梯扣费',
  deduction_time: '扣费时间',
  interaction_types: '交互类型',
  request_dsp_type: '请求DSP类型',
  dsp_target_configs: 'DSP定向配置',
  request_start_time: '接收请求开始时间',
  request_end_time: '接收请求结束时间',
  ad_config_status: '广告配置状态',
};

function isDisplayField(field: string): boolean {
  return ALLOWED_FIELDS.has(field);
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined || value === '') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  return false;
}

function formatStatus(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '关闭';
  if (num === 1) return '启用';
  return String(value);
}

function formatSlotAttr(value: unknown): string {
  const num = Number(value);
  if (num === 1) return '正式';
  if (num === 2) return '测试';
  return '-';
}

function formatDeductionType(value: unknown): string {
  if (isEmptyValue(value) || value === 'delete') {
    return '-';
  }
  if (value === 'unified') return '统一扣费';
  if (value === 'tiered') return '阶梯扣费';
  return String(value);
}

function formatRequestDspType(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '全部请求';
  if (num === 1) return '定向请求';
  return String(value);
}

function formatAdConfigStatus(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '未配置';
  if (num === 1) return '已配置';
  return String(value);
}

function formatArrayValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.length ? value.join('、') : '-';
  }
  return String(value);
}

function formatTieredRanges(value: unknown): string {
  if (!Array.isArray(value) || !value.length) {
    return '-';
  }
  return value
    .map((item) => formatTieredRangeLine(item as { min_bid: number; max_bid: number; ratio: number }))
    .join('；');
}

function formatDspTargetConfigs(value: unknown): string {
  if (!Array.isArray(value) || !value.length) {
    return '-';
  }
  return value
    .map((item: any) => {
      const cid = item?.cid || '-';
      const adId = item?.ad_id || '-';
      const ratio = item?.traffic_ratio != null ? `${item.traffic_ratio}%` : '-';
      return `${cid}/${adId}(${ratio})`;
    })
    .join('；');
}

function formatFieldValue(field: string, value: unknown): string {
  if (isEmptyValue(value)) {
    return '-';
  }
  switch (field) {
    case 'ad_slot_type':
      return getAdSlotTypeName(String(value)) || String(value);
    case 'status':
      return formatStatus(value);
    case 'slot_attr':
      return formatSlotAttr(value);
    case 'deduction_type':
      return formatDeductionType(value);
    case 'deduction_ratio':
      return `${value}%`;
    case 'deduction_tiered_ranges':
      return formatTieredRanges(value);
    case 'request_dsp_type':
      return formatRequestDspType(value);
    case 'ad_config_status':
      return formatAdConfigStatus(value);
    case 'dsp_target_configs':
      return formatDspTargetConfigs(value);
    case 'material_types':
    case 'image_types':
    case 'video_types':
    case 'material_sizes':
    case 'interaction_types':
      return formatArrayValue(value);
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
