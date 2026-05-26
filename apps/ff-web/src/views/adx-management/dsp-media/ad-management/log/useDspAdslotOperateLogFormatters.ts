import {
  createOperateLogFormatters,
  isOperateLogValueEqual,
} from '@/components/adx/operate-log/createOperateLogFormatters';
import type { OperateLogFormatters } from '@/components/adx/operate-log/types';
import type { SspOperateLogExtInfo, SspOperateLogItem } from '@/api/ssp';
import { buildDspTargetConfigNameMaps } from '@/views/adx-management/ssp-media/adslot-management/log/useSspAdslotOperateLogFormatters';
import type { DspListItem } from '@/api/dsp';
import type { DspAdslotListItem } from '@/api/dsp-adslot';
import { getAdSlotTypeName } from '@/constants/adSlotTypes';
import { getInteractionTypeName } from '@/constants/interactionTypes';
import { getMaterialTypeName } from '@/constants/materialTypes';
import {
  DEVICE_LIMIT_MODE_IMP,
  DEVICE_LIMIT_MODE_REQ,
  FREQ_CONTROL_SEGMENT,
  QPS_TIME_SEGMENT_SPLIT,
  RATE_LIMIT_TYPE_EXPOSURE,
  RATE_LIMIT_TYPE_QPS,
  RATE_LIMIT_TYPE_REQUEST_VOLUME,
} from '@/api/dsp-adslot';

const FIELD_ORDER = [
  'ad_slot_type',
  'dsp_name',
  'ad_id',
  'ad_slot_name',
  'app_id',
  'os',
  'material_types',
  'image_types',
  'video_types',
  'material_sizes',
  'video_duration',
  'interaction_types',
  'floor_price',
  'floor_price_type',
  'floor_price_segments',
  'request_time',
  'device_limit_enable',
  'device_limit_mode',
  'device_limit_value',
  'rate_limit_type',
  'request_volume_limit',
  'freq_control_type',
  'request_volume_segments',
  'qps_limit',
  'qps_time_segment_type',
  'qps_segments',
  'exposure_limit',
  'qps_peak_limit',
  'ad_config_status',
  'status',
] as const;

