<template>
  <el-drawer
    v-model="visible"
    title="广告配置"
    :size="840"
    @close="handleClose"
  >
    <el-scrollbar height="calc(100vh - 120px)">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="ad-config-form"
      >
        <!-- 广告位ID（只读） -->
        <el-form-item label="广告位ID">
          <el-input
            :value="adSlotData?.imp_id"
            disabled
          />
        </el-form-item>

        <!-- 广告位名称（只读） -->
        <el-form-item label="广告位名称">
          <el-input
            :value="adSlotData?.ad_slot_name"
            disabled
          />
        </el-form-item>

        <!-- 请求DSP -->
        <el-form-item label="请求DSP" prop="request_dsp_type" class="request-dsp-item">
          <el-radio-group v-model="formData.request_dsp_type">
            <el-radio :label="1">定向请求</el-radio>
            <el-radio :label="0">全部请求</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 定向DSP配置列表 -->
        <template v-if="formData.request_dsp_type === 1">
          <div
            v-for="(config, index) in formData.dsp_target_configs"
            :key="index"
            :class="[
              'dsp-target-config-item',
              { 'dsp-target-config-item-last': index === formData.dsp_target_configs.length - 1 }
            ]"
          >
            <div class="dsp-config-content">
              <!-- 左侧：表单字段 -->
              <div class="dsp-config-fields">
                <!-- 第一排：DSP广告位（级联选择）、占比 -->
                <div class="dsp-config-row">
                  <el-form-item
                    label="DSP"
                    :prop="`dsp_target_configs.${index}.cascader_value`"
                    :rules="[
                      { required: true, message: '请选择DSP广告位', trigger: 'change' }
                    ]"
                    class="dsp-config-field"
                    style="flex: 2"
                  >
                    <el-cascader
                      v-model="config.cascader_value"
                      :options="getCascaderOptionsForIndex(index)"
                      placeholder="请选择DSP广告位"
                      style="width: 100%"
                      filterable
                      placement="bottom-start"
                      :fallback-placements="['top-start']"
                      popper-class="ad-config-cascader-dropdown"
                      :props="{ expandTrigger: 'hover' }"
                      @change="(value: any) => handleCascaderChange(index, value)"
                    />
                  </el-form-item>
                  <el-form-item
                    label="占比"
                    :prop="`dsp_target_configs.${index}.traffic_ratio`"
                    :rules="[
                      { required: true, message: '请输入流量占比', trigger: 'blur' },
                      { type: 'number', min: 1, max: 100, message: '流量占比范围为1-100', trigger: 'blur' }
                    ]"
                    class="dsp-config-field"
                  >
                    <div style="display: flex; align-items: center; width: 100%">
                      <el-input-number
                        v-model="config.traffic_ratio"
                        :min="1"
                        :max="100"
                        placeholder="流量占比"
                        style="flex: 1"
                      />
                      <span style="margin-left: 8px; white-space: nowrap">%</span>
                    </div>
                  </el-form-item>
                </div>

                <!-- 第二排：定向、排除 -->
                <div class="dsp-config-row">
                  <el-form-item
                    label="定向"
                    class="dsp-config-field"
                  >
                    <el-input
                      v-model="config.package_names"
                      placeholder="定向媒体包名"
                      disabled
                    />
                  </el-form-item>

                  <el-form-item
                    label="排除"
                    class="dsp-config-field"
                  >
                    <el-input
                      v-model="config.exclude_package_names"
                      placeholder="排除媒体包名"
                      disabled
                    />
                  </el-form-item>
                </div>
              </div>

              <!-- 右侧：操作按钮 -->
              <div class="dsp-config-actions">
                <el-button
                  v-if="formData.dsp_target_configs.length < 5"
                  type="primary"
                  :icon="Plus"
                  circle
                  size="small"
                  @click="addDspConfig"
                />
                <el-button
                  v-if="formData.dsp_target_configs.length > 1"
                  type="danger"
                  :icon="Minus"
                  circle
                  size="small"
                  @click="removeDspConfig(index)"
                />
              </div>
            </div>
          </div>
        </template>

        <!-- 接收请求量级 -->
        <el-form-item label="接收请求量级" prop="daily_request_limit" required>
          <div style="display: flex; align-items: center; width: 100%">
            <el-input-number
              v-model="formData.daily_request_limit"
              :min="1"
              :precision="0"
              placeholder="请输入每日广告上限"
              :controls-position="'right'"
              style="flex: 1"
              @input="handleDailyRequestLimitInput"
            />
            <span style="margin-left: 8px; white-space: nowrap">CPM</span>
          </div>
          <div class="form-tip">
            接收SSP广告请求时，按照配置的曝光量级进行向DSP转发，当超过配置曝光量级时，则不再转发
          </div>
        </el-form-item>

        <!-- 接收请求时间 -->
        <el-form-item label="接收请求时间" prop="request_start_time" required>
          <div class="request-time-container">
            <el-date-picker
              v-model="formData.request_start_time"
              type="datetime"
              placeholder="请选择开始时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              :picker-options="pickerOptions"
              :default-time="new Date(2000, 1, 1, 0, 0, 0)"
              :disabled-date="disabledStartDate"
              class="time-picker"
              @change="handleStartTimeChange"
            />
            <span class="time-separator">至</span>
            <el-date-picker
              v-model="formData.request_end_time"
              type="datetime"
              placeholder="请选择结束时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              :picker-options="pickerOptions"
              :default-time="new Date(2000, 1, 1, 23, 59, 59)"
              :disabled-date="disabledEndDate"
              class="time-picker"
            />
          </div>
          <div class="form-tip">
            在接收请求时间范围内，将广告请求转发给DSP，超过接收请求时间，则不再转发请求给DSP
          </div>
        </el-form-item>

        <!-- QPS限额 -->
        <el-form-item label="QPS限额" prop="qps_limit">
          <el-input-number
            v-model="formData.qps_limit"
            :min="1"
            :precision="0"
            placeholder="请输入QPS限额"
            :controls-position="'right'"
            style="width: 100%"
            @input="handleQpsLimitInput"
            @blur="handleQpsLimitBlur"
          />
          <div v-if="qpsLimitError" class="error-text">
            {{ qpsLimitError }}
          </div>
          <div v-if="remainingQps !== null && !qpsLimitError" class="remaining-qps-text">
            剩余QPS：{{ remainingQps }}
          </div>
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
import { Plus, Minus } from '@element-plus/icons-vue';
import { 
  updateAdSlot, 
  getAdSlotById,
  checkQpsLimit,
  type AdSlotListItem,
  type DspListItem,
  type DspTargetConfig
} from '@/api/adslot';
import { 
  type DspAdslotListItem,
} from '@/api/dsp-adslot';

