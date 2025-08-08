<template>
  <div class="demo-container">
    <h1>级联选择器组件演示</h1>
    
    <!-- 功能说明 -->
    <div class="feature-description">
      <h3>功能特点：</h3>
      <ul>
        <li>✅ 支持单选和多选模式</li>
        <li>✅ 多选模式支持全选功能</li>
        <li>✅ 选中父级时，子级全部选中，但输出结果只包含父级ID</li>
        <li>✅ 子级未全选时，父级显示半选状态</li>
        <li>✅ 输出结果只包含完全选中的节点（半选节点不包含在结果中）</li>
        <li>✅ 右侧已选区支持搜索和移除功能</li>
      </ul>
    </div>

    <!-- 多选模式演示 -->
    <div class="demo-section">
      <h3>多选模式演示</h3>
      <CascadeSelector
        v-model="multiSelectValue"
        :data="cascadeData"
        :multiple="true"
        @change="handleMultiSelectChange"
        @export="handleExport"
      />
      
      <div class="result-display">
        <h4>选择结果：</h4>
        <p><strong>选中值：</strong> {{ JSON.stringify(multiSelectValue) }}</p>
        <p><strong>选中项数量：</strong> {{ multiSelectItems.length }}</p>
        <div class="selected-items">
          <strong>选中项详情：</strong>
          <div v-for="item in multiSelectItems" :key="item.value" class="item-detail">
            {{ item.label }} ({{ item.value }}) - 级别: {{ item.level }}
          </div>
        </div>
      </div>
    </div>

    <!-- 单选模式演示 -->
    <div class="demo-section">
      <h3>单选模式演示</h3>
      <CascadeSelector
        v-model="singleSelectValue"
        :data="cascadeData"
        :multiple="false"
        @change="handleSingleSelectChange"
      />
      
      <div class="result-display">
        <h4>选择结果：</h4>
        <p><strong>选中值：</strong> {{ singleSelectValue }}</p>
        <p><strong>选中项：</strong> {{ singleSelectItem?.label || '无' }}</p>
      </div>
    </div>

    <!-- 测试场景 -->
    <div class="test-scenarios">
      <h3>测试场景：</h3>
      <div class="scenario-buttons">
        <el-button @click="testScenario1">场景1: 选中北京市（父级）</el-button>
        <el-button @click="testScenario2">场景2: 选中部分区县</el-button>
        <el-button @click="testScenario3">场景3: 选中多个省份</el-button>
        <el-button @click="clearAll">清空所有选择</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElButton } from 'element-plus'
import CascadeSelector from '../../components/CascadeSelector.vue'

// 测试数据
const cascadeData = [
  {
    label: '北京市',
    value: 'beijing',
    children: [
      {
        label: '东城区',
        value: 'dongcheng',
        children: [
          { label: '王府井街道', value: 'wangfujing' },
          { label: '东华门街道', value: 'donghuamen' },
          { label: '建国门街道', value: 'jianguomen' }
        ]
      },
      {
        label: '西城区',
        value: 'xicheng',
        children: [
          { label: '西长安街街道', value: 'xichanganjie' },
          { label: '新街口街道', value: 'xinjiekou' },
          { label: '月坛街道', value: 'yuetan' }
        ]
      },
      {
        label: '朝阳区',
        value: 'chaoyang',
        children: [
          { label: '三里屯街道', value: 'sanlitun' },
          { label: '三间房地区', value: 'sanjiangfang' },
          { label: '东风地区', value: 'dongfeng' },
          { label: '东湖街道', value: 'donghu' },
          { label: '亚运村街道', value: 'yayuncun' },
          { label: '八里庄街道', value: 'balizhuang' },
          { label: '六里屯街道', value: 'liulitun' }
        ]
      },
      {
        label: '海淀区',
        value: 'haidian',
        children: [
          { label: '中关村街道', value: 'zhongguancun' },
          { label: '学院路街道', value: 'xueyuanlu' },
          { label: '清华园街道', value: 'qinghuayuan' }
        ]
      }
    ]
  },
  {
    label: '上海市',
    value: 'shanghai',
    children: [
      {
        label: '黄浦区',
        value: 'huangpu',
        children: [
          { label: '南京东路街道', value: 'nanjingdonglu' },
          { label: '外滩街道', value: 'waitan' },
          { label: '豫园街道', value: 'yuyuan' }
        ]
      },
      {
        label: '徐汇区',
        value: 'xuhui',
        children: [
          { label: '湖南路街道', value: 'hunanlu' },
          { label: '天平路街道', value: 'tianpinglu' },
          { label: '枫林路街道', value: 'fenglinlu' }
        ]
      }
    ]
  },
  {
    label: '广东省',
    value: 'guangdong',
    children: [
      {
        label: '广州市',
        value: 'guangzhou',
        children: [
          { label: '天河区', value: 'tianhe' },
          { label: '越秀区', value: 'yuexiu' },
          { label: '海珠区', value: 'haizhu' }
        ]
      },
      {
        label: '深圳市',
        value: 'shenzhen',
        children: [
          { label: '南山区', value: 'nanshan' },
          { label: '福田区', value: 'futian' },
          { label: '罗湖区', value: 'luohu' }
        ]
      }
    ]
  }
]

// 响应式数据
const multiSelectValue = ref<string[]>([])
const multiSelectItems = ref<any[]>([])
const singleSelectValue = ref<string>('')
const singleSelectItem = ref<any>(null)

// 事件处理
const handleMultiSelectChange = (value: string | string[], items: any[]) => {
  console.log('多选变化:', { value, items })
  multiSelectItems.value = items
}

const handleSingleSelectChange = (value: string | string[], items: any[]) => {
  console.log('单选变化:', { value, items })
  singleSelectItem.value = items[0] || null
}

const handleExport = (items: any[]) => {
  console.log('导出数据:', items)
  alert(`导出 ${items.length} 个选中项`)
}

// 测试场景
const testScenario1 = () => {
  multiSelectValue.value = ['beijing']
}

const testScenario2 = () => {
  multiSelectValue.value = ['dongcheng', 'xicheng', 'sanlitun']
}

const testScenario3 = () => {
  multiSelectValue.value = ['beijing', 'shanghai']
}

const clearAll = () => {
  multiSelectValue.value = []
  singleSelectValue.value = ''
}
</script>

<style scoped>
.demo-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.feature-description {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.feature-description h3 {
  margin-top: 0;
  color: #333;
}

.feature-description ul {
  margin: 8px 0;
  padding-left: 20px;
}

.feature-description li {
  margin: 4px 0;
  color: #666;
}

.demo-section {
  margin-bottom: 32px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #fff;
}

.demo-section h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #333;
}

.result-display {
  margin-top: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 4px;
}

.result-display h4 {
  margin-top: 0;
  margin-bottom: 8px;
  color: #333;
}

.result-display p {
  margin: 4px 0;
  font-family: monospace;
  color: #666;
}

.selected-items {
  margin-top: 8px;
}

.item-detail {
  padding: 4px 8px;
  margin: 2px 0;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
}

.test-scenarios {
  margin-top: 32px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.test-scenarios h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #333;
}

.scenario-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.scenario-buttons .el-button {
  margin: 0;
}
</style>