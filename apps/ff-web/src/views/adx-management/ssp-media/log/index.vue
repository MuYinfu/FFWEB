<template>
  <div class="adx-page">
    <div class="breadcrumb-section">
      <router-link to="/adx-management/ssp/list" class="breadcrumb-link">
        SSP列表
      </router-link>
      <span class="breadcrumb-sep">&gt;</span>
      <span class="breadcrumb-current">{{ breadcrumbTitle }}</span>
    </div>

    <div class="log-section">
      <div class="log-title">日志</div>
      <el-table
        v-loading="loading"
        :data="logList"
        class="log-table"
        style="width: 100%"
        border
      >
        <el-table-column prop="operate_time" label="操作时间" min-width="180" align="center" />
        <el-table-column label="操作人" min-width="140" align="center">
          <template #default="{ row }">
            {{ formatOperator(row) }}
          </template>
        </el-table-column>
        <el-table-column label="操作动作" min-width="100" align="center">
          <template #default="{ row }">
            {{ formatOperateAction(row.operate_type) }}
          </template>
        </el-table-column>
        <el-table-column label="操作结果" min-width="360" align="left">
          <template #default="{ row }">
            <div class="operate-result">
              <div
                v-for="(line, index) in formatOperateResult(row)"
                :key="index"
                class="operate-result-line"
              >
                {{ line }}
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  getSspOperateLogs,
  type SspOperateLogItem,
} from '@/api/ssp';
import {
  formatOperateAction,
  formatOperateResult,
  formatOperator,
} from './useSspOperateLogFormatters';

const route = useRoute();
const loading = ref(false);
const sspName = ref('');
const sspId = ref<number | null>(null);
const logList = ref<SspOperateLogItem[]>([]);

const breadcrumbTitle = computed(() => {
  if (!sspName.value) {
    return '-';
  }
  if (sspId.value != null) {
    return `${sspName.value}(${sspId.value})`;
  }
  return sspName.value;
});

const fetchLogs = async () => {
  const id = Number(route.params.id);
  if (!id || Number.isNaN(id)) {
    ElMessage.error('无效的SSP ID');
    return;
  }

  try {
    loading.value = true;
    const response = await getSspOperateLogs(id);
    sspName.value = response.ssp_name;
    sspId.value = response.ssp_id;
    logList.value = response.list;
  } catch (error: any) {
    console.error('获取SSP日志失败:', error);
    ElMessage.error(error?.message || '获取SSP日志失败');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchLogs();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;

.adx-page {
  background: $bg-white;
  border-radius: $border-radius-xs;
  min-height: calc(100vh - 120px);
}

.breadcrumb-section {
  padding: $spacing-xl;
  border-bottom: 1px solid #ebeef5;
  font-size: 14px;
  color: $text-medium;
}

.breadcrumb-link {
  color: $primary-color;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

.breadcrumb-sep {
  margin: 0 8px;
  color: #c0c4cc;
}

.breadcrumb-current {
  color: $text-dark;
}

.log-section {
  padding: $spacing-xl;
}

.log-title {
  margin-bottom: $spacing-medium;
  font-size: 16px;
  font-weight: 600;
  color: $text-dark;
}

.operate-result {
  padding: 4px 0;
}

.operate-result-line {
  line-height: 1.6;
  word-break: break-all;
}
</style>