// Props
interface Props {
  modelValue: boolean;
  adSlotData?: AdSlotListItem | null;
  dspList?: DspListItem[];
  dspAdslotList?: DspAdslotListItem[];
}

const props = withDefaults(defineProps<Props>(), {
  adSlotData: null,
  dspList: () => [],
  dspAdslotList: () => [],
});

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  success: [];
}>();

// 表单引用
const formRef = ref<FormInstance>();

// 提交状态
const submitting = ref(false);

// QPS限额错误提示
const qpsLimitError = ref('');

// 剩余QPS数量
const remainingQps = ref<number | null>(null);

// 保存原始时间值（用于编辑时判断是否变化）
const originalRequestStartTime = ref<string | undefined>(undefined);
const originalRequestEndTime = ref<string | undefined>(undefined);

// 处理后的DSP列表和DSP广告位列表（过滤条件：ad_config_status为1且ad_slot_type与当前SSP广告位类型一致且os匹配）
const filteredDspAdslotList = computed(() => {
  console.log('props.dspAdslotList',props.dspAdslotList);
  console.log('props.adSlotData?.ad_slot_type',props.adSlotData?.ad_slot_type);
  if (!props.adSlotData?.ad_slot_type) return [];
  
  return props.dspAdslotList.filter(
    slot => slot.ad_config_status === 1 && 
            slot.ad_slot_type === props.adSlotData?.ad_slot_type &&
            slot.os === props.adSlotData?.os
  );
});

