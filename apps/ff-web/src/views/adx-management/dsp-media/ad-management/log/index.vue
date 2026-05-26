<template>
  <OperateLogPage
    v-if="formatters"
    back-to="/adx-management/dsp/ad-management"
    back-label="广告位管理"
    invalid-id-message="无效的广告位 ID"
    fetch-error-message="获取广告位日志失败"
    :fetch-logs="fetchLogs"
    :formatters="formatters"
  />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import OperateLogPage from '@/components/adx/operate-log/OperateLogPage.vue';
import type { OperateLogFormatters } from '@/components/adx/operate-log/types';
import { getDspAdslotOperateLogs } from '@/api/dsp-adslot';
import { getDspList } from '@/api/dsp';
import {
  buildDspAdslotOperateLogNameMaps,
  createDspAdslotOperateLogFormatters,
} from './useDspAdslotOperateLogFormatters';

const formatters = ref<OperateLogFormatters | null>(null);

const fetchLogs = async (id: number) => {
  const response = await getDspAdslotOperateLogs(id);
  let breadcrumbTitle = '-';
  if (response.ad_slot_name) {
    breadcrumbTitle = response.ad_id
      ? `${response.ad_slot_name}(${response.ad_id})`
      : response.ad_slot_name;
  }
  return {
    breadcrumbTitle,
    list: response.list,
  };
};

const loadFormatters = async () => {
  try {
    const dspResponse = await getDspList({
      page: 1,
      page_size: 1000,
      include_rate_limits: false,
    });
    formatters.value = createDspAdslotOperateLogFormatters(
      buildDspAdslotOperateLogNameMaps(dspResponse.list || [])
    );
  } catch (error) {
    console.error('加载操作日志 DSP 名称映射失败:', error);
    formatters.value = createDspAdslotOperateLogFormatters();
  }
};

onMounted(() => {
  loadFormatters();
});
</script>