const FIELD_LABELS: Record<string, string> = {
  ad_slot_type: '广告位',
  dsp_name: 'DSP名称',
  ad_id: '广告位ID',
  ad_slot_name: '广告位名称',
  app_id: '应用编号',
  os: 'OS',
  material_types: '素材类型',
  image_types: '图片类型',
  video_types: '视频类型',
  material_sizes: '素材尺寸',
  video_duration: '视频时长',
  interaction_types: '交互类型',
  floor_price: '底价金额',
  floor_price_type: '底价设置',
  floor_price_segments: '时段',
  request_time: '请求时间',
  device_limit_enable: '设备频控',
  device_limit_mode: '设备频控模式',
  device_limit_value: '设备频控次数',
  rate_limit_type: '限流方式',
  qps_limit: 'QPS限额',
  qps_time_segment_type: '限流时段',
  qps_segments: 'QPS时段',
  request_volume_limit: '请求量级',
  freq_control_type: '频控方式',
  request_volume_segments: '请求量级时段',
  exposure_limit: '曝光量级',
  qps_peak_limit: 'QPS峰值',
  ad_config_status: '广告配置状态',
  status: '状态',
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
  if (
    requestTimeTouchedOnUpdate &&
    !nextChangeFields.includes(REQUEST_TIME)
  ) {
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

function resolveDspName(
  cid: unknown,
  dspNameByCid: Record<string, string>
): string | undefined {
  if (cid == null || cid === '') {
    return undefined;
  }
  const key = String(cid);
  return dspNameByCid[key] || key;
}

/** 由 cid 注入 dsp_name，修改 cid 时在变更项中展示 DSP 名称 */
function injectDspNameFields(
  item: SspOperateLogItem,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  changeFields: string[] | undefined,
  dspNameByCid: Record<string, string>
): string[] | undefined {
  const beforeName = resolveDspName(before.cid, dspNameByCid);
  const afterName = resolveDspName(after.cid, dspNameByCid);

  if (beforeName !== undefined) {
    before.dsp_name = beforeName;
  } else {
    delete before.dsp_name;
  }
  if (afterName !== undefined) {
    after.dsp_name = afterName;
  } else {
    delete after.dsp_name;
  }

  if (item.operate_type === 1) {
    return changeFields;
  }

  if (!changeFields?.includes('cid')) {
    return changeFields;
  }

  const nextChangeFields = changeFields.filter((field) => field !== 'cid');
  if (!nextChangeFields.includes('dsp_name')) {
    nextChangeFields.push('dsp_name');
  }
  return nextChangeFields;
}

/**
 * 请求量级时段：频控切离「时段控制」或限流方式切到请求量级且有时段配置时，
 * 确保 request_volume_segments 出现在变更项中。
 */
function injectRequestVolumeSegmentFields(
  item: SspOperateLogItem,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  changeFields: string[] | undefined
): string[] | undefined {
  if (item.operate_type !== 2 || !changeFields?.length) {
    return changeFields;
  }

  const nextChangeFields = [...changeFields];

  if (nextChangeFields.includes('freq_control_type')) {
    const beforeFreq = Number(before.freq_control_type);
    const afterFreq = Number(after.freq_control_type);
    const beforeSegments = parseSegmentArray(before.request_volume_segments) ?? [];

    const leavingSegmentControl =
      beforeFreq === FREQ_CONTROL_SEGMENT &&
      afterFreq !== FREQ_CONTROL_SEGMENT &&
      beforeSegments.length > 0;

    if (
      leavingSegmentControl &&
      !nextChangeFields.includes('request_volume_segments')
    ) {
      if (after.request_volume_segments === undefined) {
        after.request_volume_segments = [];
      }
      nextChangeFields.push('request_volume_segments');
    }
  }

  if (nextChangeFields.includes('rate_limit_type')) {
    const afterRate = Number(after.rate_limit_type);
    const afterFreq = Number(after.freq_control_type);
    const afterSegments = parseSegmentArray(after.request_volume_segments) ?? [];

    const enteringRequestVolumeWithSegments =
      afterRate === RATE_LIMIT_TYPE_REQUEST_VOLUME &&
      afterFreq === FREQ_CONTROL_SEGMENT &&
      afterSegments.length > 0;

    if (
      enteringRequestVolumeWithSegments &&
      !nextChangeFields.includes('request_volume_segments')
    ) {
      nextChangeFields.push('request_volume_segments');
    }
  }

  return nextChangeFields;
}

/**
 * 限流方式切离 QPS 或限流时段切为「不拆分」时，确保 qps_segments 出现在变更项中，
 * 以便展示各 QPS 时段被清空的明细行。
 */
function injectQpsSegmentFields(
  item: SspOperateLogItem,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  changeFields: string[] | undefined
): string[] | undefined {
  if (item.operate_type !== 2 || !changeFields?.length) {
    return changeFields;
  }

  const beforeSegments = parseSegmentArray(before.qps_segments) ?? [];
  if (beforeSegments.length === 0) {
    return changeFields;
  }

  const afterSegments = parseSegmentArray(after.qps_segments) ?? [];
  if (afterSegments.length > 0) {
    return changeFields;
  }

  const nextChangeFields = [...changeFields];

  const rateLimitChanged = nextChangeFields.includes('rate_limit_type');
  const leavingQps =
    rateLimitChanged &&
    Number(before.rate_limit_type) === RATE_LIMIT_TYPE_QPS &&
    Number(after.rate_limit_type) !== RATE_LIMIT_TYPE_QPS;

  const qpsTimeChanged = nextChangeFields.includes('qps_time_segment_type');
  const leavingQpsSplit =
    qpsTimeChanged &&
    Number(before.qps_time_segment_type) === QPS_TIME_SEGMENT_SPLIT &&
    Number(after.qps_time_segment_type) !== QPS_TIME_SEGMENT_SPLIT;

  if (
    (leavingQps || leavingQpsSplit) &&
    !nextChangeFields.includes('qps_segments')
  ) {
    if (after.qps_segments === undefined) {
      after.qps_segments = [];
    }
    nextChangeFields.push('qps_segments');
  }

  return nextChangeFields;
}

/** 合并 request_time、video_duration 等复合字段供展示 */
function patchExtInfo(
  item: SspOperateLogItem,
  dspNameByCid: Record<string, string>
): SspOperateLogExtInfo | undefined {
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
  changeFields = injectDspNameFields(
    item,
    before,
    after,
    changeFields,
    dspNameByCid
  );
  changeFields = injectRequestVolumeSegmentFields(
    item,
    before,
    after,
    changeFields
  );
  changeFields = injectQpsSegmentFields(item, before, after, changeFields);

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

export function buildDspAdslotOperateLogNameMaps(
  dspList: DspListItem[],
  dspAdslotList: DspAdslotListItem[] = []
): Record<string, string> {
  return buildDspTargetConfigNameMaps(dspList, dspAdslotList).dspNameByCid;
}

/** 修改时从 change_fields 中移除 before/after 完全相同的项 */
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

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined || value === '') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  return false;
}

/** 新建时判断字段是否有有效配置值 */
function isDspAdslotFieldSetOnCreate(
  field: string,
  value: unknown,
  after: Record<string, unknown>
): boolean {
  if (isEmptyValue(value)) {
    return false;
  }

  switch (field) {
    case REQUEST_TIME:
      return hasRequestTimeValue(
        after[REQUEST_START_TIME],
        after[REQUEST_END_TIME]
      );
    case 'dsp_name':
      return !isEmptyValue(value);
    case 'ad_config_status':
      return Number(value) !== 0;
    case 'device_limit_enable':
      return Number(value) === 1;
    case 'device_limit_mode':
    case 'device_limit_value':
      return Number(after.device_limit_enable) === 1 && !isEmptyValue(value);
    case 'rate_limit_type': {
      const type = Number(value);
      return (
        type === RATE_LIMIT_TYPE_QPS ||
        type === RATE_LIMIT_TYPE_REQUEST_VOLUME ||
        type === RATE_LIMIT_TYPE_EXPOSURE
      );
    }
    case 'qps_limit':
    case 'qps_time_segment_type':
    case 'qps_segments':
      return (
        Number(after.rate_limit_type) === RATE_LIMIT_TYPE_QPS &&
        !isEmptyValue(value)
      );
    case 'freq_control_type':
      return (
        Number(after.rate_limit_type) === RATE_LIMIT_TYPE_REQUEST_VOLUME &&
        !isEmptyValue(value)
      );
    case 'request_volume_limit':
      return (
        Number(after.rate_limit_type) === RATE_LIMIT_TYPE_REQUEST_VOLUME &&
        !isEmptyValue(value)
      );
    case 'request_volume_segments':
      return (
        Number(after.rate_limit_type) === RATE_LIMIT_TYPE_REQUEST_VOLUME &&
        Number(after.freq_control_type) === FREQ_CONTROL_SEGMENT &&
        (parseSegmentArray(value)?.length ?? 0) > 0
      );
    case 'exposure_limit':
    case 'qps_peak_limit':
      return (
        Number(after.rate_limit_type) === RATE_LIMIT_TYPE_EXPOSURE &&
        !isEmptyValue(value)
      );
    case 'floor_price':
      return after.floor_price_type === 'unified' && !isEmptyValue(value);
    case 'floor_price_segments':
      return (
        after.floor_price_type === 'segmented' &&
        (parseSegmentArray(value)?.length ?? 0) > 0
      );
    case 'image_types':
    case 'video_types':
      return Array.isArray(value) && value.length > 0;
    case 'video_duration':
      return !isEmptyValue(value);
    case 'app_id':
      return !isEmptyValue(value);
    default:
      return true;
  }
}

function formatStatus(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '关闭';
  if (num === 1) return '启用';
  return String(value);
}

function formatAdConfigStatus(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '未配置';
  if (num === 1) return '已配置';
  return String(value);
}

function formatFloorPriceType(value: unknown): string {
  if (value === 'unified') return '统一底价';
  if (value === 'segmented') return '分时段底价';
  return String(value);
}

function formatRateLimitType(value: unknown): string {
  const num = Number(value);
  if (num === RATE_LIMIT_TYPE_QPS) return '请求QPS';
  if (num === RATE_LIMIT_TYPE_REQUEST_VOLUME) return '请求量级';
  if (num === RATE_LIMIT_TYPE_EXPOSURE) return '曝光量级';
  return String(value);
}

function formatQpsTimeSegmentType(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '不拆分';
  if (num === QPS_TIME_SEGMENT_SPLIT) return '拆分';
  return String(value);
}

function formatFreqControlType(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '均匀放量';
  if (num === 1) return '优先放量';
  if (num === FREQ_CONTROL_SEGMENT) return '时段控制';
  return String(value);
}

function formatDeviceLimitEnable(value: unknown): string {
  const num = Number(value);
  if (num === 0) return '未启用';
  if (num === 1) return '启用';
  return String(value);
}

function formatDeviceLimitMode(value: unknown): string {
  if (value === DEVICE_LIMIT_MODE_REQ) return '请求频控';
  if (value === DEVICE_LIMIT_MODE_IMP) return '曝光频控';
  return isEmptyValue(value) ? '-' : String(value);
}

function formatArrayValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.length ? value.join('、') : '-';
  }
  return String(value);
}