// 处理后的DSP列表（只包含有符合条件的广告位的DSP）
const filteredDspList = computed(() => {
  const dspCids = new Set(filteredDspAdslotList.value.map(slot => slot.cid));
  return props.dspList.filter(dsp => dsp.cid && dspCids.has(dsp.cid));
});

// 级联选择器的数据格式（基础版本，不包含禁用逻辑）
const baseCascaderOptions = computed(() => {
  console.log(filteredDspList.value);
  console.log(filteredDspAdslotList.value);
  return filteredDspList.value.map(dsp => {
    const children = filteredDspAdslotList.value
      .filter(slot => slot.cid === dsp.cid)
      .map(slot => ({
        value: slot.ad_id,
        label: slot.ad_slot_name,
      }));
    
    return {
      value: dsp.cid || '',
      label: dsp.dsp_name,
      children: children.length > 0 ? children : undefined,
    };
  }).filter(option => option.children && option.children.length > 0);
});

// 获取指定索引位置的级联选择器选项（排除已选中的广告位）
const getCascaderOptionsForIndex = (currentIndex: number) => {
  // 获取除当前项外，其他已选中的广告位组合（cid + ad_id）
  const selectedAdSlotPairs = new Set<string>();
  formData.dsp_target_configs.forEach((config, index) => {
    if (index !== currentIndex && config.cascader_value && config.cascader_value.length === 2) {
      const cid = config.cascader_value[0];
      const adId = config.cascader_value[1];
      if (cid && adId) {
        selectedAdSlotPairs.add(`${cid}-${adId}`);
      }
    }
  });
  // 构建选项列表
  return baseCascaderOptions.value.map(option => {
    // 获取该DSP下的所有广告位
    const allAdSlots = option.children || [];
    
    // 统计该DSP下已被其他项选中的广告位数量
    const selectedAdSlotsInThisDsp = allAdSlots.filter(child => {
      const pairKey = `${option.value}-${child.value}`;
      return selectedAdSlotPairs.has(pairKey);
    });
    
    // 如果该DSP下的所有广告位都被选中，则禁用该DSP
    const isDspDisabled = allAdSlots.length > 0 && selectedAdSlotsInThisDsp.length === allAdSlots.length;
    
    // 处理子项（广告位）：如果某个广告位已被其他项选中，则禁用该广告位
    const children = allAdSlots.map(child => {
      const pairKey = `${option.value}-${child.value}`;
      const isAdSlotDisabled = selectedAdSlotPairs.has(pairKey);
      // 展示的子label 为label 和 value 的拼接
      return {
        ...child,
        label: `${child.label} (${child.value})`,
        disabled: isAdSlotDisabled,
      };
    });
    return {
      ...option,
      disabled: isDspDisabled,
      children: children,
    };
  });
};

// 表单数据
const formData = reactive<{
  request_dsp_type: number;
  dsp_target_configs: ExtendedDspTargetConfig[];
  daily_request_limit?: number;
  request_start_time?: string;
  request_end_time?: string;
  qps_limit?: number;
}>({
  request_dsp_type: 0, // 0-全部请求，1-定向请求
  dsp_target_configs: [],
  daily_request_limit: undefined,
  request_start_time: undefined,
  request_end_time: undefined,
  qps_limit: undefined,
});

const pickerOptions = {
  // 设置时间选择器的步长：小时步长1，分钟步长30，秒步长0（半小时粒度）
  steps: [1, 30, 0]
}

// 扩展 DspTargetConfig 类型，添加级联选择器的值
interface ExtendedDspTargetConfig extends DspTargetConfig {
  cascader_value?: [string, string]; // [cid, ad_id]
}

// 获取已选择的DSP广告位组合（用于去重，基于 cid + ad_id）
const getSelectedDspAdSlotPairs = () => {
  return formData.dsp_target_configs
    .filter(config => config.cid && config.ad_id)
    .map(config => `${config.cid}-${config.ad_id}`);
};

