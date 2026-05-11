<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    :size="860"
    @close="handleClose"
  >
    <el-scrollbar height="calc(100vh - 120px)">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="ad-slot-form"
      >
        <!-- 基础字段 -->
        <el-form-item label="广告位" prop="ad_slot_type" required>
          <el-select
            v-model="formData.ad_slot_type"
            placeholder="请选择广告位类型"
            style="width: 100%"
            :disabled="isManageMode"
            @change="handleAdSlotTypeChange"
          >
            <el-option
              v-for="type in AD_SLOT_TYPES"
              :key="type.value"
              :label="type.name"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="SSP名称" prop="ssp_id" required>
          <el-select
            v-model="formData.ssp_id"
            placeholder="请选择SSP"
            style="width: 100%"
            :disabled="isManageMode"
            filterable
            @change="handleSspChange"
          >
            <el-option
              v-for="ssp in props.sspList"
              :key="ssp.id"
              :label="ssp.ssp_name"
              :value="ssp.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="OS" prop="os" required>
          <el-select
            v-model="formData.os"
            placeholder="请选择OS"
            style="width: 100%"
            :disabled="isManageMode"
            @change="handleOsChange"
          >
            <el-option label="android" value="android" />
            <el-option label="iOS" value="iOS" />
          </el-select>
        </el-form-item>

        <!-- 根据广告位类型动态显示字段 -->
        <SspMaterialConfigForm
          v-if="formData.ad_slot_type"
          ref="materialConfigFormRef"
          v-model="formData.material_config"
          :ad-slot-type="formData.ad_slot_type"
          :is-edit-mode="isManageMode"
        />

        <!-- 扣费比例：统一扣费 / 阶梯扣费 二选一 -->
        <el-form-item label="扣费方式">
          <div class="deduction-ratio-wrap">
            <el-checkbox-group
              :model-value="deductionTypeSelection"
              class="deduction-type-radio"
              @change="handleDeductionTypeSelectionChange"
            >
              <el-checkbox label="unified">统一扣费</el-checkbox>
              <el-checkbox label="tiered">阶梯扣费</el-checkbox>
            </el-checkbox-group>
          </div>
        </el-form-item>
        <template v-if="formData.deduction_type === 'unified'">
          <el-form-item label="扣费比例" prop="deduction_ratio">
            <el-input
              v-model="formData.deduction_ratio"
              placeholder="请输入扣费比例"
              :maxlength="4"
              clearable
              @input="handleDeductionInput"
            >
              <template #append>%</template>
            </el-input>
          </el-form-item>
        </template>
        <!-- 阶梯扣费：出价范围 + 扣费比例，可增删行 -->
        <template v-if="formData.deduction_type === 'tiered'">
          <el-form-item label="出价范围" style="margin-bottom: 18px;">
            <div v-for="(range, index) in formData.tiered_deduction_ranges" :key="index" class="tiered-range-row">
              <div class="tiered-range-line">
                <div class="tiered-range-fields">
                  <el-input
                    v-model="range.min_bid"
                    placeholder="最低出价"
                    class="bid-input"
                    @input="(v: string) => handleTieredBidInput(v, index, 'min')"
                    @blur="formatTieredBid(index, 'min')"
                  >
                    <template #append>元</template>
                  </el-input>
                  <span class="tiered-sep">至</span>
                  <el-input
                    v-model="range.max_bid"
                    placeholder="最高出价"
                    class="bid-input"
                    @input="(v: string) => handleTieredBidInput(v, index, 'max')"
                    @blur="formatTieredBid(index, 'max')"
                  >
                    <template #append>元</template>
                  </el-input>
                  <el-input
                    v-model="range.ratio"
                    placeholder="扣费比例"
                    class="ratio-input"
                    maxlength="4"
                    @input="(v: string) => handleTieredRatioInput(v, index)"
                  >
                    <template #append>%</template>
                  </el-input>
                </div>
                <div class="tiered-actions">
                  <el-button
                    v-if="formData.tiered_deduction_ranges.length > 1"
                    type="danger"
                    circle
                    @click="removeTieredRange(index)"
                  >
                    <el-icon><Minus /></el-icon>
                  </el-button>
                  <el-button
                    type="primary"
                    circle
                    @click="addTieredRange"
                  >
                    <el-icon><Plus /></el-icon>
                  </el-button>
                </div>
              </div>
              <div
                class="tiered-error"
              >{{ tieredDeductionErrors[index] }}</div>
            </div>
          </el-form-item>
        </template>

        <!-- 扣费时间 -->
        <el-form-item v-if="formData.deduction_type === 'unified' || formData.deduction_type === 'tiered'" label="扣费时间" prop="deduction_time">
          <el-date-picker
            v-model="formData.deduction_time"
            type="datetime"
            placeholder="请选择开始时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:ss"
            :disabled-date="disabledDate"
            :disabled-time="disabledTime"
            style="width: 100%"
          />
        </el-form-item>

        <!-- 交互类型 -->
        <el-form-item label="交互类型" prop="interaction_types" required>
          <el-checkbox-group v-model="formData.interaction_types">
            <el-checkbox
              v-for="item in INTERACTION_TYPES"
              :key="item.value"
              :label="item.value"
            >
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <!-- 广告位名称 -->
        <el-form-item label="广告位名称" prop="ad_slot_name" required>
          <el-input
            v-model="formData.ad_slot_name"
            placeholder="请输入广告位名称"
            :maxlength="50"
            show-word-limit
            clearable
            @blur="handleAdSlotNameBlur"
          />
        </el-form-item>
      </el-form>
    </el-scrollbar>

    <template #footer>
      <div style="display: flex; justify-content: flex-end; gap: 12px">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed, nextTick } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { createAdSlot, updateAdSlot, getAdSlotById, checkAdSlotNameExists, type CreateAdSlotRequest, type AdSlotListItem, type SspMaterialConfig } from '@/api/adslot';
