import {
  createOperateLogFormatters,
  isOperateLogValueEqual,
} from '@/components/adx/operate-log/createOperateLogFormatters';
import type { OperateLogFormatters } from '@/components/adx/operate-log/types';
import type { SspOperateLogExtInfo, SspOperateLogItem } from '@/api/ssp';
import type { DspListItem } from '@/api/dsp';
import type { DspAdslotListItem } from '@/api/dsp-adslot';
import type { SspListItem } from '@/api/ssp';
import { getAdSlotTypeName } from '@/constants/adSlotTypes';
import { getInteractionTypeName } from '@/constants/interactionTypes';
import { getMaterialTypeName } from '@/constants/materialTypes';

const FIELD_ORDER = [
  'ad_slot_type',
  'ssp_id',
  'ad_slot_name',
  'os',
  'material_types',
  'image_types',
  'video_types',
  'material_sizes',
  'video_duration',
  'deduction_type',
  'deduction_ratio',
  'deduction_tiered_ranges',
  'deduction_time',
  'interaction_types',
  'request_dsp_type',
  'dsp_target_configs',
  'request_time',
  'ad_config_status',
  'slot_attr',
  'status',
] as const;

const FIELD_LABELS: Record<string, string> = {
  ad_slot_type: '广告位',
  ssp_id: 'SSP名称',
  ad_slot_name: '广告位名称',
  os: 'OS',
  slot_attr: '属性',
  status: '状态',
  material_types: '素材类型',
  image_types: '图片类型',
  video_types: '视频类型',
  material_sizes: '素材尺寸',
  video_duration: '视频时长',
  deduction_type: '扣费方式',
  deduction_ratio: '扣费比例',
  deduction_tiered_ranges: '阶梯扣费',
  deduction_time: '扣费时间',
  interaction_types: '交互类型',
  request_dsp_type: '请求DSP类型',
  dsp_target_configs: 'DSP定向配置',
  request_time: '接收请求时间',
  ad_config_status: '广告配置状态',
};

const REQUEST_START_TIME = 'request_start_time';
const REQUEST_END_TIME = 'request_end_time';
const REQUEST_TIME = 'request_time';
const VIDEO_DURATION_MIN = 'video_duration_min';
const VIDEO_DURATION_MAX = 'video_duration_max';
const VIDEO_DURATION = 'video_duration';

function hasRequestTimeValue(start: unknown, end: unknown): boolean {
  return !isEmptyValue(start) || !isEmptyValue(end);
}

function formatRequestTimeRange(start: unknown, end: unknown): string {
  if (!hasRequestTimeValue(start, end)) {
    return '-';
  }
  const startStr = isEmptyValue(start) ? '-' : String(start);
  const endStr = isEmptyValue(end) ? '-' : String(end);
  return `${startStr} - ${endStr}`;
}

function hasVideoDurationValue(min: unknown, max: unknown): boolean {
  return !isEmptyValue(min) || !isEmptyValue(max);
}

function formatVideoDuration(min: unknown, max: unknown): string {
  if (!hasVideoDurationValue(min, max)) {
    return '-';
  }
  if (!isEmptyValue(min) && !isEmptyValue(max)) {
    return `${min}秒至${max}秒`;
  }
  if (!isEmptyValue(min)) {
    return `${min}秒`;
  }
  return `${max}秒`;
}

export interface DspTargetConfigNameMaps {
  dspNameByCid: Record<string, string>;
  adSlotNameByPair: Record<string, string>;
}

export interface SspAdslotOperateLogNameMaps extends DspTargetConfigNameMaps {
  sspNameById: Record<string, string>;
}

export function getDspTargetConfigPairKey(cid: string, adId: string): string {
  return `${cid}_${adId}`;
}

export function buildDspTargetConfigNameMaps(
  dspList: DspListItem[],
  dspAdslotList: DspAdslotListItem[]
): DspTargetConfigNameMaps {
  const dspNameByCid: Record<string, string> = {};
  const adSlotNameByPair: Record<string, string> = {};

  dspList.forEach((dsp) => {
    if (dsp.cid) {
      dspNameByCid[String(dsp.cid)] = dsp.dsp_name;
    }
  });

  dspAdslotList.forEach((slot) => {
    const cid = String(slot.cid || '');
    const adId = String(slot.ad_id || '');
    if (!cid || !adId) {
      return;
    }
    adSlotNameByPair[getDspTargetConfigPairKey(cid, adId)] = slot.ad_slot_name;
    if (!dspNameByCid[cid] && slot.dsp_name) {
      dspNameByCid[cid] = slot.dsp_name;
    }
  });

  return { dspNameByCid, adSlotNameByPair };
}