// 级联选择器变化时的处理
const handleCascaderChange = (index: number, value: any) => {
  const config = formData.dsp_target_configs[index] as ExtendedDspTargetConfig;
  
  if (value && Array.isArray(value) && value.length === 2) {
    const cid = String(value[0]);
    const adId = String(value[1]);
    config.cid = cid;
    config.ad_id = adId;
    config.cascader_value = [cid, adId];
  } else {
    config.cid = undefined;
    config.ad_id = undefined;
    config.cascader_value = undefined;
  }
  
  // 触发表单验证
  nextTick(() => {
    formRef.value?.validateField(`dsp_target_configs.${index}.cascader_value`);
  });
};

// 表单验证规则
const rules: FormRules = {
  request_dsp_type: [
    { required: true, message: '请选择请求DSP类型', trigger: 'change' },
  ],
  daily_request_limit: [
    { required: true, message: '请输入接收请求量级', trigger: 'blur' },
    { type: 'number', min: 1, message: '接收请求量级必须大于0', trigger: 'blur' },
  ],
  request_start_time: [
    { required: true, message: '请选择接收请求开始时间', trigger: 'change' },
    {
      validator: (_rule, value, callback) => {
        if (!value) {
          callback();
          return;
        }
        // 如果是编辑状态且时间值没有变化，不做拦截校验
        if (originalRequestStartTime.value && value === originalRequestStartTime.value) {
          callback();
          return;
        }
        const startTime = new Date(value);
        const now = new Date();
        if (startTime < now) {
          callback(new Error('接收请求开始时间不能小于当前时间'));
          return;
        }
        callback();
      },
      trigger: 'change',
    },
  ],
  request_end_time: [
    {
      validator: (_rule, value, callback) => {
        // 结束时间为可选，如果未填写则直接通过
        if (!value) {
          callback();
          return;
        }
        // 如果是编辑状态且时间值没有变化，不做拦截校验
        if (originalRequestEndTime.value && value === originalRequestEndTime.value) {
          // 仍然需要检查结束时间是否小于开始时间
          if (formData.request_start_time) {
            const startTime = new Date(formData.request_start_time);
            const endTime = new Date(value);
            if (endTime < startTime) {
              callback(new Error('接收请求结束时间不能小于接收请求开始时间'));
              return;
            }
          }
          callback();
          return;
        }
        const endTime = new Date(value);
        const now = new Date();
        if (endTime < now) {
          callback(new Error('接收请求结束时间不能小于当前时间'));
          return;
        }
        if (formData.request_start_time) {
          const startTime = new Date(formData.request_start_time);
          if (endTime < startTime) {
            callback(new Error('接收请求结束时间不能小于接收请求开始时间'));
            return;
          }
        }
        callback();
      },
      trigger: 'change',
    },
  ],
};

// 禁用开始时间的日期（不能选择当前时间之前的日期）
const disabledStartDate = (time: Date) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return time.getTime() < now.getTime();
};

// 禁用结束时间的日期（不能选择当前时间之前的日期）
const disabledEndDate = (time: Date) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return time.getTime() < now.getTime();
};

// 开始时间变化时的处理
const handleStartTimeChange = () => {
  // 如果结束时间小于开始时间，清空结束时间
  if (formData.request_start_time && formData.request_end_time) {
    const startTime = new Date(formData.request_start_time);
    const endTime = new Date(formData.request_end_time);
    if (endTime < startTime) {
      formData.request_end_time = undefined;
      // 触发表单验证
      nextTick(() => {
        formRef.value?.validateField('request_end_time');
      });
    }
  }
  // 触发表单验证
  nextTick(() => {
    formRef.value?.validateField('request_start_time');
    formRef.value?.validateField('request_end_time');
  });
};

// 验证DSP配置（检查重复选择，基于 cid + ad_id 组合）
const validateDspConfigs = () => {
  const selected = getSelectedDspAdSlotPairs();
  const duplicates = selected.filter((item, index) => selected.indexOf(item) !== index);
  if (duplicates.length > 0) {
    ElMessage.warning('单次流量请求中，已选择的DSP广告位不支持二次选择');
  }
};

