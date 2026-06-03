<template>
  <el-drawer
    v-model="visible"
    :title="isEditMode ? '广告位管理' : '广告位新建'"
    :size="800"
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
            :disabled="isEditMode"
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

        <el-form-item label="DSP名称" prop="cid" required>
          <el-select
            v-model="formData.cid"
            placeholder="请选择DSP"
            style="width: 100%"
            filterable
            :disabled="isEditMode"
            @change="handleDspChange"
          >
            <el-option
              v-for="dsp in dspList"
              :key="dsp.cid"
              :label="dsp.dsp_name"
              :value="dsp.cid"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="OS" prop="os" required>
          <el-select
            v-model="formData.os"
            placeholder="请选择OS"
            style="width: 100%"
            :disabled="isEditMode"
            @change="handleOsChange"
          >
            <el-option label="android" value="android" />
            <el-option label="iOS" value="iOS" />
          </el-select>
        </el-form-item>

        <!-- 根据广告位类型动态显示字段 -->
        <MaterialConfigForm
          v-if="formData.ad_slot_type"
          ref="materialConfigFormRef"
          v-model="formData.material_config"
          :ad-slot-type="formData.ad_slot_type"
          :is-edit-mode="isEditMode"
        />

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

        <!-- 应用编号（根据所属 DSP.need_split_media 决定是否展示/必填） -->
        <el-form-item
          v-if="selectedDspNeedSplitMedia === 1"
          label="应用编号"
          prop="app_id"
          required
        >
          <el-input
            v-model="formData.app_id"
            placeholder="请输入应用编号"
            :maxlength="20"
            show-word-limit
            clearable
          />
        </el-form-item>

        <!-- 广告位ID和名称 -->
        <el-form-item label="广告位ID" prop="ad_id" required>
          <el-input
            v-model="formData.ad_id"
            placeholder="请输入DSP给到的广告位ID"
            :maxlength="20"
            show-word-limit
            clearable
            @blur="handleAdIdBlur"
          />
        </el-form-item>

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
      <div class="drawer-footer">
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
import { ref, reactive, watch, onMounted, computed, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { getDspList, type DspListItem } from '@/api/dsp';
import {
  createDspAdslot,
  updateDspAdslot,
  getDspAdslotById,
  checkAdSlotNameExists,
  checkAdSlotIdExists,
  type MaterialConfig,
} from '@/api/dsp-adslot';
import { getOperatorPayload } from '@/utils/operatorPayload';
import MaterialConfigForm from './MaterialConfigForm.vue';
import { AD_SLOT_TYPES } from '@/constants/adSlotTypes';
import { INTERACTION_TYPES } from '@/constants/interactionTypes';
import { useAdSlotConfig } from './composables/useAdSlotConfig';
import { IMAGE_MATERIAL_TYPE_VALUES, VIDEO_MATERIAL_TYPE_VALUES } from '@/constants/materialTypes';

const props = defineProps<{
  modelValue: boolean;
  type?: 'create' | 'edit';
  editData?: any;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  success: [];
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const isEditMode = computed(() => props.type === 'edit');

const formRef = ref<FormInstance>();
const materialConfigFormRef = ref<InstanceType<typeof MaterialConfigForm>>();
const dspList = ref<DspListItem[]>([]);
const submitting = ref(false);

const formData = reactive<{
  cid: string | null;
  ad_slot_type: string;
  ad_slot_name: string;
  ad_id: string;
  app_id: string;
  os: string;
  material_config: MaterialConfig | null;
  interaction_types: number[];
}>({
  cid: null,
  ad_slot_type: '',
  ad_slot_name: '',
  ad_id: '',
  app_id: '',
  os: '',
  material_config: null,
  interaction_types: [],
});

// 根据当前选中的 DSP（cid）决定“应用编号”表单是否展示/必填
const selectedDspNeedSplitMedia = computed(() => {
  const dsp = dspList.value.find((d) => d.cid === formData.cid);
  return dsp?.need_split_media ?? 0;
});

const DEFAULT_INTERACTION_TYPES_BY_OS: Record<string, number[]> = {
  android: [1, 2, 3, 5, 6, 7, 9],
  iOS: [1, 2, 4, 7, 8],
};

const applyDefaultInteractionTypesByOs = () => {
  if (isEditMode.value) return;
  const defaultValues = DEFAULT_INTERACTION_TYPES_BY_OS[formData.os];
  formData.interaction_types = defaultValues ? [...defaultValues] : [];
};

// 将 MaterialConfig 转换为打平的字段
const convertMaterialConfigToFlat = (config: MaterialConfig | null) => {
  if (!config) {
    return {
      material_types: [],
      image_types: [],
      video_types: [],
      material_sizes: [],
      custom_sizes: '',
      video_duration_min: undefined,
      video_duration_max: undefined,
    };
  }
  
  let materialSizes = [...(config.material_sizes || [])];
  let customSizes = config.custom_sizes || '';
  
  // 如果 material_sizes 包含'其他'，需要处理
  if (materialSizes.includes('其他')) {
    // 如果 custom_sizes 有值，将其合并到 material_sizes 中
    if (customSizes) {
      // 解析 custom_sizes（用逗号分隔）
      const customSizeArray = customSizes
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
    
    // 清空 custom_sizes（因为已经合并到 material_sizes 中了，或者没有自定义尺寸）
    customSizes = '';
  }
  
  // 无论什么情况，都移除'其他'选项，确保发送给后端的 material_sizes 不包含'其他'
  materialSizes = materialSizes.filter(size => size !== '其他');
  
  return {
    material_types: config.material_types || [],
    image_types: config.image_types || [],
    video_types: config.video_types || [],
    material_sizes: materialSizes,
    custom_sizes: customSizes,
    video_duration_min: config.video_duration_min,
    video_duration_max: config.video_duration_max,
  };
};

// 将打平的字段转换为 MaterialConfig，并处理自定义尺寸的回显
const convertFlatToMaterialConfig = (data: any, adSlotType?: string): MaterialConfig | null => {
  if (!data.material_types || data.material_types.length === 0) return null;
  
  const config: MaterialConfig = {
    material_types: data.material_types || [],
    image_types: data.image_types || [],
    video_types: data.video_types || [],
    material_sizes: data.material_sizes || [],
    custom_sizes: data.custom_sizes || '',
    video_duration_min: data.video_duration_min,
    video_duration_max: data.video_duration_max,
  };
  
  // 如果有广告位类型，处理后端返回的 material_sizes，将不在预定义选项中的尺寸提取到 custom_sizes
  if (adSlotType && config.material_sizes && config.material_sizes.length > 0) {
    const adSlotConfig = useAdSlotConfig(adSlotType);
    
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
    if (hasImage && adSlotConfig.imageSizes) {
      adSlotConfig.imageSizes.forEach(size => {
        if (size !== '其他' && !allPredefinedSizes.includes(size)) {
          allPredefinedSizes.push(size);
        }
      });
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
        // 不在预定义选项中的尺寸，提取到 custom_sizes
        customSizes.push(size);
      }
    });
    
    // 如果有自定义尺寸，需要确保选中'其他'，并将这些尺寸放入 custom_sizes
    if (customSizes.length > 0) {
      if (!standardSizes.includes('其他')) {
        standardSizes.push('其他');
      }
      config.custom_sizes = customSizes.join(',');
    } else if (!standardSizes.includes('其他')) {
      // 如果没有自定义尺寸且不包含'其他'，使用后端返回的 custom_sizes（如果有的话）
      // 如果后端返回的 custom_sizes 有值，说明之前有自定义尺寸，需要保留'其他'
      if (config.custom_sizes && config.custom_sizes.trim()) {
        standardSizes.push('其他');
      } else {
        config.custom_sizes = '';
      }
    }
    
    config.material_sizes = standardSizes;
  }
  
  return config;
};

// 缓存最近一次验证结果，避免重复请求
let lastAdSlotNameCheck: { name: string; adSlotType: string; os: string; excludeId?: number; result: boolean } | null = null;
let lastAdSlotIdCheck: { cid: string; adSlotType: string; os: string; adId: string; excludeId?: number; result: boolean } | null = null;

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
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    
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
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    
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

// 校验广告位ID是否已存在
const validateAdId = async (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback();
    return;
  }
  // 如果 cid、ad_slot_type 或 os 未选择，不进行校验
  if (!formData.cid || !formData.ad_slot_type || !formData.os) {
    callback();
    return;
  }
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    
    // 检查缓存，避免重复请求
    if (lastAdSlotIdCheck && 
        lastAdSlotIdCheck.cid === formData.cid && 
        lastAdSlotIdCheck.adSlotType === formData.ad_slot_type &&
        lastAdSlotIdCheck.os === formData.os &&
        lastAdSlotIdCheck.adId === value &&
        lastAdSlotIdCheck.excludeId === excludeId) {
      if (lastAdSlotIdCheck.result) {
        callback(new Error('该广告位ID已存在，请重新填写'));
      } else {
        callback();
      }
      return;
    }
    
    const response = await checkAdSlotIdExists(formData.cid, formData.ad_slot_type, formData.os, value, excludeId);
    // 更新缓存
    lastAdSlotIdCheck = { 
      cid: formData.cid, 
      adSlotType: formData.ad_slot_type,
      os: formData.os,
      adId: value,
      excludeId, 
      result: response.exists 
    };
    
    if (response.exists) {
      callback(new Error('该广告位ID已存在，请重新填写'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查广告位ID失败:', error);
    callback();
  }
};

// 处理广告位ID输入框失去焦点
const handleAdIdBlur = async () => {
  if (!formData.ad_id) {
    return;
  }
  // 如果 cid、ad_slot_type 或 os 未选择，不进行校验
  if (!formData.cid || !formData.ad_slot_type || !formData.os) {
    return;
  }
  
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    
    // 检查缓存，避免重复请求
    if (lastAdSlotIdCheck && 
        lastAdSlotIdCheck.cid === formData.cid && 
        lastAdSlotIdCheck.adSlotType === formData.ad_slot_type &&
        lastAdSlotIdCheck.os === formData.os &&
        lastAdSlotIdCheck.adId === formData.ad_id &&
        lastAdSlotIdCheck.excludeId === excludeId) {
      if (lastAdSlotIdCheck.result) {
        // 同时触发表单验证，显示错误信息
        formRef.value?.validateField('ad_id');
      }
      return;
    }
    
    const response = await checkAdSlotIdExists(formData.cid, formData.ad_slot_type, formData.os, formData.ad_id, excludeId);
    // 更新缓存
    lastAdSlotIdCheck = { 
      cid: formData.cid, 
      adSlotType: formData.ad_slot_type,
      os: formData.os,
      adId: formData.ad_id,
      excludeId, 
      result: response.exists 
    };
    
    if (response.exists) {
      // 同时触发表单验证，显示错误信息
      formRef.value?.validateField('ad_id');
    }
  } catch (error: any) {
    // 如果接口调用失败，只记录错误，不显示提示
    console.error('检查广告位ID失败:', error);
  }
};

const rules: FormRules = {
  ad_slot_type: [{ required: true, message: '请选择广告位类型', trigger: 'change' }],
  cid: [{ required: true, message: '请选择DSP', trigger: 'change' }],
  os: [{ required: true, message: '请选择OS', trigger: 'change' }],
  ad_id: [
    { required: true, message: '请输入广告位ID', trigger: 'blur' },
    { max: 20, message: '广告位ID最多20个字符', trigger: 'blur' },
    { validator: validateAdId as any, trigger: 'manual' }, // 改为 manual，避免提交时重复调用
  ],
  app_id: [
    {
      validator: (_rule: any, value: any, callback: any) => {
        // 仅当当前 DSP.need_split_media=1 时校验必填
        if (selectedDspNeedSplitMedia.value !== 1) {
          callback();
          return;
        }
        if (!value || value.trim() === '') {
          callback(new Error('请输入应用编号'));
          return;
        }
        if (value.length > 20) {
          callback(new Error('应用编号最多20个字符'));
          return;
        }
        callback();
      },
      trigger: 'blur',
    },
  ],
  ad_slot_name: [
    { required: true, message: '请输入广告位名称', trigger: 'blur' },
    { max: 50, message: '广告位名称最多50个字符', trigger: 'blur' },
    { validator: validateAdSlotName as any, trigger: 'manual' }, // 改为 manual，避免提交时重复调用
  ],
  interaction_types: [
    { required: true, message: '请至少选择一个交互类型', trigger: 'change' },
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
};

// 获取DSP列表
const fetchDspList = async () => {
  try {
    const response = await getDspList({ page_size: 1000,include_rate_limits: false });
    dspList.value = response.list;
  } catch (error: any) {
    console.error('获取DSP列表失败:', error);
  }
};

// 加载编辑数据
const loadEditData = async () => {
  if (!props.editData?.id) return;
  try {
    // 确保DSP列表已加载
    if (dspList.value.length === 0) {
      await fetchDspList();
    }
    const data = await getDspAdslotById(props.editData.id);
    // 直接使用返回的 cid
    formData.cid = data.cid || null;
    formData.ad_slot_type = data.ad_slot_type;
    formData.ad_slot_name = data.ad_slot_name;
    formData.ad_id = data.ad_id;
    formData.app_id = data.app_id ?? '';
    formData.os = data.os;
    // 传入 ad_slot_type 以便正确处理自定义尺寸的回显
    formData.material_config = convertFlatToMaterialConfig(data, data.ad_slot_type);
    formData.interaction_types = data.interaction_types || [];
  } catch (error: any) {
    ElMessage.error(error?.message || '加载数据失败');
  }
};

// 监听抽屉显示状态和编辑数据变化
watch(
  [visible, () => props.editData],
  ([val, editData]) => {
    if (val) {
      if (isEditMode.value && editData?.id) {
        loadEditData();
      } else {
        resetForm();
      }
    }
  },
  { immediate: false }
);

// 重置表单
const resetForm = () => {
  formData.cid = null;
  formData.ad_slot_type = '';
  formData.ad_slot_name = '';
  formData.ad_id = '';
  formData.app_id = '';
  formData.os = '';
  formData.material_config = null;
  formData.interaction_types = [];
  formRef.value?.resetFields();
};

// 广告位类型变化
const handleAdSlotTypeChange = () => {
  // 完全清空素材配置的所有字段
  formData.material_config = null;
  // 清空表单验证状态
  formRef.value?.clearValidate(['material_config.material_types', 'material_config.image_types', 'material_config.video_types', 'material_config.material_sizes', 'material_config.video_duration']);
  // 清除广告位名称和ID校验缓存，因为 ad_slot_type 变化了
  lastAdSlotNameCheck = null;
  lastAdSlotIdCheck = null;
  // 如果广告位名称已填写，重新校验
  if (formData.ad_slot_name && formData.os) {
    nextTick(() => {
      formRef.value?.validateField('ad_slot_name');
    });
  }
  // 如果广告位ID已填写，重新校验
  if (formData.ad_id && formData.cid && formData.os) {
    nextTick(() => {
      formRef.value?.validateField('ad_id');
    });
  }
};

// DSP变化
const handleDspChange = () => {
  // 清除广告位ID校验缓存，因为 cid 变化了
  lastAdSlotIdCheck = null;
  // 切换 DSP 后，“应用编号”展示/必填状态可能变化，需要清理校验状态
  formRef.value?.clearValidate(['app_id']);
  // 如果广告位ID已填写，重新校验
  if (formData.ad_id && formData.ad_slot_type && formData.os) {
    nextTick(() => {
      formRef.value?.validateField('ad_id');
    });
  }
};

// OS变化
const handleOsChange = () => {
  applyDefaultInteractionTypesByOs();
  // 清除广告位名称和ID校验缓存，因为 os 变化了
  lastAdSlotNameCheck = null;
  lastAdSlotIdCheck = null;
  // 如果广告位名称已填写，重新校验
  if (formData.ad_slot_name && formData.ad_slot_type) {
    nextTick(() => {
      formRef.value?.validateField('ad_slot_name');
    });
  }
  // 如果广告位ID已填写，重新校验
  if (formData.ad_id && formData.cid && formData.ad_slot_type) {
    nextTick(() => {
      formRef.value?.validateField('ad_id');
    });
  }
};

// 提交
const handleSubmit = async () => {
  if (!formRef.value) return;
  try {
    // 先手动触发广告位名称和ID的校验（因为使用了 manual trigger）
    await formRef.value.validateField('ad_slot_name');
    await formRef.value.validateField('ad_id');
    await formRef.value.validate();
    
    if (!formData.material_config) {
      ElMessage.error('请配置素材信息');
      return;
    }

    // 检查素材尺寸输入框的校验状态
    if (materialConfigFormRef.value) {
      // 如果选中了"其他"尺寸，需要先触发校验
      const hasCustomSize = formData.material_config.material_sizes?.includes('其他');
      if (hasCustomSize && formData.material_config.custom_sizes) {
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

    try {
      // 全量提交 material_config 的所有字段（包括空数组和空字符串）
      const flatConfig = convertMaterialConfigToFlat(formData.material_config);

      const operatorPayload = getOperatorPayload();

      if (isEditMode.value && props.editData?.id) {
        await updateDspAdslot(props.editData.id, {
          ad_slot_name: formData.ad_slot_name,
          ad_id: formData.ad_id,
          app_id: formData.app_id,
          material_types: flatConfig.material_types,
          image_types: flatConfig.image_types,
          video_types: flatConfig.video_types,
          material_sizes: flatConfig.material_sizes,
          video_duration_min: flatConfig.video_duration_min,
          video_duration_max: flatConfig.video_duration_max,
          interaction_types: formData.interaction_types,
          ...operatorPayload,
        });
        ElMessage.success('更新成功');
      } else {
        await createDspAdslot({
          cid: formData.cid!,
          ad_slot_type: formData.ad_slot_type,
          ad_slot_name: formData.ad_slot_name,
          ad_id: formData.ad_id,
          app_id: formData.app_id,
          os: formData.os,
          material_types: flatConfig.material_types,
          image_types: flatConfig.image_types,
          video_types: flatConfig.video_types,
          material_sizes: flatConfig.material_sizes,
          video_duration_min: flatConfig.video_duration_min,
          video_duration_max: flatConfig.video_duration_max,
          interaction_types: formData.interaction_types,
          ...operatorPayload,
        });
        ElMessage.success('创建成功');
      }

      emit('success');
      handleClose();
    } catch (error: any) {
      console.error('提交失败:', error);
    } finally {
      submitting.value = false;
    }
  } catch (error: any) {
    console.error('表单校验失败:', error);
  }
};

// 关闭
const handleClose = () => {
  visible.value = false;
  resetForm();
};

onMounted(() => {
  fetchDspList();
});
</script>

<style scoped>
.ad-slot-form {
  padding: 20px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #ebeef5;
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
</style>