export function buildSspNameByIdMap(sspList: SspListItem[]): Record<string, string> {
  const sspNameById: Record<string, string> = {};
  sspList.forEach((ssp) => {
    if (ssp.id != null && ssp.ssp_name) {
      sspNameById[String(ssp.id)] = ssp.ssp_name;
    }
  });
  return sspNameById;
}

export function buildSspAdslotOperateLogNameMaps(
  dspList: DspListItem[],
  dspAdslotList: DspAdslotListItem[],
  sspList: SspListItem[]
): SspAdslotOperateLogNameMaps {
  return {
    ...buildDspTargetConfigNameMaps(dspList, dspAdslotList),
    sspNameById: buildSspNameByIdMap(sspList),
  };
}

const EMPTY_SSP_ADSLOT_OPERATE_LOG_NAME_MAPS: SspAdslotOperateLogNameMaps = {
  dspNameByCid: {},
  adSlotNameByPair: {},
  sspNameById: {},
};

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

function formatInteractionTypes(value: unknown): string {
  if (!Array.isArray(value) || !value.length) {
    return '-';
  }
  return value
    .map((item) => getInteractionTypeName(Number(item)))
    .join('、');
}

function formatMaterialTypes(value: unknown): string {
  if (!Array.isArray(value) || !value.length) {
    return '-';
  }
  return value
    .map((item) => getMaterialTypeName(String(item)))
    .join('、');
}

type TieredDeductionRange = {
  min_bid: number;
  max_bid: number;
  ratio: number;
};

function parseTieredRanges(value: unknown): TieredDeductionRange[] {
  const items = parseJsonArray(value);
  if (!items?.length) {
    return [];
  }
  return items
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const range = item as Record<string, unknown>;
      const minBid = Number(range.min_bid);
      const maxBid = Number(range.max_bid);
      const ratio = Number(range.ratio);
      if (
        Number.isNaN(minBid) ||
        Number.isNaN(maxBid) ||
        Number.isNaN(ratio)
      ) {
        return null;
      }
      return { min_bid: minBid, max_bid: maxBid, ratio };
    })
    .filter((range): range is TieredDeductionRange => range !== null);
}

function formatTieredBidRange(range: TieredDeductionRange | undefined): string {
  if (!range) {
    return '-';
  }
  return `${range.min_bid}元至${range.max_bid}元`;
}

function formatTieredRatioValue(ratio: unknown): string {
  if (isEmptyValue(ratio)) {
    return '-';
  }
  return `${ratio}%`;
}

function formatTieredRangeSummary(range: TieredDeductionRange): string {
  return `出价范围：${formatTieredBidRange(range)}，扣费比例：${formatTieredRatioValue(range.ratio)}`;
}

function formatTieredRanges(value: unknown): string {
  const ranges = parseTieredRanges(value);
  if (!ranges.length) {
    return '-';
  }
  return ranges.map(formatTieredRangeSummary).join('；');
}

function formatTieredRangesMultiline(
  operateType: number,
  before: unknown,
  after: unknown,
  beforeRecord: Record<string, unknown>
): string[] {
  const oldRanges = parseTieredRanges(before);
  const newRanges = parseTieredRanges(after);

  if (!oldRanges.length && !newRanges.length) {
    return [];
  }

  if (operateType === 1) {
    return newRanges.map(formatTieredRangeSummary);
  }

  const lineCount = Math.max(oldRanges.length, newRanges.length);

  const fallbackOldRatio =
    beforeRecord.deduction_type === 'unified' &&
    !isEmptyValue(beforeRecord.deduction_ratio)
      ? beforeRecord.deduction_ratio
      : null;

  const result: string[] = [];
  for (let i = 0; i < lineCount; i++) {
    const oldRange = oldRanges[i];
    const newRange = newRanges[i];
    const oldBid = formatTieredBidRange(oldRange);
    const newBid = formatTieredBidRange(newRange);

    let oldRatio = '-';
    if (oldRange) {
      oldRatio = formatTieredRatioValue(oldRange.ratio);
    } else if (fallbackOldRatio != null && newRange) {
      oldRatio = formatTieredRatioValue(fallbackOldRatio);
    }

    const newRatio = newRange ? formatTieredRatioValue(newRange.ratio) : '-';
    result.push(
      `出价范围：${oldBid} -> ${newBid}，扣费比例：${oldRatio} -> ${newRatio}`
    );
  }

  return result;
}