// 添加DSP配置
const addDspConfig = () => {
  if (formData.dsp_target_configs.length >= 5) {
    ElMessage.warning('最多支持配置5个定向DSP广告位');
    return;
  }
  formData.dsp_target_configs.push({
    cid: undefined,
    ad_id: undefined,
    traffic_ratio: undefined,
    package_names: '',
    exclude_package_names: '',
    cascader_value: undefined,
  });
};

// 删除DSP配置
const removeDspConfig = (index: number) => {
  if (formData.dsp_target_configs.length <= 1) {
    ElMessage.warning('至少需要配置1个定向DSP广告位');
    return;
  }
  formData.dsp_target_configs.splice(index, 1);
  nextTick(() => {
    formRef.value?.validate();
  });
};

// 接收请求量级输入处理（限制最大值为10位数字）
const handleDailyRequestLimitInput = (value: number | null) => {
  if (value !== null && value.toString().length > 10) {
    // 如果超过10位，截取前10位
    const maxValue = parseInt(value.toString().substring(0, 10));
    formData.daily_request_limit = maxValue;
    ElMessage.warning('接收请求量级最多支持10个字符');
  }
};

// QPS限额输入处理（限制最大值为6位数字）
const handleQpsLimitInput = (value: number | null) => {
  if (value !== null && value.toString().length > 6) {
    // 如果超过6位，截取前6位
    const maxValue = parseInt(value.toString().substring(0, 6));
    formData.qps_limit = maxValue;
    ElMessage.warning('QPS限额最多支持6个字符');
  }
};

// QPS限额失焦处理
const handleQpsLimitBlur = async () => {
  if (!formData.qps_limit || !props.adSlotData?.ssp_id) {
    qpsLimitError.value = '';
    remainingQps.value = null;
    return;
  }

  try {
    const result = await checkQpsLimit({
      ssp_id: props.adSlotData.ssp_id!,
      qps_limit: formData.qps_limit,
      exclude_adslot_id: props.adSlotData.id,
    });

    if (!result.valid) {
      qpsLimitError.value = result.message || '该SSP所有广告位的累加QPS已超总额，请调整后提交';
      remainingQps.value = result.remaining_qps ?? null;
    } else {
      qpsLimitError.value = '';
      remainingQps.value = result.remaining_qps ?? null;
    }
  } catch (error: any) {
    // 如果API调用失败，清空显示
    qpsLimitError.value = '';
    remainingQps.value = null;
  }
};

// 显示/隐藏
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

// 加载广告位详情
const loadAdSlotDetail = async () => {
  if (!props.adSlotData?.id) return;
  try {
    const detail = await getAdSlotById(props.adSlotData.id);
    
    // 保存原始时间值
    originalRequestStartTime.value = detail.request_start_time;
    originalRequestEndTime.value = detail.request_end_time;
    
    // 处理 dsp_target_configs，为每个配置项构建级联选择器的值
    // 需要根据 cid 和 ad_id 在 dspAdslotList 中查找对应的级联选择器值
    const processedConfigs: ExtendedDspTargetConfig[] = (detail.dsp_target_configs || []).map(config => {
      // 确保保留原始的 cid 和 ad_id
      const cid = config.cid || '';
      const adId = config.ad_id || '';
      
      // 根据 cid 和 ad_id 查找对应的广告位，构建级联选择器的值
      let cascaderValue: [string, string] | undefined = undefined;
      if (cid && adId) {
        // 在 dspAdslotList 中查找匹配的广告位
        const matchedSlot = props.dspAdslotList.find(
          slot => slot.cid === cid && slot.ad_id === adId
        );
        if (matchedSlot) {
          cascaderValue = [cid, adId];
        } else {
          // 即使没有匹配到，也设置级联选择器的值，以便回显
          cascaderValue = [cid, adId];
        }
      }
      
      const extendedConfig: ExtendedDspTargetConfig = {
        ...config,
        cid: cid,
        ad_id: adId,
        cascader_value: cascaderValue,
      };
      return extendedConfig;
    });
    
    // 更新表单数据
    Object.assign(formData, {
      request_dsp_type: detail.request_dsp_type !== undefined ? detail.request_dsp_type : 0, // 默认为0（全部请求）
      dsp_target_configs: processedConfigs,
      daily_request_limit: detail.daily_request_limit,
      request_start_time: detail.request_start_time,
      request_end_time: detail.request_end_time,
      qps_limit: detail.qps_limit,
    });

    // 如果定向请求但没有配置，添加一个默认配置
    if (formData.request_dsp_type === 1 && formData.dsp_target_configs.length === 0) {
      formData.dsp_target_configs.push({
        cid: undefined,
        ad_id: undefined,
        traffic_ratio: undefined,
        package_names: '',
        exclude_package_names: '',
        cascader_value: undefined,
      });
    }
  } catch (error: any) {
    console.error('加载广告位详情失败:', error);
  }
};