import { type SspListItem } from '@/api/ssp';
import { DEDUCTION_RATIO_MAX, DEDUCTION_RATIO_MIN } from '@/config/deductionRatioBounds';
import { AD_SLOT_TYPES } from '@/constants/adSlotTypes';
import { INTERACTION_TYPES } from '@/constants/interactionTypes';
import SspMaterialConfigForm from './SspMaterialConfigForm.vue';
import { useSspAdSlotConfig } from './composables/useAdSlotConfig';
import { IMAGE_MATERIAL_TYPE_VALUES, VIDEO_MATERIAL_TYPE_VALUES } from '@/constants/materialTypes';
import { Plus, Minus } from '@element-plus/icons-vue';
import { authManager } from '@/utils/auth';

// Props
interface Props {
  modelValue: boolean;
  type?: 'create' | 'manage'; // 创建或管理模式
  adSlotData?: AdSlotListItem | null; // 管理模式下的广告位数据
  sspList?: SspListItem[]; // SSP列表（从父组件传入）
}

const props = withDefaults(defineProps<Props>(), {
  type: 'create',
  adSlotData: null,
  sspList: () => [],
});

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  success: [];
}>();

// 表单引用
const formRef = ref<FormInstance>();
const materialConfigFormRef = ref<InstanceType<typeof SspMaterialConfigForm>>();

// 提交状态
const submitting = ref(false);


// 计算属性：是否为管理模式
const isManageMode = computed(() => props.type === 'manage');

// 计算属性：抽屉标题
const drawerTitle = computed(() => {
  return isManageMode.value ? '配置管理' : '广告位新建';
});

// 阶梯扣费单行：出价范围 [min_bid, max_bid] + 扣费比例
export interface TieredDeductionRange {
  min_bid: string;
  max_bid: string;
  ratio: string;
}

interface DeductionFieldSnapshot {
  deduction_type: 'unified' | 'tiered' | 'delete' | undefined;
  deduction_time: string | undefined;
  deduction_ratio: number | null;
  deduction_tiered_ranges: Array<{ min_bid: number; max_bid: number; ratio: number }>;
}

// 表单数据
const formData = reactive<{
  ad_slot_type: string;
  ssp_id: number | undefined;
  os: string;
  material_config: SspMaterialConfig | null;
  deduction_type: 'unified' | 'tiered' | 'delete' | undefined;
  deduction_ratio: string | number | undefined;
  tiered_deduction_ranges: TieredDeductionRange[];
  deduction_time: string | undefined;
  interaction_types: number[];
  ad_slot_name: string;
}>({
  ad_slot_type: '',
  ssp_id: undefined,
  os: '',
  material_config: null,
  deduction_type: 'delete',
  deduction_ratio: undefined,
  tiered_deduction_ranges: [{ min_bid: '', max_bid: '', ratio: '' }],
  deduction_time: undefined,
  interaction_types: [],
  ad_slot_name: '',
});

const normalizeTieredRanges = (ranges: TieredDeductionRange[]) => {
  return ranges
    .filter((r) => r.min_bid !== '' && r.max_bid !== '' && r.ratio !== '')
    .map((r) => ({
      min_bid: parseFloat(Number(r.min_bid).toFixed(2)),
      max_bid: parseFloat(Number(r.max_bid).toFixed(2)),
      ratio: parseInt(r.ratio, 10),
    }))
    .sort((a, b) => (a.min_bid - b.min_bid) || (a.max_bid - b.max_bid) || (a.ratio - b.ratio));
};

const getCurrentDeductionSnapshot = (): DeductionFieldSnapshot => {
  return {
    deduction_type: formData.deduction_type ?? undefined,
    deduction_time: formData.deduction_time || '',
    deduction_ratio: formData.deduction_type === 'unified' && formData.deduction_ratio !== '' && formData.deduction_ratio != null
      ? Number(formData.deduction_ratio)
      : null,
    deduction_tiered_ranges: formData.deduction_type === 'tiered' ? normalizeTieredRanges(formData.tiered_deduction_ranges) : [],
  };
};

const isDeductionSnapshotEqual = (a: DeductionFieldSnapshot, b: DeductionFieldSnapshot) => {
  if (a.deduction_type !== b.deduction_type) return false;
  if (a.deduction_time !== b.deduction_time) return false;
  if (a.deduction_ratio !== b.deduction_ratio) return false;
  return JSON.stringify(a.deduction_tiered_ranges) === JSON.stringify(b.deduction_tiered_ranges);
};

const originalManageDeductionSnapshot = ref<DeductionFieldSnapshot | null>(null);
const originalManageDetail = ref<any>(null);
const isManageDeductionChanged = computed(() => {
  if (!isManageMode.value || !originalManageDeductionSnapshot.value) return true;
  return !isDeductionSnapshotEqual(getCurrentDeductionSnapshot(), originalManageDeductionSnapshot.value);
});

const DEFAULT_INTERACTION_TYPES_BY_OS: Record<string, number[]> = {
  android: [1, 2, 3, 5, 6, 7, 9],
  iOS: [1, 2, 4, 7, 8],
};

const applyDefaultInteractionTypesByOs = () => {
  if (isManageMode.value) return;
  const defaultValues = DEFAULT_INTERACTION_TYPES_BY_OS[formData.os];
  formData.interaction_types = defaultValues ? [...defaultValues] : [];
};

// 将 SspMaterialConfig 转换为打平的字段
const convertMaterialConfigToFlat = (config: SspMaterialConfig | null) => {
  if (!config) {
    return {
      material_types: [],
      image_types: [],
      video_types: [],
      material_sizes: [],
      custom_material_sizes: '',
      video_duration_min: undefined,
      video_duration_max: undefined,
    };
  }
  
  let materialSizes = [...(config.material_sizes || [])];
  let customMaterialSizes = config.custom_material_sizes || '';
  
  // 如果 material_sizes 包含'其他'，需要处理
  if (materialSizes.includes('其他')) {
    // 如果 custom_material_sizes 有值，将其合并到 material_sizes 中
    if (customMaterialSizes) {
      // 解析 custom_material_sizes（用逗号分隔）
      const customSizeArray = customMaterialSizes
        .split(',')
        .map(s => s.trim())
        .filter(s => s);
      
      // 合并到 material_sizes 中
      customSizeArray.forEach(size => {
        if (!materialSizes.includes(size)) {
          materialSizes.push(size);
        }
      });
    }
    
    // 清空 custom_material_sizes（因为已经合并到 material_sizes 中了，或者没有自定义尺寸）
    customMaterialSizes = '';
  }
  
  // 无论什么情况，都移除'其他'选项，确保发送给后端的 material_sizes 不包含'其他'
  materialSizes = materialSizes.filter(size => size !== '其他');
  
  return {
    material_types: config.material_types || [],
    image_types: config.image_types || [],
    video_types: config.video_types || [],
    material_sizes: materialSizes,
    custom_material_sizes: customMaterialSizes,
    video_duration_min: config.video_duration_min,
    video_duration_max: config.video_duration_max,
  };
};

