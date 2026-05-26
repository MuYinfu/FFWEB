<template>
  <OperateLogPage
    back-to="/adx-management/ssp/list"
    back-label="SSP列表"
    invalid-id-message="无效的SSP ID"
    fetch-error-message="获取SSP日志失败"
    :fetch-logs="fetchLogs"
    :formatters="formatters"
  />
</template>

<script setup lang="ts">
import OperateLogPage from '@/components/adx/operate-log/OperateLogPage.vue';
import { getSspOperateLogs } from '@/api/ssp';
import * as formatters from './useSspOperateLogFormatters';

const fetchLogs = async (id: number) => {
  const response = await getSspOperateLogs(id);
  let breadcrumbTitle = '-';
  if (response.ssp_name) {
    breadcrumbTitle =
      response.ssp_id != null
        ? `${response.ssp_name}(${response.ssp_id})`
        : response.ssp_name;
  }
  return {
    breadcrumbTitle,
    list: response.list,
  };
};
</script>