function formatMaterialTypes(value: unknown): string {
  if (!Array.isArray(value) || !value.length) {
    return '-';
  }
  return value.map((item) => getMaterialTypeName(String(item))).join('、');
}

function formatInteractionTypes(value: unknown): string {
  if (!Array.isArray(value) || !value.length) {
    return '-';
  }
  return value.map((item) => getInteractionTypeName(Number(item))).join('、');
}

function formatRequestVolumeLimit(value: unknown): string {
  if (isEmptyValue(value)) return '-';
  return `${value}万次`;
}

function formatExposureLimit(value: unknown): string {
  if (isEmptyValue(value)) return '-';
  return `${value}次`;
}

function formatDeviceLimitValue(value: unknown): string {
  if (isEmptyValue(value)) return '-';
  return `${value}次/天`;
}

type HourSegment = {
  start_hour?: number;
  end_hour?: number;
  floor_price?: number;
  pct_qps?: number;
  pct_volume?: number;
};

function isValidHourSegment(seg: unknown): seg is HourSegment {
  return seg != null && typeof seg === 'object';
}

function parseSegmentArray(value: unknown): HourSegment[] | null {
  if (Array.isArray(value)) {
    return (value as unknown[]).filter(isValidHourSegment);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || trimmed === '[]' || trimmed === 'null') {
      return null;
    }
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed)
        ? (parsed as unknown[]).filter(isValidHourSegment)
        : null;
    } catch {
      return null;
    }
  }
  return null;
}

