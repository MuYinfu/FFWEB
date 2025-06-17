<template>
  <div class="commercial-data-page">
    <h1>商业化数据</h1>
    <el-card class="chart-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>收入概览图</span>
           <el-select placeholder="选择时间范围" size="small" style="width: 120px;">
              <el-option label="近7天" value="7d"></el-option>
              <el-option label="近30天" value="30d"></el-option>
              <el-option label="自定义" value="custom"></el-option>
          </el-select>
        </div>
      </template>
      <!-- TODO: 集成图表组件 (如 Echarts 或 AntV) -->
       <div class="chart-container" style="height: 300px; display: flex; justify-content: center; align-items: center; background: #f0f0f0;">
          <p style="color: #666;">此处放置收入趋势图表 (如折线图)</p>
      </div>
    </el-card>

    <el-card class="data-table-card" shadow="never" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>详细商业数据列表</span>
          <el-input placeholder="搜索数据" size="small" style="width: 200px;"></el-input>
        </div>
      </template>
      <!-- TODO: 添加详细数据表格 -->
      <el-table :data="commercialDataList" style="width: 100%">
        <el-table-column prop="date" label="日期" width="150"></el-table-column>
        <el-table-column prop="totalRevenue" label="总收入"></el-table-column>
        <el-table-column prop="adRevenue" label="广告收入"></el-table-column>
        <el-table-column prop="iapRevenue" label="内购收入"></el-table-column>
        <el-table-column prop="arpu" label="ARPU"></el-table-column>
         <el-table-column prop="payingUsers" label="付费用户数"></el-table-column>
        <!-- 添加更多商业化数据相关列 -->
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
// 商业化数据页面
// TODO: 添加数据获取、图表渲染、分页等逻辑

// 示例数据
const commercialDataList = ref([
    { date: '2023-10-01', totalRevenue: 1000, adRevenue: 800, iapRevenue: 200, arpu: 1.2, payingUsers: 150 },
    { date: '2023-10-02', totalRevenue: 1200, adRevenue: 900, iapRevenue: 300, arpu: 1.3, payingUsers: 180 },
    // 添加更多模拟数据
]);

</script>

<style scoped>
.commercial-data-page {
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
     /* background: #f0f0f0; 已在行内样式中设置 */
    /* text-align: center; 已在行内样式中设置 */
    /* line-height: 300px; 已在行内样式中设置 */
}
</style> 