// 将打平的字段转换为 SspMaterialConfig，并处理自定义尺寸的回显
const convertFlatToMaterialConfig = (data: any, adSlotType?: string): SspMaterialConfig | null => {
  if (!data.material_types || data.material_types.length === 0) return null;
  
  const config: SspMaterialConfig = {
    material_types: data.material_types || [],
    image_types: data.image_types || [],
    video_types: data.video_types || [],
    material_sizes: data.material_sizes || [],
    custom_material_sizes: data.custom_material_sizes || '',
    video_duration_min: data.video_duration_min,
    video_duration_max: data.video_duration_max,
  };
  
  // 如果有广告位类型，处理后端返回的 material_sizes，将不在预定义选项中的尺寸提取到 custom_material_sizes
  if (adSlotType && config.material_sizes && config.material_sizes.length > 0) {
    const adSlotConfig = useSspAdSlotConfig(adSlotType);
    
    // 判断是否有图片类型的素材
    const hasImage = config.material_types?.some((t: string) =>
      IMAGE_MATERIAL_TYPE_VALUES.includes(t as any)
    );
    // 判断是否有视频类型的素材
    const hasVideo = config.material_types?.some((t: string) =>
      VIDEO_MATERIAL_TYPE_VALUES.includes(t as any)
    );
    
    // 收集所有预定义尺寸选项（图片和视频的合并）
    const allPredefinedSizes: string[] = [];
    if (hasImage) {
      // 信息流需要根据素材类型动态获取尺寸
      if (adSlotType === 'feed' && adSlotConfig.getImageSizes) {
        const imageSizes = adSlotConfig.getImageSizes(config.material_types || []);
        imageSizes.forEach(size => {
          if (size !== '其他' && !allPredefinedSizes.includes(size)) {
            allPredefinedSizes.push(size);
          }
        });
      } else if (adSlotConfig.imageSizes) {
        adSlotConfig.imageSizes.forEach(size => {
          if (size !== '其他' && !allPredefinedSizes.includes(size)) {
            allPredefinedSizes.push(size);
          }
        });
      }
    }
    if (hasVideo && adSlotConfig.videoSizes) {
      adSlotConfig.videoSizes.forEach(size => {
        if (!allPredefinedSizes.includes(size)) {
          allPredefinedSizes.push(size);
        }
      });
    }
    
    // 检查 material_sizes 中是否有不在预定义选项中的尺寸
    const customSizes: string[] = [];
    const standardSizes: string[] = [];
    
    config.material_sizes.forEach((size: string) => {
      if (size === '其他') {
        // 保留'其他'选项
        standardSizes.push(size);
      } else if (allPredefinedSizes.length > 0 && allPredefinedSizes.includes(size)) {
        // 在预定义选项中的尺寸
        standardSizes.push(size);
      } else {
        // 不在预定义选项中的尺寸，提取到 custom_material_sizes
        customSizes.push(size);
      }
    });
    
    // 如果有自定义尺寸，需要确保选中'其他'，并将这些尺寸放入 custom_material_sizes
    if (customSizes.length > 0) {
      if (!standardSizes.includes('其他')) {
        standardSizes.push('其他');
      }
      config.custom_material_sizes = customSizes.join(',');
    } else if (!standardSizes.includes('其他')) {
      // 如果没有自定义尺寸且不包含'其他'，使用后端返回的 custom_material_sizes（如果有的话）
      // 如果后端返回的 custom_material_sizes 有值，说明之前有自定义尺寸，需要保留'其他'
      if (config.custom_material_sizes && config.custom_material_sizes.trim()) {
        standardSizes.push('其他');
      } else {
        config.custom_material_sizes = '';
      }
    }
    
    config.material_sizes = standardSizes;
  }
  
  return config;
};

// 自定义验证器：扣费比例（配置区间内整数，仅统一扣费时校验）
const validateDeductionRatio = (_rule: any, value: any, callback: any) => {
  if (formData.deduction_type !== 'unified') {
    callback();
    return;
  }
  if (value === '' || value === undefined || value === null) {
    callback(new Error('请输入扣费比例'));
    return;
  }
  const numValue = Number(value);
  if (
    isNaN(numValue)
    || numValue < DEDUCTION_RATIO_MIN
    || numValue > DEDUCTION_RATIO_MAX
    || !Number.isInteger(numValue)
  ) {
    callback(new Error(`请输入${DEDUCTION_RATIO_MIN}到${DEDUCTION_RATIO_MAX}之间的整数`));
  } else {
    callback();
  }
};

const deductionTypeSelection = computed<Array<'unified' | 'tiered'>>(() => {
  if (formData.deduction_type === 'unified' || formData.deduction_type === 'tiered') {
    return [formData.deduction_type];
  }
  return [];
});

const handleDeductionTypeSelectionChange = (values: Array<'unified' | 'tiered'>) => {
  const nextType = values.at(-1);
  formData.deduction_type = nextType ?? 'delete';
};

// 处理扣费比例输入（只允许配置区间内整数）
const handleDeductionInput = (value: string) => {
  const cleanedValue = value.replace(/[^\d-]/g, '');
  const normalizedValue = `${cleanedValue.startsWith('-') ? '-' : ''}${cleanedValue.replace(/-/g, '')}`;

  if (!normalizedValue) {
    formData.deduction_ratio = undefined;
    return;
  }

  if (normalizedValue === '-') {
    formData.deduction_ratio = normalizedValue;
    return;
  }

  const numericValue = Number(normalizedValue);
  if (Number.isNaN(numericValue)) return;

  const boundedValue = Math.min(DEDUCTION_RATIO_MAX, Math.max(DEDUCTION_RATIO_MIN, numericValue));
  const nextValue = String(boundedValue);
  if (nextValue !== value) {
    formData.deduction_ratio = nextValue;
  }
};