const SEGMENT_CHANGE_ARROW = ' --> ';
const QPS_SEGMENT_CHANGE_ARROW = ' -> ';

function formatFloorTimePeriod(seg: HourSegment | undefined): string {
  if (!seg || seg.start_hour == null || seg.end_hour == null) {
    return '-';
  }
  return `${seg.start_hour}点至${seg.end_hour}点`;
}

function formatFloorPrice(seg: HourSegment | undefined): string {
  if (!seg || seg.floor_price == null || seg.floor_price === undefined) {
    return '-';
  }
  return `${seg.floor_price}元/CPM`;
}

/** 单条底价时段变更：时段：旧 --> 新,底价金额：旧 --> 新 */
function isHourSegmentEqual(
  a: HourSegment | undefined,
  b: HourSegment | undefined
): boolean {
  return isOperateLogValueEqual(a, b);
}

function formatFloorPriceSegmentChangeLine(
  oldSeg: HourSegment | undefined,
  newSeg: HourSegment | undefined,
  isCreate: boolean
): string {
  const oldTime = isCreate ? '-' : formatFloorTimePeriod(oldSeg);
  const newTime = formatFloorTimePeriod(newSeg);
  const oldPrice = isCreate ? '-' : formatFloorPrice(oldSeg);
  const newPrice = formatFloorPrice(newSeg);

  return `时段： ${oldTime}${SEGMENT_CHANGE_ARROW}${newTime},底价金额： ${oldPrice}${SEGMENT_CHANGE_ARROW}${newPrice}`;
}