// 重置表单
const resetForm = async () => {
  if (props.adSlotData) {
    await loadAdSlotDetail();
    
    nextTick(() => {
      formRef.value?.clearValidate();
      qpsLimitError.value = '';
    });
  } else {
    clearForm();
  }
};

// 清空表单
const clearForm = () => {
  Object.assign(formData, {
    request_dsp_type: 0, // 0-全部请求，1-定向请求
    dsp_target_configs: [],
    daily_request_limit: undefined,
    request_start_time: undefined,
    request_end_time: undefined,
    qps_limit: undefined,
  });
  originalRequestStartTime.value = undefined;
  originalRequestEndTime.value = undefined;
  qpsLimitError.value = '';
  remainingQps.value = null;
  formRef.value?.resetFields();
};

// 关闭抽屉
const handleClose = () => {
  clearForm();
  visible.value = false;
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value || !props.adSlotData) return;

  // 验证DSP配置
  if (formData.request_dsp_type === 1) {
    if (formData.dsp_target_configs.length === 0) {
      ElMessage.error('至少需要配置1个定向DSP广告位');
      return;
    }
    if (formData.dsp_target_configs.length > 5) {
      ElMessage.error('最多支持配置5个定向DSP广告位');
      return;
    }
    // 检查重复选择（基于 cid + ad_id 组合）
    const selected = getSelectedDspAdSlotPairs();
    const unique = new Set(selected);
    if (selected.length !== unique.size) {
      ElMessage.error('单次流量请求中，已选择的DSP广告位不支持二次选择');
      return;
    }
    // // 检查流量占比总和
    // const totalRatio = formData.dsp_target_configs.reduce((sum, config) => {
    //   return sum + (config.traffic_ratio || 0);
    // }, 0);
    // if (totalRatio > 100) {
    //   ElMessage.warning('流量占比总和不能超过100%');
    // }
  }

  await formRef.value.validate(async (valid) => {
    if (!valid) {
      return;
    }

    // 提交时校验QPS限额
    if (formData.qps_limit && props.adSlotData?.ssp_id) {
      try {
        const result = await checkQpsLimit({
          ssp_id: props.adSlotData.ssp_id,
          qps_limit: formData.qps_limit,
          exclude_adslot_id: props.adSlotData.id,
        });

        if (!result.valid) {
          qpsLimitError.value = result.message || '该SSP所有广告位的累加QPS已超总额，请调整后提交';
          remainingQps.value = result.remaining_qps ?? null;
          ElMessage.error(qpsLimitError.value);
          return;
        } else {
          qpsLimitError.value = '';
          remainingQps.value = result.remaining_qps ?? null;
        }
      } catch (error: any) {
        // 如果API调用失败，显示错误信息
        qpsLimitError.value = error?.message || 'QPS限额校验失败，请稍后重试';
        remainingQps.value = null;
        ElMessage.error(qpsLimitError.value);
        return;
      }
    }

    // 如果有QPS限额错误，不允许提交
    if (qpsLimitError.value) {
      ElMessage.error(qpsLimitError.value);
      return;
    }

    submitting.value = true;

    try {
      const submitData: any = {
        request_dsp_type: formData.request_dsp_type,
        daily_request_limit: formData.daily_request_limit,
        request_start_time: formData.request_start_time,
        request_end_time: formData.request_end_time !== undefined ? (formData.request_end_time || '') : undefined,
        qps_limit: formData.qps_limit,
      };

      if (formData.request_dsp_type === 1) {
        submitData.dsp_target_configs = formData.dsp_target_configs.map(config => ({
          cid: config.cid,
          ad_id: config.ad_id,
          traffic_ratio: config.traffic_ratio,
          package_names: config.package_names || '',
          exclude_package_names: config.exclude_package_names || '',
        }));
      } else {
        submitData.dsp_target_configs = [];
      }

      if (!props.adSlotData) return;
      
      await updateAdSlot(props.adSlotData.id, submitData);

      ElMessage.success('更新广告配置成功');
      emit('success');
      handleClose();
    } catch (error: any) {
      ElMessage.error(error?.message || '更新广告配置失败');
    } finally {
      submitting.value = false;
    }
  });
};