// 阶梯扣费：增加一行
const addTieredRange = () => {
  formData.tiered_deduction_ranges.push({ min_bid: '', max_bid: '', ratio: '' });
};

// 阶梯扣费：删除一行
const removeTieredRange = (index: number) => {
  if (formData.tiered_deduction_ranges.length <= 1) return;
  formData.tiered_deduction_ranges.splice(index, 1);
};

// 出价输入：仅允许数字与一位小数点，0-100，保留两位小数（blur 时格式化）
const handleTieredBidInput = (value: string, index: number, field: 'min' | 'max') => {
  let v = value.replace(/[^\d.]/g, '');
  const parts = v.split('.');
  if (parts.length > 2) v = parts[0] + '.' + parts.slice(1).join('');
  else if (parts.length === 2 && parts[1].length > 2) v = parts[0] + '.' + parts[1].slice(0, 2);
  const num = parseFloat(v);
  if (!Number.isNaN(num) && num > 100) v = '100';
  if (field === 'min') formData.tiered_deduction_ranges[index].min_bid = v;
  else formData.tiered_deduction_ranges[index].max_bid = v;
};

// 出价失焦：格式化为两位小数，并限制 0-100
const formatTieredBid = (index: number, field: 'min' | 'max') => {
  const r = formData.tiered_deduction_ranges[index];
  const raw = field === 'min' ? r.min_bid : r.max_bid;
  if (raw === '') return;
  let num = parseFloat(raw);
  if (Number.isNaN(num)) {
    if (field === 'min') r.min_bid = '';
    else r.max_bid = '';
    return;
  }
  num = Math.max(0, Math.min(100, num));
  const formatted = num.toFixed(2);
  if (field === 'min') r.min_bid = formatted;
  else r.max_bid = formatted;
};

// 阶梯扣费比例输入：仅允许配置区间内整数
const handleTieredRatioInput = (value: string, index: number) => {
  const cleanedValue = value.replace(/[^\d-]/g, '');
  const normalizedValue = `${cleanedValue.startsWith('-') ? '-' : ''}${cleanedValue.replace(/-/g, '')}`;
  if (!normalizedValue) {
    formData.tiered_deduction_ranges[index].ratio = '';
    return;
  }

  if (normalizedValue === '-') {
    formData.tiered_deduction_ranges[index].ratio = normalizedValue;
    return;
  }

  const numericValue = Number(normalizedValue);
  if (Number.isNaN(numericValue)) return;

  const boundedValue = Math.min(DEDUCTION_RATIO_MAX, Math.max(DEDUCTION_RATIO_MIN, numericValue));
  formData.tiered_deduction_ranges[index].ratio = String(boundedValue);
};

// 阶梯扣费每行校验错误（index -> 错误文案）
const tieredDeductionErrors = computed(() => {
  const errs: Record<number, string> = {};
  if (formData.deduction_type !== 'tiered') return errs;
  const ranges = formData.tiered_deduction_ranges;
  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i];
    const min = parseFloat(r.min_bid);
    const max = parseFloat(r.max_bid);
    const ratio = (r.ratio ?? '').toString().trim();
    if (r.min_bid !== '' || r.max_bid !== '' || ratio !== '') {
      if (r.min_bid === '' || r.max_bid === '') {
        errs[i] = '请填写完整出价范围';
        continue;
      }
      if (Number.isNaN(min) || min < 0 || min > 100) {
        errs[i] = '最低出价需在 0-100 之间，保留两位小数';
        continue;
      }
      if (Number.isNaN(max) || max < 0 || max > 100) {
        errs[i] = '最高出价需在 0-100 之间，保留两位小数';
        continue;
      }
      if (max <= min) {
        errs[i] = '最高出价须大于最低出价';
        continue;
      }
      if (ratio === '') {
        errs[i] = '请填写扣费比例';
        continue;
      }
      const ratioNum = Number(ratio);
      if (
        Number.isNaN(ratioNum)
        || !Number.isInteger(ratioNum)
        || ratioNum < DEDUCTION_RATIO_MIN
        || ratioNum > DEDUCTION_RATIO_MAX
      ) {
        errs[i] = `扣费比例须为${DEDUCTION_RATIO_MIN}到${DEDUCTION_RATIO_MAX}之间的整数，单位为 %`;
        continue;
      }
    }
  }
  // 检查出价范围是否重复/重叠，对涉及的行都标错
  const filled = ranges.map((r, idx) => {
    const a = parseFloat(r.min_bid);
    const b = parseFloat(r.max_bid);
    return Number.isNaN(a) || Number.isNaN(b) ? null : { idx, a, b } as const;
  }).filter((x): x is { idx: number; a: number; b: number } => x !== null);
  for (let i = 0; i < filled.length; i++) {
    for (let j = i + 1; j < filled.length; j++) {
      const { idx: idxI, a, b } = filled[i];
      const { idx: idxJ, a: c, b: d } = filled[j];
      if (a < d && c < b) {
        errs[idxI] = '出价范围不可重复或重叠';
        errs[idxJ] = '出价范围不可重复或重叠';
      }
    }
  }
  return errs;
});
// 阶梯扣费是否有任意错误（用于提交前提示）
const tieredDeductionError = computed(() => {
  const first = Object.values(tieredDeductionErrors.value).find(Boolean);
  return first ?? '';
});

// 缓存最近一次验证结果，避免重复请求
let lastAdSlotNameCheck: { name: string; adSlotType: string; os: string; excludeId?: number; result: boolean } | null = null;