function formatFloorPriceSegmentsMultiline(
  operateType: number,
  before: unknown,
  after: unknown
): string[] {
  const isCreate = operateType === 1;
  const oldSegments = parseSegmentArray(before) ?? [];
  const newSegments = parseSegmentArray(after) ?? [];

  if (isCreate) {
    if (!newSegments.length) {
      return [];
    }
    return newSegments.map((seg) =>
      formatFloorPriceSegmentChangeLine(undefined, seg, true)
    );
  }

  if (!oldSegments.length && !newSegments.length) {
    return [];
  }

  const lineCount = Math.max(oldSegments.length, newSegments.length);
  return Array.from({ length: lineCount }, (_, index) => {
    const oldSeg = oldSegments[index];
    const newSeg = newSegments[index];
    if (isHourSegmentEqual(oldSeg, newSeg)) {
      return null;
    }
    return formatFloorPriceSegmentChangeLine(oldSeg, newSeg, false);
  }).filter((line): line is string => line != null);
}

function formatQpsPct(seg: HourSegment | undefined): string {
  if (!isValidHourSegment(seg) || seg.pct_qps == null) {
    return '-';
  }
  return `${seg.pct_qps}%请求QPS`;
}

function formatRequestVolumePct(seg: HourSegment | undefined): string {
  if (!isValidHourSegment(seg) || seg.pct_volume == null) {
    return '-';
  }
  return `${seg.pct_volume}%请求量级`;
}

/** 单条 QPS 限流时段变更：时段: 旧 -> 新,请求占比: 旧 -> 新 */
function formatQpsSegmentChangeLine(
  oldSeg: HourSegment | undefined,
  newSeg: HourSegment | undefined,
  isCreate: boolean
): string {
  const oldTime = isCreate ? '-' : formatFloorTimePeriod(oldSeg);
  const newTime = formatFloorTimePeriod(newSeg);
  const oldPct = isCreate ? '-' : formatQpsPct(oldSeg);
  const newPct = formatQpsPct(newSeg);
  return `时段: ${oldTime}${QPS_SEGMENT_CHANGE_ARROW}${newTime},请求占比: ${oldPct}${QPS_SEGMENT_CHANGE_ARROW}${newPct}`;
}

/** 单条请求量级时段变更 */
function formatRequestVolumeSegmentChangeLine(
  oldSeg: HourSegment | undefined,
  newSeg: HourSegment | undefined,
  isCreate: boolean
): string {
  const oldTime = isCreate ? '-' : formatFloorTimePeriod(oldSeg);
  const newTime = formatFloorTimePeriod(newSeg);
  const oldPct = isCreate ? '-' : formatRequestVolumePct(oldSeg);
  const newPct = formatRequestVolumePct(newSeg);
  return `时段: ${oldTime}${QPS_SEGMENT_CHANGE_ARROW}${newTime},请求占比: ${oldPct}${QPS_SEGMENT_CHANGE_ARROW}${newPct}`;
}

function formatQpsSegmentsMultiline(
  operateType: number,
  before: unknown,
  after: unknown
): string[] {
  const isCreate = operateType === 1;
  const oldSegments = parseSegmentArray(before) ?? [];
  const newSegments = parseSegmentArray(after) ?? [];

  if (isCreate) {
    if (!newSegments.length) {
      return [];
    }
    return newSegments.map((seg) =>
      formatQpsSegmentChangeLine(undefined, seg, true)
    );
  }

  if (!oldSegments.length && !newSegments.length) {
    return [];
  }

  const lineCount = Math.max(oldSegments.length, newSegments.length);
  return Array.from({ length: lineCount }, (_, index) => {
    const oldSeg = oldSegments[index];
    const newSeg = newSegments[index];
    if (isHourSegmentEqual(oldSeg, newSeg)) {
      return null;
    }
    return formatQpsSegmentChangeLine(oldSeg, newSeg, false);
  }).filter((line): line is string => line != null);
}