/** 日志里部分字段（如 dsp_target_configs）存的是 JSON 字符串而非数组 */
function parseJsonArray(value: unknown): unknown[] | null {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || trimmed === '[]' || trimmed === 'null') {
      return null;
    }
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

function mergeRequestTimeFields(
  item: SspOperateLogItem,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  changeFields: string[] | undefined
): string[] | undefined {
  const shouldMerge =
    item.operate_type === 1 ||
    (item.operate_type === 2 &&
      (changeFields?.includes(REQUEST_START_TIME) ||
        changeFields?.includes(REQUEST_END_TIME)));

  if (!shouldMerge) {
    return changeFields;
  }

  if (hasRequestTimeValue(before[REQUEST_START_TIME], before[REQUEST_END_TIME])) {
    before[REQUEST_TIME] = formatRequestTimeRange(
      before[REQUEST_START_TIME],
      before[REQUEST_END_TIME]
    );
  } else {
    delete before[REQUEST_TIME];
  }

  const afterHasRequestTime = hasRequestTimeValue(
    after[REQUEST_START_TIME],
    after[REQUEST_END_TIME]
  );
  const requestTimeTouchedOnUpdate =
    item.operate_type === 2 &&
    (changeFields?.includes(REQUEST_START_TIME) ||
      changeFields?.includes(REQUEST_END_TIME));

  if (afterHasRequestTime) {
    after[REQUEST_TIME] = formatRequestTimeRange(
      after[REQUEST_START_TIME],
      after[REQUEST_END_TIME]
    );
  } else if (
    requestTimeTouchedOnUpdate &&
    hasRequestTimeValue(before[REQUEST_START_TIME], before[REQUEST_END_TIME])
  ) {
    after[REQUEST_TIME] = formatRequestTimeRange(
      after[REQUEST_START_TIME],
      after[REQUEST_END_TIME]
    );
  } else {
    delete after[REQUEST_TIME];
  }

  delete before[REQUEST_START_TIME];
  delete before[REQUEST_END_TIME];
  delete after[REQUEST_START_TIME];
  delete after[REQUEST_END_TIME];

  if (item.operate_type === 1) {
    return changeFields;
  }

  const nextChangeFields = (changeFields ?? []).filter(
    (field) => field !== REQUEST_START_TIME && field !== REQUEST_END_TIME
  );
  if (requestTimeTouchedOnUpdate && !nextChangeFields.includes(REQUEST_TIME)) {
    nextChangeFields.push(REQUEST_TIME);
  }
  return nextChangeFields;
}

function mergeVideoDurationFields(
  item: SspOperateLogItem,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  changeFields: string[] | undefined
): string[] | undefined {
  const shouldMerge =
    item.operate_type === 1 ||
    (item.operate_type === 2 &&
      (changeFields?.includes(VIDEO_DURATION_MIN) ||
        changeFields?.includes(VIDEO_DURATION_MAX)));

  if (!shouldMerge) {
    return changeFields;
  }

  if (hasVideoDurationValue(before[VIDEO_DURATION_MIN], before[VIDEO_DURATION_MAX])) {
    before[VIDEO_DURATION] = formatVideoDuration(
      before[VIDEO_DURATION_MIN],
      before[VIDEO_DURATION_MAX]
    );
  } else {
    delete before[VIDEO_DURATION];
  }

  const afterHasVideoDuration = hasVideoDurationValue(
    after[VIDEO_DURATION_MIN],
    after[VIDEO_DURATION_MAX]
  );
  const videoDurationTouchedOnUpdate =
    item.operate_type === 2 &&
    (changeFields?.includes(VIDEO_DURATION_MIN) ||
      changeFields?.includes(VIDEO_DURATION_MAX));

  if (afterHasVideoDuration) {
    after[VIDEO_DURATION] = formatVideoDuration(
      after[VIDEO_DURATION_MIN],
      after[VIDEO_DURATION_MAX]
    );
  } else if (
    videoDurationTouchedOnUpdate &&
    hasVideoDurationValue(before[VIDEO_DURATION_MIN], before[VIDEO_DURATION_MAX])
  ) {
    after[VIDEO_DURATION] = formatVideoDuration(
      after[VIDEO_DURATION_MIN],
      after[VIDEO_DURATION_MAX]
    );
  } else {
    delete after[VIDEO_DURATION];
  }

  delete before[VIDEO_DURATION_MIN];
  delete before[VIDEO_DURATION_MAX];
  delete after[VIDEO_DURATION_MIN];
  delete after[VIDEO_DURATION_MAX];

  if (item.operate_type === 1) {
    return changeFields;
  }

  const nextChangeFields = (changeFields ?? []).filter(
    (field) =>
      field !== VIDEO_DURATION_MIN && field !== VIDEO_DURATION_MAX
  );
  if (
    videoDurationTouchedOnUpdate &&
    !nextChangeFields.includes(VIDEO_DURATION)
  ) {
    nextChangeFields.push(VIDEO_DURATION);
  }
  return nextChangeFields;
}