// 校验广告位名称是否已存在
const validateAdSlotName = async (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback();
    return;
  }
  // 如果 ad_slot_type 或 os 未选择，不进行校验
  if (!formData.ad_slot_type || !formData.os) {
    callback();
    return;
  }
  try {
    const excludeId = props.type === 'manage' && props.adSlotData?.id ? props.adSlotData.id : undefined;
    
    // 检查缓存，避免重复请求
    if (lastAdSlotNameCheck && 
        lastAdSlotNameCheck.name === value && 
        lastAdSlotNameCheck.adSlotType === formData.ad_slot_type &&
        lastAdSlotNameCheck.os === formData.os &&
        lastAdSlotNameCheck.excludeId === excludeId) {
      if (lastAdSlotNameCheck.result) {
        callback(new Error('该广告位名称已存在，请重新填写'));
      } else {
        callback();
      }
      return;
    }
    
    const response = await checkAdSlotNameExists(value, formData.ad_slot_type, formData.os, excludeId);
    // 更新缓存
    lastAdSlotNameCheck = { 
      name: value, 
      adSlotType: formData.ad_slot_type,
      os: formData.os,
      excludeId, 
      result: response.exists 
    };
    
    if (response.exists) {
      callback(new Error('该广告位名称已存在，请重新填写'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查广告位名称失败:', error);
    callback();
  }
};

// 处理广告位名称输入框失去焦点
const handleAdSlotNameBlur = async () => {
  if (!formData.ad_slot_name) {
    return;
  }
  // 如果 ad_slot_type 或 os 未选择，不进行校验
  if (!formData.ad_slot_type || !formData.os) {
    return;
  }
  
  try {
    const excludeId = props.type === 'manage' && props.adSlotData?.id ? props.adSlotData.id : undefined;
    
    // 检查缓存，避免重复请求
    if (lastAdSlotNameCheck && 
        lastAdSlotNameCheck.name === formData.ad_slot_name && 
        lastAdSlotNameCheck.adSlotType === formData.ad_slot_type &&
        lastAdSlotNameCheck.os === formData.os &&
        lastAdSlotNameCheck.excludeId === excludeId) {
      if (lastAdSlotNameCheck.result) {
        // 同时触发表单验证，显示错误信息
        formRef.value?.validateField('ad_slot_name');
      }
      return;
    }
    
    const response = await checkAdSlotNameExists(formData.ad_slot_name, formData.ad_slot_type, formData.os, excludeId);
    // 更新缓存
    lastAdSlotNameCheck = { 
      name: formData.ad_slot_name, 
      adSlotType: formData.ad_slot_type,
      os: formData.os,
      excludeId, 
      result: response.exists 
    };
    
    if (response.exists) {
      // 同时触发表单验证，显示错误信息
      formRef.value?.validateField('ad_slot_name');
    }
  } catch (error: any) {
    // 如果接口调用失败，只记录错误，不显示提示
    console.error('检查广告位名称失败:', error);
  }
};

// 扣费时间校验（仅管理模式校验，且不能早于当前时间）
const validateDeductionTime = (_rule: any, value: string, callback: any) => {
  console.log('validateDeductionTime', value, formData.deduction_type);
  console.log('isManageMode', isManageMode.value);
  console.log('isManageDeductionChanged', isManageDeductionChanged.value);
  if (formData.deduction_type !== 'unified' && formData.deduction_type !== 'tiered') {
    callback();
    return;
  }

  if (isManageMode.value && !isManageDeductionChanged.value) {
    callback();
    return;
  }

  if (!value) {
    callback(new Error('请选择扣费时间'));
    return;
  }

  const selectedTime = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(selectedTime.getTime())) {
    callback(new Error('扣费时间格式错误'));
    return;
  }

  if (selectedTime.getTime() < Date.now()) {
    callback(new Error('扣费时间不能早于当前时间'));
    return;
  }

  callback();
};

// 表单验证规则
const rules: FormRules = {
  ad_slot_type: [
    { required: true, message: '请选择广告位类型', trigger: 'change' },
  ],
  ssp_id: [
    { required: true, message: '请选择SSP', trigger: 'change' },
  ],
  os: [
    { required: true, message: '请选择OS', trigger: 'change' },
  ],
  'material_config.material_types': [
    { 
      required: true, 
      message: '请选择素材类型', 
      trigger: 'change',
      validator: (_rule, _value, callback) => {
        if (!formData.material_config || !formData.material_config.material_types || formData.material_config.material_types.length === 0) {
          callback(new Error('请选择素材类型'));
        } else {
          callback();
        }
      }
    },
  ],
  'material_config.image_types': [
    { 
      required: true, 
      message: '请选择图片类型', 
      trigger: 'change',
      validator: (_rule, _value, callback) => {
        const config = formData.material_config;
        if (!config) {
          callback();
          return;
        }
        const hasImage = config.material_types?.some(
          (t) => ['single_image_text', 'three_image_text', 'single_image'].includes(t)
        );
        if (hasImage && (!config.image_types || config.image_types.length === 0)) {
          callback(new Error('请选择图片类型'));
        } else {
          callback();
        }
      }
    },
  ],
  'material_config.video_types': [
    { 
      required: true, 
      message: '请选择视频类型', 
      trigger: 'change',
      validator: (_rule, _value, callback) => {
        const config = formData.material_config;
        if (!config) {
          callback();
          return;
        }
        const hasVideo = config.material_types?.some(
          (t) => ['video_text', 'video'].includes(t)
        );
        if (hasVideo && (!config.video_types || config.video_types.length === 0)) {
          callback(new Error('请选择视频类型'));
        } else {
          callback();
        }
      }
    },
  ],
  'material_config.material_sizes': [
    { 
      required: true, 
      message: '请选择素材尺寸', 
      trigger: 'change',
      validator: (_rule, _value, callback) => {
        if (!formData.material_config || !formData.material_config.material_sizes || formData.material_config.material_sizes.length === 0) {
          callback(new Error('请选择素材尺寸'));
        } else {
          callback();
        }
      }
    },
  ],
  'material_config.video_duration': [
    { 
      required: true, 
      message: '请输入视频时长', 
      trigger: 'change',
      validator: (_rule, _value, callback) => {
        const config = formData.material_config;
        if (!config) {
          callback();
          return;
        }
        const hasVideo = config.material_types?.some(
          (t) => ['video_text', 'video'].includes(t)
        );
        if (hasVideo) {
          if (!config.video_duration_min || !config.video_duration_max) {
            callback(new Error('请输入视频时长区间'));
            return;
          }
          if (config.video_duration_min < 1 || config.video_duration_min > 60) {
            callback(new Error('视频时长最小值必须在1-60秒之间'));
            return;
          }
          if (config.video_duration_max < 1 || config.video_duration_max > 60) {
            callback(new Error('视频时长最大值必须在1-60秒之间'));
            return;
          }
          if (config.video_duration_min > config.video_duration_max) {
            callback(new Error('视频时长最小值不能大于最大值'));
            return;
          }
        }
        callback();
      }
    },
  ],
  'material_config.video_duration_min': [
    { 
      required: true, 
      message: '请输入视频时长', 
      trigger: 'change',
      validator: (_rule, _value, callback) => {
        const config = formData.material_config;
        if (!config) {
          callback();
          return;
        }
        const hasVideo = config.material_types?.some(
          (t) => ['video_text', 'video'].includes(t)
        );
        if (hasVideo) {
          if (!config.video_duration_min || !config.video_duration_max) {
            callback(new Error('请输入视频时长区间'));
            return;
          }
          if (config.video_duration_min < 1 || config.video_duration_min > 60) {
            callback(new Error('视频时长最小值必须在1-60秒之间'));
            return;
          }
          if (config.video_duration_max < 1 || config.video_duration_max > 60) {
            callback(new Error('视频时长最大值必须在1-60秒之间'));
            return;
          }
          if (config.video_duration_min > config.video_duration_max) {
            callback(new Error('视频时长最小值不能大于最大值'));
            return;
          }
        }
        callback();
      }
    },
  ],
  'material_config.video_duration_max': [
    { 
      required: true, 
      message: '请输入视频时长', 
      trigger: 'change',
      validator: (_rule, _value, callback) => {
        const config = formData.material_config;
        if (!config) {
          callback();
          return;
        }
        const hasVideo = config.material_types?.some(
          (t) => ['video_text', 'video'].includes(t)
        );
        if (hasVideo) {
          if (!config.video_duration_min || !config.video_duration_max) {
            callback(new Error('请输入视频时长区间'));
            return;
          }
          if (config.video_duration_min < 1 || config.video_duration_min > 60) {
            callback(new Error('视频时长最小值必须在1-60秒之间'));
            return;
          }
          if (config.video_duration_max < 1 || config.video_duration_max > 60) {
            callback(new Error('视频时长最大值必须在1-60秒之间'));
            return;
          }
          if (config.video_duration_min > config.video_duration_max) {
            callback(new Error('视频时长最小值不能大于最大值'));
            return;
          }
        }
        callback();
      }
    },
  ],
  deduction_ratio: [
    { validator: validateDeductionRatio, trigger: 'blur' },
  ],
  deduction_time: [
    { validator: validateDeductionTime, trigger: ['change', 'blur'] },
  ],
  interaction_types: [
    { required: true, message: '请至少选择一个交互类型', trigger: 'change' },
  ],
  ad_slot_name: [
    { required: true, message: '请输入广告位名称', trigger: 'blur' },
    { max: 50, message: '最多50个字符', trigger: 'blur' },
    { validator: validateAdSlotName as any, trigger: 'manual' }, // 改为 manual，避免提交时重复调用
  ],
};

// 显示/隐藏
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

// 禁用日期（不能选择今天之前的日期）
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000;
};