function formatRequestVolumeSegmentsMultiline(
  operateType: number,
  before: unknown,
  after: unknown
): string[] {
  const isCreate = operateType === 1;
  const oldSegments = parseSegmentArray(before) ?? [];
  const newSegments = parseSegmentArray(after) ?? [];

  if (isCreate) {
    if (!newSegments.length) {
      return [];
    }
    return newSegments.map((seg) =>
      formatRequestVolumeSegmentChangeLine(undefined, seg, true)
    );
  }

  if (!oldSegments.length && !newSegments.length) {
    return [];
  }

  const lineCount = Math.max(oldSegments.length, newSegments.length);
  return Array.from({ length: lineCount }, (_, index) => {
    const oldSeg = oldSegments[index];
    const newSeg = newSegments[index];
    if (isHourSegmentEqual(oldSeg, newSeg)) {
      return null;
    }
    return formatRequestVolumeSegmentChangeLine(oldSeg, newSeg, false);
  }).filter((line): line is string => line != null);
}

function formatFieldValue(field: string, value: unknown): string {
  if (isEmptyValue(value)) {
    return '-';
  }
  switch (field) {
    case 'ad_slot_type':
      return getAdSlotTypeName(String(value)) || String(value);
    case 'dsp_name':
      return String(value);
    case 'status':
      return formatStatus(value);
    case 'ad_config_status':
      return formatAdConfigStatus(value);
    case 'floor_price_type':
      return formatFloorPriceType(value);
    case 'rate_limit_type':
      return formatRateLimitType(value);
    case 'qps_time_segment_type':
      return formatQpsTimeSegmentType(value);
    case 'freq_control_type':
      return formatFreqControlType(value);
    case 'device_limit_enable':
      return formatDeviceLimitEnable(value);
    case 'device_limit_mode':
      return formatDeviceLimitMode(value);
    case 'device_limit_value':
      return formatDeviceLimitValue(value);
    case 'request_volume_limit':
      return formatRequestVolumeLimit(value);
    case 'exposure_limit':
      return formatExposureLimit(value);
    case 'material_types':
      return formatMaterialTypes(value);
    case 'image_types':
    case 'video_types':
    case 'material_sizes':
      return formatArrayValue(value);
    case 'interaction_types':
      return formatInteractionTypes(value);
    case 'floor_price':
      return `${value}元/CPM`;
    case 'floor_price_segments':
      return formatFloorPriceSegmentsMultiline(1, null, value).join('；');
    case 'qps_segments':
      return formatQpsSegmentsMultiline(1, null, value).join('；');
    case 'request_volume_segments':
      return formatRequestVolumeSegmentsMultiline(1, null, value).join('；');
    default:
      return String(value);
  }
}

export function createDspAdslotOperateLogFormatters(
  dspNameByCid: Record<string, string> = {}
): OperateLogFormatters {
  const baseFormatters = createOperateLogFormatters({
    fieldOrder: FIELD_ORDER,
    fieldLabels: FIELD_LABELS,
    skipUnchangedOnUpdate: true,
    skipEmptyOnCreate: true,
    isFieldSetOnCreate: isDspAdslotFieldSetOnCreate,
    hiddenFields: [
      'id',
      'cid',
      'version',
      REQUEST_START_TIME,
      REQUEST_END_TIME,
      VIDEO_DURATION_MIN,
      VIDEO_DURATION_MAX,
    ],
    formatFieldValue,
    formatMultilineField: ({ field, operateType, before, after }) => {
      if (field === 'floor_price_segments') {
        return formatFloorPriceSegmentsMultiline(operateType, before, after);
      }
      if (field === 'qps_segments') {
        return formatQpsSegmentsMultiline(operateType, before, after);
      }
      if (field === 'request_volume_segments') {
        return formatRequestVolumeSegmentsMultiline(operateType, before, after);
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
        ext_info: patchExtInfo(item, dspNameByCid),
      }),
  };
}