/** 阶梯扣费变更时，扣费比例已体现在各档出价行，不再单独展示 deduction_ratio */
function mergeDeductionFields(
  after: Record<string, unknown>,
  changeFields: string[] | undefined
): string[] | undefined {
  if (
    !changeFields?.includes('deduction_tiered_ranges') ||
    !changeFields.includes('deduction_ratio') ||
    after.deduction_type !== 'tiered'
  ) {
    return changeFields;
  }

  return changeFields.filter((field) => field !== 'deduction_ratio');
}

function filterUnchangedChangeFields(
  extInfo: SspOperateLogExtInfo,
  operateType: number
): SspOperateLogExtInfo {
  if (operateType !== 2 || !extInfo.change_fields?.length) {
    return extInfo;
  }

  const before = extInfo.before || {};
  const after = extInfo.after || {};
  const changeFields = extInfo.change_fields.filter(
    (field) => !isOperateLogValueEqual(before[field], after[field])
  );

  return {
    ...extInfo,
    change_fields: changeFields,
  };
}

function patchExtInfo(item: SspOperateLogItem): SspOperateLogExtInfo | undefined {
  const extInfo = item.ext_info;
  if (!extInfo) {
    return undefined;
  }

  const before = { ...(extInfo.before || {}) };
  const after = { ...(extInfo.after || {}) };
  let changeFields = extInfo.change_fields
    ? [...extInfo.change_fields]
    : undefined;

  changeFields = mergeRequestTimeFields(item, before, after, changeFields);
  changeFields = mergeVideoDurationFields(item, before, after, changeFields);
  changeFields = mergeDeductionFields(after, changeFields);

  return filterUnchangedChangeFields(
    {
      ...extInfo,
      before,
      after,
      change_fields: changeFields ?? extInfo.change_fields ?? [],
    },
    item.operate_type
  );
}

/** 新建时判断字段是否有有效配置值 */
function isSspAdslotFieldSetOnCreate(
  field: string,
  value: unknown,
  after: Record<string, unknown>
): boolean {
  if (isEmptyValue(value)) {
    return false;
  }

  switch (field) {
    case 'ad_config_status':
      return Number(value) !== 0;
    case 'deduction_type':
      return value !== 'delete';
    case 'deduction_ratio':
      return after.deduction_type === 'unified';
    case 'deduction_tiered_ranges': {
      const ranges = Array.isArray(value) ? value : parseJsonArray(value);
      return after.deduction_type === 'tiered' && (ranges?.length ?? 0) > 0;
    }
    case 'deduction_time':
      return (
        after.deduction_type === 'unified' || after.deduction_type === 'tiered'
      );
    case 'image_types':
    case 'video_types':
    case 'material_sizes':
    case 'material_types':
    case 'interaction_types':
      return Array.isArray(value) && value.length > 0;
    case 'dsp_target_configs': {
      const configs = parseJsonArray(value);
      return Number(after.request_dsp_type) === 1 && (configs?.length ?? 0) > 0;
    }
    case REQUEST_TIME:
      return !isEmptyValue(value) && value !== '-';
    case VIDEO_DURATION:
      return !isEmptyValue(value) && value !== '-';
    default:
      return true;
  }
}

function formatStringList(value: unknown): string {
  if (!Array.isArray(value) || !value.length) {
    return '-';
  }
  return value.map((item) => String(item)).join('、');
}

function formatSspId(
  value: unknown,
  sspNameById: Record<string, string>
): string {
  if (isEmptyValue(value)) {
    return '-';
  }
  const id = String(value);
  return sspNameById[id] || id;
}