// 禁用时间（最小粒度半小时）
const disabledTime = (date: Date) => {
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    // 同一天，禁用当前时间之前的时间
    const currentMinute = now.getMinutes();
    const currentHour = now.getHours();
    const disabledHours: number[] = [];
    const disabledMinutes: number[] = [];
    
    // 禁用当前小时之前的所有小时
    for (let i = 0; i < currentHour; i++) {
      disabledHours.push(i);
    }
    
    // 如果是当前小时，禁用当前分钟之前的所有分钟（以半小时为单位）
    if (date.getHours() === currentHour) {
      const halfHour = Math.floor(currentMinute / 30) * 30;
      for (let i = 0; i < halfHour; i += 30) {
        disabledMinutes.push(i);
      }
    }
    
    return {
      disabledHours: () => disabledHours,
      disabledMinutes: () => disabledMinutes,
      disabledSeconds: () => [],
    };
  }
  return {
    disabledHours: () => [],
    disabledMinutes: () => [],
    disabledSeconds: () => [],
  };
};




// SSP选择变化
const handleSspChange = () => {
  // SSP变化时的处理逻辑
};

// OS变化
const handleOsChange = () => {
  applyDefaultInteractionTypesByOs();
  // 清除广告位名称校验缓存，因为 os 变化了
  lastAdSlotNameCheck = null;
  // 如果广告位名称已填写，重新校验
  if (formData.ad_slot_name && formData.ad_slot_type) {
    nextTick(() => {
      formRef.value?.validateField('ad_slot_name');
    });
  }
};

// 广告位类型变化
const handleAdSlotTypeChange = () => {
  // 完全清空素材配置的所有字段
  formData.material_config = null;
  // 清空表单验证状态
  formRef.value?.clearValidate(['material_config.material_types', 'material_config.image_types', 'material_config.video_types', 'material_config.material_sizes', 'material_config.video_duration', 'material_config.video_duration_min', 'material_config.video_duration_max']);
  // 清除广告位名称校验缓存，因为 ad_slot_type 变化了
  lastAdSlotNameCheck = null;
  // 如果广告位名称已填写，重新校验
  if (formData.ad_slot_name && formData.os) {
    nextTick(() => {
      formRef.value?.validateField('ad_slot_name');
    });
  }
};

