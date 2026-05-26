<template>
  <OperateLogPage
    back-to="/adx-management/dsp/list"
    back-label="DSP列表"
    invalid-id-message="无效的DSP ID"
    fetch-error-message="获取DSP日志失败"
    :fetch-logs="fetchLogs"
    :formatters="formatters"
  />
</template>

<script setup lang="ts">
import OperateLogPage from '@/components/adx/operate-log/OperateLogPage.vue';
import { getDspOperateLogs } from '@/api/dsp';
import * as formatters from './useDspOperateLogFormatters';

const fetchLogs = async (id: number) => {
  const response = await getDspOperateLogs(id);
  let breadcrumbTitle = '-';
  if (response.dsp_name) {
    breadcrumbTitle =
      response.dsp_id != null && response.dsp_id !== ''
        ? `${response.dsp_name}(${response.dsp_id})`
        : response.dsp_name;
  }
  return {
    breadcrumbTitle,
    list: response.list,
  };
};
</script>