export function createSspAdslotOperateLogFormatters(
  nameMaps: SspAdslotOperateLogNameMaps = EMPTY_SSP_ADSLOT_OPERATE_LOG_NAME_MAPS
): OperateLogFormatters {
  function formatDspPairDisplay(cid: string, adId: string): string {
    const dspName = nameMaps.dspNameByCid[cid] || '-';
    const adSlotName =
      nameMaps.adSlotNameByPair[getDspTargetConfigPairKey(cid, adId)] || '-';
    return `${dspName}(${cid})/${adSlotName}(${adId})`;
  }

  function formatDspTargetConfigItem(item: unknown): string {
    if (typeof item === 'string') {
      const raw = item;
      try {
        item = JSON.parse(raw);
      } catch {
        return raw;
      }
    }
    if (!item || typeof item !== 'object') {
      return '-';
    }
    const config = item as Record<string, unknown>;
    const cid =
      config.cid != null && config.cid !== '' ? String(config.cid) : '-';
    const adId =
      config.ad_id != null && config.ad_id !== '' ? String(config.ad_id) : '-';
    const ratio =
      config.traffic_ratio != null ? `${config.traffic_ratio}%` : '-';

    const bundle =
      config.bundle && typeof config.bundle === 'object'
        ? (config.bundle as Record<string, unknown>)
        : null;
    const bundleAllow = formatStringList(bundle?.allow);
    const bundleDeny = formatStringList(bundle?.deny);

    const installApps =
      config.install_apps && typeof config.install_apps === 'object'
        ? formatStringList(
            (config.install_apps as Record<string, unknown>).allow
          )
        : '-';

    const dspDisplay =
      cid !== '-' && adId !== '-'
        ? formatDspPairDisplay(cid, adId)
        : `${cid}/${adId}`;

    return [
      `DSP：${dspDisplay}`,
      `占比：${ratio}`,
      `流量定向：${bundleAllow}`,
      `排除：${bundleDeny}`,
      `应用定向：${installApps}`,
    ].join('，');
  }

  function getDspTargetConfigLines(value: unknown): string[] {
    const configs = parseJsonArray(value);
    if (!configs?.length) {
      return ['-'];
    }
    return configs.map(formatDspTargetConfigItem);
  }

  function formatDspTargetConfigs(value: unknown): string {
    return getDspTargetConfigLines(value).join('；');
  }

  function formatDspTargetConfigsMultiline(
    label: string,
    operateType: number,
    before: unknown,
    after: unknown
  ): string[] | null {
    if (operateType === 1) {
      const lines = getDspTargetConfigLines(after);
      if (lines.length === 1 && lines[0] === '-') {
        return null;
      }
      return [label + '：', ...lines];
    }

    const oldLines = getDspTargetConfigLines(before);
    const newLines = getDspTargetConfigLines(after);
    const lineCount = Math.max(oldLines.length, newLines.length);
    const result: string[] = [label + '：'];

    for (let i = 0; i < lineCount; i++) {
      const oldLine = oldLines[i] ?? '-';
      const newLine = newLines[i] ?? '-';
      result.push(`${oldLine} -> ${newLine}`);
    }

    return result;
  }

  function formatFieldValue(field: string, value: unknown): string {
    if (isEmptyValue(value)) {
      return '-';
    }
    switch (field) {
      case 'ad_slot_type':
        return getAdSlotTypeName(String(value)) || String(value);
      case 'ssp_id':
        return formatSspId(value, nameMaps.sspNameById);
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
        return formatMaterialTypes(value);
      case 'image_types':
      case 'video_types':
      case 'material_sizes':
        return formatArrayValue(value);
      case 'interaction_types':
        return formatInteractionTypes(value);
      default:
        return String(value);
    }
  }

  const baseFormatters = createOperateLogFormatters({
    fieldOrder: FIELD_ORDER,
    fieldLabels: FIELD_LABELS,
    skipEmptyOnCreate: true,
    isFieldSetOnCreate: isSspAdslotFieldSetOnCreate,
    hiddenFields: [
      REQUEST_START_TIME,
      REQUEST_END_TIME,
      VIDEO_DURATION_MIN,
      VIDEO_DURATION_MAX,
    ],
    formatFieldValue,
    formatMultilineField: ({
      field,
      label,
      operateType,
      before,
      after,
      beforeRecord,
    }) => {
      if (field === 'deduction_tiered_ranges') {
        return formatTieredRangesMultiline(
          operateType,
          before,
          after,
          beforeRecord
        );
      }
      if (field === 'dsp_target_configs') {
        return formatDspTargetConfigsMultiline(label, operateType, before, after);
      }
      return null;
    },
  });

  return {
    formatOperateAction: baseFormatters.formatOperateAction,
    formatOperator: baseFormatters.formatOperator,
    formatOperateResult: (item: SspOperateLogItem) =>
      baseFormatters.formatOperateResult({
        ...item,
        ext_info: patchExtInfo(item),
      }),
  };
}