// 加载管理模式数据
const loadManageData = async () => {
  if (!isManageMode.value || !props.adSlotData?.id) return;
  
  try {
    const detail = await getAdSlotById(props.adSlotData.id);
    originalManageDetail.value = detail;
    
    // 先设置基础字段（但不设置 material_config）
    formData.ad_slot_type = detail.ad_slot_type;
    formData.ssp_id = detail.ssp_id;
    formData.os = detail.os;
    formData.ad_slot_name = detail.ad_slot_name;

    const deductionType = (detail as any).deduction_type ?? null;
    const deductionRatio = (detail as any).deduction_ratio;
    const deductionTime = (detail as any).deduction_time || '';
    const tieredRanges = (detail as any).deduction_tiered_ranges || [];

    if (deductionType === 'tiered') {
      formData.deduction_type = 'tiered';
      formData.tiered_deduction_ranges = Array.isArray(tieredRanges) && tieredRanges.length > 0
        ? tieredRanges.map((r: { min_bid?: number; max_bid?: number; ratio?: number }) => ({
          min_bid: r.min_bid != null ? Number(r.min_bid).toFixed(2) : '',
          max_bid: r.max_bid != null ? Number(r.max_bid).toFixed(2) : '',
          ratio: r.ratio != null ? String(r.ratio) : '',
        }))
        : [{ min_bid: '', max_bid: '', ratio: '' }];
      formData.deduction_ratio = undefined;
    } else if (deductionType === 'unified') {
      formData.deduction_type = 'unified';
      formData.deduction_ratio = deductionRatio ?? undefined;
      formData.tiered_deduction_ranges = [{ min_bid: '', max_bid: '', ratio: '' }];
    } else {
      formData.deduction_type = 'delete';
      formData.deduction_ratio = undefined;
      formData.tiered_deduction_ranges = [{ min_bid: '', max_bid: '', ratio: '' }];
    }
    formData.deduction_time = deductionTime;
    formData.interaction_types = detail.interaction_types || [];
    
    await nextTick();
    
    // 传入 ad_slot_type 以便正确处理自定义尺寸的回显
    formData.material_config = convertFlatToMaterialConfig(detail, detail.ad_slot_type);
    
    // 再次等待，确保 material_config 已经更新到组件内部
    await nextTick();
    
    originalManageDeductionSnapshot.value = getCurrentDeductionSnapshot();
    formRef.value?.clearValidate();
  } catch (error: any) {
    console.error('加载广告位详情失败:', error);
    ElMessage.error(error?.message || '加载广告位详情失败');
  }
};

// 清空表单
const clearForm = () => {
  Object.assign(formData, {
    ad_slot_type: '',
    ssp_id: undefined,
    os: '',
    material_config: null,
    deduction_type: 'delete',
    deduction_ratio: undefined,
    tiered_deduction_ranges: [{ min_bid: '', max_bid: '', ratio: '' }],
    deduction_time: undefined,
    interaction_types: [],
    ad_slot_name: '',
  });
  formRef.value?.resetFields();
  originalManageDeductionSnapshot.value = null;
  originalManageDetail.value = null;
};

