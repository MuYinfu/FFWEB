<template>
  <div class="growth-data-page">
    <h1>增长数据</h1>
    <el-card class="chart-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>数据概览图</span>
          <el-select placeholder="选择时间范围" size="small" style="width: 120px;">
              <el-option label="近7天" value="7d"></el-option>
              <el-option label="近30天" value="30d"></el-option>
              <el-option label="自定义" value="custom"></el-option>
          </el-select>
        </div>
      </template>
      <!-- TODO: 集成图表组件 (如 Echarts 或 AntV) -->
      <div class="chart-container" style="height: 300px; display: flex; justify-content: center; align-items: center; background: #f0f0f0;">
          <p style="color: #666;">此处放置数据趋势图表 (如折线图)</p>
      </div>
    </el-card>

    <el-card class="data-table-card" shadow="never" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>详细数据列表</span>
           <el-input placeholder="搜索数据" size="small" style="width: 200px;"></el-input>
        </div>
      </template>
      <!-- TODO: 添加详细数据表格 -->
      <el-table :data="growthDataList" style="width: 100%">
        <el-table-column prop="date" label="日期" width="150"></el-table-column>
        <el-table-column prop="newUsers" label="新增用户"></el-table-column>
        <el-table-column prop="activeUsers" label="活跃用户"></el-table-column>
        <el-table-column prop="dau" label="DAU"></el-table-column>
        <el-table-column prop="wau" label="WAU"></el-table-column>
        <el-table-column prop="retention" label="留存率"></el-table-column>
        <!-- 添加更多增长数据相关列 -->
      </el-table>
      <!-- TODO: 添加分页 -->
       <div style="margin-top: 16px; text-align: right;">
           <el-pagination layout="prev, pager, next" :total="100"></el-pagination>
       </div>
    </el-card>

  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
// 增长数据页面
// TODO: 添加数据获取、图表渲染、分页等逻辑

// 示例数据
const growthDataList = ref([
    { date: '2023-10-01', newUsers: 100, activeUsers: 1000, dau: 800, wau: 5000, retention: '30%' },
    { date: '2023-10-02', newUsers: 120, activeUsers: 1050, dau: 850, wau: 5100, retention: '32%' },
    // 添加更多模拟数据
]);

</script>

<style scoped>
.growth-data-page {
  padding: 24px;
}
.card-header {
  font-size: 16px;
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.chart-container {
    color: #666;
    /* background: #f0f0f0;  已在行内样式中设置 */
    /* text-align: center;  已在行内样式中设置 */
    /* line-height: 300px; 已在行内样式中设置 */
}
</style> 