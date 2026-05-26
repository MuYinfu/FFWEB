<template>
  <OperateLogPage
    v-if="formatters"
    back-to="/adx-management/ssp/adslot-management"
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
import { getSspAdslotOperateLogs } from '@/api/adslot';
import { getDspList } from '@/api/dsp';
import { getDspAdslotList } from '@/api/dsp-adslot';
import { getSspList } from '@/api/ssp';
import {
  buildSspAdslotOperateLogNameMaps,
  createSspAdslotOperateLogFormatters,
} from './useSspAdslotOperateLogFormatters';

const formatters = ref<OperateLogFormatters | null>(null);

const fetchLogs = async (id: number) => {
  const response = await getSspAdslotOperateLogs(id);
  let breadcrumbTitle = '-';
  if (response.ad_slot_name) {
    breadcrumbTitle = response.imp_id
      ? `${response.ad_slot_name}(${response.imp_id})`
      : response.ad_slot_name;
  }
  return {
    breadcrumbTitle,
    list: response.list,
  };
};

const loadFormatters = async () => {
  try {
    const [dspResponse, dspAdslotResponse, sspResponse] = await Promise.all([
      getDspList({ page: 1, page_size: 1000, include_rate_limits: false }),
      getDspAdslotList({ page: 1, page_size: 1000, include_rate_limits: false }),
      getSspList({ page: 1, page_size: 1000 }),
    ]);
    formatters.value = createSspAdslotOperateLogFormatters(
      buildSspAdslotOperateLogNameMaps(
        dspResponse.list || [],
        dspAdslotResponse.list || [],
        sspResponse.list || []
      )
    );
  } catch (error) {
    console.error('加载操作日志名称映射失败:', error);
    formatters.value = createSspAdslotOperateLogFormatters();
  }
};

onMounted(() => {
  loadFormatters();
});
</script>