// 监听请求DSP类型变化
watch(() => formData.request_dsp_type, (newValue) => {
  if (newValue === 1) {
    // 如果切换到定向请求且没有配置项，添加一个默认配置项
    if (formData.dsp_target_configs.length === 0) {
      formData.dsp_target_configs.push({
        cid: undefined,
        ad_id: undefined,
        traffic_ratio: undefined,
        package_names: '',
        exclude_package_names: '',
        cascader_value: undefined,
      });
    }
  } else {
    // 如果切换到全部请求，清空配置项
    formData.dsp_target_configs = [];
  }
  nextTick(() => {
    formRef.value?.clearValidate();
  });
});

// 监听抽屉打开和adSlotData变化，重置表单
watch([visible, () => props.adSlotData], ([newVisible]) => {
  if (newVisible) {
    nextTick(() => {
      resetForm();
    });
  } else {
    clearForm();
  }
}, { deep: true });

// 监听DSP配置变化，验证重复选择
watch(() => formData.dsp_target_configs, () => {
  validateDspConfigs();
}, { deep: true });
</script>

<style scoped lang="scss">
.ad-config-form {
  padding: 20px;
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
  line-height: 14px;
}

.error-text {
  margin-top: 4px;
  font-size: 12px;
  color: #f56c6c;
  line-height: 14px;
}

.remaining-qps-text {
  margin-top: 4px;
  font-size: 12px;
  color: #409eff;
  line-height: 14px;
}

.request-time-container {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 12px;
}

.time-picker {
  flex: 1;
}

.time-separator {
  color: #606266;
  font-size: 14px;
  white-space: nowrap;
}

.dsp-target-config-item {
  padding: 16px 16px 16px 0;
  margin-bottom: 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #fafafa;
  margin-left: 120px;
  
  .dsp-config-content {
    display: flex;
    align-items: flex-start;
    gap: 16px;
  }

  .dsp-config-fields {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .dsp-config-row {
    display: flex;
    // gap: 16px;
    align-items: flex-start;
  }

  .dsp-config-field {
    flex: 1;
    margin-bottom: 0;

    :deep(.el-form-item__label) {
      width: auto !important;
      min-width: 60px;
      padding-right: 8px;
    }

    :deep(.el-form-item__content) {
      margin-left: 0 !important;
    }
  }

  .dsp-config-actions {
    display: flex;
    flex-direction: row nowrap;
    gap: 8px;
    padding-top: 8px;
  }
}

// 最后一个 dsp-target-config-item 的 margin-bottom 为 28px
.dsp-target-config-item-last {
  margin-bottom: 28px !important;
}

/* 修复多行错误信息显示问题 */
:deep(.el-form-item) {
  margin-bottom: 28px; /* 默认间距，当有错误信息时会自动撑开 */
}

.request-dsp-item {
  margin-bottom: 8px;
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

<!-- 级联下拉为 teleported 到 body，需单独样式块固定左侧对齐 -->
<style lang="scss">
/* 固定级联选择器下拉左侧与触发框左对齐，避免二级选项长度变化时左右跳动 */
.ad-config-cascader-dropdown {
  .el-cascader-panel {
    min-width: 180px;
  }
  .el-cascader-menu {
    min-width: 180px;
  }
}
</style>
