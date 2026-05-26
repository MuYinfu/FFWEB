import type { SspOperateLogExtInfo, SspOperateLogItem } from '@/api/ssp';
import type { OperateLogFormatters } from './types';

export interface OperateLogMultilineFieldContext {
  field: string;
  label: string;
  operateType: number;
  before: unknown;
  after: unknown;
  beforeRecord: Record<string, unknown>;
  afterRecord: Record<string, unknown>;
}

export interface OperateLogFormatterConfig {
  fieldOrder: readonly string[];
  fieldLabels: Record<string, string>;
  hiddenFields?: readonly string[];
  formatFieldValue: (field: string, value: unknown) => string;
  /** 修改时跳过 before/after 原始值相同的字段 */
  skipUnchangedOnUpdate?: boolean;
  /** 新建时仅展示有值的字段 */
  skipEmptyOnCreate?: boolean;
  /** 判断新建时字段是否有有效值 */
  isFieldSetOnCreate?: (
    field: string,
    value: unknown,
    after: Record<string, unknown>
  ) => boolean;
  /** 多行展示字段；返回非 null 时覆盖默认单行展示 */
  formatMultilineField?: (
    context: OperateLogMultilineFieldContext
  ) => string[] | null;
}

function isEmptyRawValue(value: unknown): boolean {
  return normalizeValueForCompare(value) === null;
}

function normalizeValueForCompare(value: unknown): unknown {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || trimmed === '[]' || trimmed === 'null') {
      return null;
    }
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        return normalizeValueForCompare(JSON.parse(trimmed));
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }
  if (Array.isArray(value)) {
    return value.map(normalizeValueForCompare);
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = normalizeValueForCompare(record[key]);
    }
    return sorted;
  }
  return value;
}

export function isOperateLogValueEqual(a: unknown, b: unknown): boolean {
  return (
    JSON.stringify(normalizeValueForCompare(a)) ===
    JSON.stringify(normalizeValueForCompare(b))
  );
}

export function createOperateLogFormatters(
  config: OperateLogFormatterConfig
): OperateLogFormatters {
  const allowedFields = new Set(config.fieldOrder);
  const hiddenFields = new Set(config.hiddenFields ?? []);

  function isDisplayField(field: string): boolean {
    return allowedFields.has(field) && !hiddenFields.has(field);
  }

  function getFieldLabel(field: string): string {
    return config.fieldLabels[field] || field;
  }

  function sortFields(fields: string[]): string[] {
    const orderMap = new Map(
      config.fieldOrder.map((field, index) => [field, index])
    );
    return [...fields].sort(
      (a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0)
    );
  }

  function getDisplayFields(
    extInfo: SspOperateLogExtInfo,
    operateType: number
  ): string[] {
    if (operateType === 1) {
      const after = extInfo.after || {};
      let fields = sortFields(
        Object.keys(after).filter(isDisplayField)
      );
      if (config.skipEmptyOnCreate) {
        const isSet =
          config.isFieldSetOnCreate ??
          ((_field, value) => !isEmptyRawValue(value));
        fields = fields.filter((field) => isSet(field, after[field], after));
      }
      return fields;
    }
    if (extInfo.change_fields?.length) {
      let fields = sortFields(extInfo.change_fields.filter(isDisplayField));
      if (config.skipUnchangedOnUpdate) {
        fields = fields.filter(
          (field) =>
            !isOperateLogValueEqual(
              extInfo.before?.[field],
              extInfo.after?.[field]
            )
        );
      }
      return fields;
    }
    return [];
  }

  function formatOperateAction(operateType: number): string {
    if (operateType === 1) return '新建';
    if (operateType === 2) return '修改';
    if (operateType === 3) return '删除';
    return '-';
  }

  function formatOperator(item: SspOperateLogItem): string {
    return item.operator_account || item.operator_email || '-';
  }

  function formatOperateResult(item: SspOperateLogItem): string[] {
    const extInfo = item.ext_info;
    if (!extInfo) {
      return ['-'];
    }

    const fields = getDisplayFields(extInfo, item.operate_type);
    if (!fields.length) {
      return ['-'];
    }

    const lines: string[] = [];

    for (const field of fields) {
      const label = getFieldLabel(field);
      const multiline = config.formatMultilineField?.({
        field,
        label,
        operateType: item.operate_type,
        before: extInfo.before?.[field],
        after: extInfo.after?.[field],
        beforeRecord: extInfo.before || {},
        afterRecord: extInfo.after || {},
      });

      if (multiline != null) {
        if (multiline.length > 0) {
          lines.push(...multiline);
        }
        continue;
      }

      if (item.operate_type === 1) {
        const value = config.formatFieldValue(field, extInfo.after?.[field]);
        if (config.skipEmptyOnCreate && value === '-') {
          continue;
        }
        lines.push(`${label}：${value}`);
        continue;
      }

      const oldValue = config.formatFieldValue(field, extInfo.before?.[field]);
      const newValue = config.formatFieldValue(field, extInfo.after?.[field]);
      if (config.skipUnchangedOnUpdate && oldValue === newValue) {
        continue;
      }
      lines.push(`${label}：${oldValue} -> ${newValue}`);
    }

    return lines;
  }

  return {
    formatOperateAction,
    formatOperator,
    formatOperateResult,
  };
}