// 关闭抽屉
const handleClose = () => {
  if (!isManageMode.value) {
    clearForm();
  }
  visible.value = false;
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) {
    ElMessage.warning('表单未初始化，请稍后重试');
    return;
  }

  // 先手动触发广告位名称的校验（因为使用了 manual trigger）
  await formRef.value.validateField('ad_slot_name');
  
  await formRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.warning('请完善表单信息');
      return;
    }

    if (!formData.material_config) {
      ElMessage.error('请配置素材信息');
      return;
    }

    const shouldValidateDeduction = !isManageMode.value || isManageDeductionChanged.value;

    // 阶梯扣费时校验出价范围与比例（管理模式仅在四字段有变更时校验）
    if (shouldValidateDeduction && formData.deduction_type === 'tiered') {
      const hasAnyFilled = formData.tiered_deduction_ranges.some(
        (r) => r.min_bid !== '' || r.max_bid !== '' || r.ratio !== ''
      );
      if (!hasAnyFilled) {
        ElMessage.warning('请至少配置一个出价范围的扣费比例');
        return;
      }
      if (tieredDeductionError.value) {
        ElMessage.warning(tieredDeductionError.value);
        return;
      }
    }

    // 检查素材尺寸输入框的校验状态
    if (materialConfigFormRef.value) {
      // 如果选中了"其他"尺寸，需要先触发校验
      const hasCustomSize = formData.material_config.material_sizes?.includes('其他');
      if (hasCustomSize && formData.material_config.custom_material_sizes) {
        materialConfigFormRef.value.validateCustomSizes();
        // 等待一下让校验状态更新
        await new Promise(resolve => setTimeout(resolve, 0));
        
        // 检查是否有校验错误
        if (materialConfigFormRef.value.customSizeError) {
          ElMessage.error(materialConfigFormRef.value.customSizeError);
          return;
        }
      }
    }

    submitting.value = true;
    const userInfo = authManager.getUserInfo();
    const operatorAccount = userInfo?.username || userInfo?.email || '';
    const operatorEmail = userInfo?.email || '';

    try {
      // 全量提交 material_config 的所有字段
      const flatConfig = convertMaterialConfigToFlat(formData.material_config);

      if (isManageMode.value) {
        // 管理模式：更新广告位
        if (!props.adSlotData?.id) {
          ElMessage.error('广告位ID不存在');
          submitting.value = false;
          return;
        }

        const updatePayload: Record<string, any> = {
          operator_account: operatorAccount,
          operator_email: operatorEmail,
        };

        const detail = originalManageDetail.value || (props.adSlotData as any);
        const flatConfigUnchanged = JSON.stringify({
          material_types: flatConfig.material_types,
          image_types: flatConfig.image_types,
          video_types: flatConfig.video_types,
          material_sizes: flatConfig.material_sizes,
          video_duration_min: flatConfig.video_duration_min ?? undefined,
          video_duration_max: flatConfig.video_duration_max ?? undefined,
        }) === JSON.stringify({
          material_types: detail.material_types || [],
          image_types: detail.image_types || [],
          video_types: detail.video_types || [],
          material_sizes: detail.material_sizes || [],
          video_duration_min: detail.video_duration_min ?? undefined,
          video_duration_max: detail.video_duration_max ?? undefined,
        });

        if (formData.ad_slot_name !== (detail.ad_slot_name || '')) {
          updatePayload.ad_slot_name = formData.ad_slot_name;
        }
        if (!flatConfigUnchanged) {
          updatePayload.material_types = flatConfig.material_types;
          updatePayload.image_types = flatConfig.image_types;
          updatePayload.video_types = flatConfig.video_types;
          updatePayload.material_sizes = flatConfig.material_sizes;
          updatePayload.video_duration_min = flatConfig.video_duration_min ?? undefined;
          updatePayload.video_duration_max = flatConfig.video_duration_max ?? undefined;
        }
        if (JSON.stringify(formData.interaction_types) !== JSON.stringify(detail.interaction_types || [])) {
          updatePayload.interaction_types = formData.interaction_types;
        }

        if (isManageDeductionChanged.value) {
          // 任一扣费字段有变化时，四个字段全量提交，避免后端局部更新造成脏数据。
          updatePayload.deduction_type = formData.deduction_type ?? null;
          updatePayload.deduction_time = formData.deduction_time || null;
          if (formData.deduction_type === 'unified') {
            updatePayload.deduction_ratio = formData.deduction_ratio != null && formData.deduction_ratio !== ''
              ? Number(formData.deduction_ratio)
              : null;
            updatePayload.deduction_tiered_ranges = null;
          } else if (formData.deduction_type === 'tiered') {
            updatePayload.deduction_ratio = null;
            updatePayload.deduction_tiered_ranges = normalizeTieredRanges(formData.tiered_deduction_ranges);
          } else {
            updatePayload.deduction_ratio = null;
            updatePayload.deduction_tiered_ranges = null;
            updatePayload.deduction_time = null;
          }
        }

        if (Object.keys(updatePayload).length <= 2) {
          ElMessage.warning('未检测到修改内容');
          submitting.value = false;
          return;
        }

        await updateAdSlot(props.adSlotData.id, updatePayload);

        ElMessage.success('更新广告位成功');
        emit('success');
        handleClose();
      } else {
        // 创建模式：新建广告位
        const submitData: CreateAdSlotRequest = {
          ad_slot_type: formData.ad_slot_type,
          ad_slot_name: formData.ad_slot_name,
          ssp_id: formData.ssp_id!,
          os: formData.os,
          material_types: flatConfig.material_types,
          image_types: flatConfig.image_types,
          video_types: flatConfig.video_types,
          material_sizes: flatConfig.material_sizes,
          video_duration_min: flatConfig.video_duration_min ?? undefined,
          video_duration_max: flatConfig.video_duration_max ?? undefined,
          deduction_type: formData.deduction_type ?? undefined,
          deduction_ratio: formData.deduction_type === 'unified' ? Number(formData.deduction_ratio) : undefined,
          deduction_time: formData.deduction_time ?? undefined,
          interaction_types: formData.interaction_types,
          status: 1, // 新建时默认为启用状态
          operator_account: operatorAccount,
          operator_email: operatorEmail,
        };
        if (formData.deduction_type === 'tiered') {
          submitData.deduction_tiered_ranges = formData.tiered_deduction_ranges
            .filter((r) => r.min_bid !== '' && r.max_bid !== '' && r.ratio !== '')
            .map((r) => ({
              min_bid: parseFloat(Number(r.min_bid).toFixed(2)),
              max_bid: parseFloat(Number(r.max_bid).toFixed(2)),
              ratio: parseInt(r.ratio, 10),
            }));
        }

        await createAdSlot(submitData);
        ElMessage.success('创建广告位成功');
        emit('success');
        handleClose();
      }
    } catch (error: any) {
      ElMessage.error(error?.message || (isManageMode.value ? '更新广告位失败' : '创建广告位失败'));
    } finally {
      submitting.value = false;
    }
  });
};

// 监听抽屉打开和数据变化
watch([visible, () => props.adSlotData], ([newVisible]) => {
  if (newVisible) {
    if (isManageMode.value) {
      loadManageData();
    } else {
      clearForm();
    }
  } else {
    if (!isManageMode.value) {
      clearForm();
    }
  }
}, { deep: true });
</script>

<style scoped>
.ad-slot-form {
  padding: 20px;
}
/* 修复多行错误信息显示问题 */
:deep(.el-form-item) {
  margin-bottom: 28px; /* 默认间距，当有错误信息时会自动撑开 */
}

:deep(.el-form-item__error) {
  line-height: 1.2;
  min-height: auto !important;
  white-space: normal;
  word-wrap: break-word;
  word-break: break-all;
  font-size: 12px;
  padding-top: 0px;
}

/* 扣费比例：单选项 + 统一/阶梯内容 */
.deduction-ratio-wrap {
  width: 100%;
}
.deduction-type-clear-btn {
  margin-bottom: 12px;
  padding-left: 0;
}
.unified-ratio-item {
  margin-bottom: 0;
}
.unified-ratio-item :deep(.el-form-item__label) {
  width: 80px!important;
  text-align: left!important;
  justify-content: flex-start;
  &::before {
    content: ''!important;
    display: block;
    width: 0px;
    height: 0px;
  }
}
.unified-ratio-item :deep(.el-form-item__content) {
  margin-left: 0 !important;
}

/* 阶梯扣费行：第一行出价范围+操作，第二行单独块级展示错误 */
.tiered-range-row {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0;
  margin-bottom: 12px;
}
.tiered-range-row:last-child {
  margin-bottom: 0;
}
.tiered-range-line {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.tiered-range-fields {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1;
}
.tiered-label {
  color: var(--el-text-color-regular);
  font-size: 14px;
  min-width: 64px;
}
.tiered-sep {
  color: var(--el-text-color-secondary);
  margin: 0 4px;
}
.bid-input {
  width: 170px;
}
.ratio-input {
  width: 140px;
}
.tiered-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.tiered-validate-item {
  margin-bottom: 0;
}
.tiered-validate-item :deep(.el-form-item__label) {
  display: none;
}
.tiered-validate-item :deep(.el-form-item__content) {
  margin-left: 0 !important;
}
.tiered-validate-item .tiered-error,
.tiered-range-row .tiered-error {
  display: block;
  width: 100%;
  color: var(--el-color-danger);
  font-size: 12px;
  height: 14px;
  line-height: 2;
  margin-bottom: 0;
}
</style>
