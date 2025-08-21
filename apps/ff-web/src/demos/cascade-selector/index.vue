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
        <li>🆕 外层搜索功能可选（通过 <code>show-search</code> prop 控制，默认不显示）</li>
        <li>🆕 搜索结果以下拉选择器形式展示，显示完整层级路径</li>
        <li>🆕 选择搜索结果后自动展开到对应层级并选中</li>
      </ul>
    </div>

    <!-- 多选模式演示（带搜索功能） -->
    <div class="demo-section">
      <h3>多选模式演示（带搜索功能）</h3>
      <CascadeSelector
        v-model="multiSelectValue"
        :data="cascadeData"
        :multiple="true"
        :show-search="true"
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

    <!-- 多选模式演示（不带搜索功能） -->
    <div class="demo-section">
      <h3>多选模式演示（不带搜索功能）</h3>
      <CascadeSelector
        v-model="multiSelectValueNoSearch"
        :data="cascadeData"
        :multiple="true"
        :show-search="false"
        @change="handleMultiSelectChangeNoSearch"
        @export="handleExport"
      />
      
      <div class="result-display">
        <h4>选择结果：</h4>
        <p><strong>选中值：</strong> {{ JSON.stringify(multiSelectValueNoSearch) }}</p>
        <p><strong>选中项数量：</strong> {{ multiSelectItemsNoSearch.length }}</p>
        <div class="selected-items">
          <strong>选中项详情：</strong>
          <div v-for="item in multiSelectItemsNoSearch" :key="item.value" class="item-detail">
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
      <h3>五级数据测试场景：</h3>
      <div class="scenario-buttons">
        <el-button @click="testScenario1">场景1: 选中北京市（一级）</el-button>
        <el-button @click="testScenario2">场景2: 选中东城区（二级）</el-button>
        <el-button @click="testScenario3">场景3: 选中王府井街道（三级）</el-button>
        <el-button @click="testScenario4">场景4: 选中王府井社区（四级）</el-button>
        <el-button @click="testScenario5">场景5: 选中具体居委会（五级）</el-button>
        <el-button @click="testScenario6">场景6: 混合选择测试</el-button>
        <el-button @click="testComplexScenario">复杂场景: 取消深层子级</el-button>
        <el-button @click="testIndeterminateState">测试半选状态</el-button>
        <el-button @click="testFourLevelCase">测试4级案例</el-button>
        <el-button @click="clearAll">清空所有选择</el-button>
      </div>
      
      <div class="scenario-description">
        <h4>测试说明：</h4>
        <ul>
          <li><strong>场景1</strong>: 选中北京市，验证所有五级子级都显示选中，但数据只包含 ["beijing"]</li>
          <li><strong>场景2</strong>: 选中东城区，验证该区下所有子级显示选中，数据只包含 ["dongcheng"]</li>
          <li><strong>场景3</strong>: 选中王府井街道，验证该街道下所有子级显示选中</li>
          <li><strong>场景4</strong>: 选中王府井社区，验证该社区下所有居委会显示选中</li>
          <li><strong>场景5</strong>: 选中具体居委会，验证最底层选择</li>
          <li><strong>场景6</strong>: 混合选择不同层级的项目</li>
          <li><strong>复杂场景</strong>: 先选北京市，再取消某个深层居委会，验证展开逻辑</li>
        </ul>
        
        <h4>🆕 搜索功能使用说明：</h4>
        <ul>
          <li><strong>外层搜索</strong>: 在组件顶部的搜索框中输入关键词（如"海淀"、"朝阳"等）</li>
        <li><strong>下拉选择</strong>: 搜索结果以下拉选择器形式展示，显示完整的层级路径</li>
        <li><strong>自动展开</strong>: 选择搜索结果后自动展开到对应层级并选中该选项</li>
        <li><strong>路径显示</strong>: 下拉选项显示完整路径（如"北京市 / 北京市 / 海淀区"）</li>
        <li><strong>智能匹配</strong>: 支持模糊搜索，实时显示匹配结果</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElButton } from 'element-plus'
import CascadeSelector from '../../components/CascadeSelector.vue'

// 五级测试数据（省市区县乡）
const cascadeData = [
  {
    label: '北京市',
    value: 'beijing',
    children: [
      {
        label: '东城区',
        value: 'dongcheng',
        children: [
          {
            label: '王府井街道',
            value: 'wangfujing',
            children: [
              {
                label: '王府井社区',
                value: 'wangfujing_community',
                children: [
                  { label: '王府井第一居委会', value: 'wangfujing_1' },
                  { label: '王府井第二居委会', value: 'wangfujing_2' },
                  { label: '王府井第三居委会', value: 'wangfujing_3' }
                ]
              },
              {
                label: '灯市口社区',
                value: 'dengshikou_community',
                children: [
                  { label: '灯市口第一居委会', value: 'dengshikou_1' },
                  { label: '灯市口第二居委会', value: 'dengshikou_2' }
                ]
              }
            ]
          },
          {
            label: '东华门街道',
            value: 'donghuamen',
            children: [
              {
                label: '东华门社区',
                value: 'donghuamen_community',
                children: [
                  { label: '东华门第一居委会', value: 'donghuamen_1' },
                  { label: '东华门第二居委会', value: 'donghuamen_2' }
                ]
              }
            ]
          },
          {
            label: '建国门街道',
            value: 'jianguomen',
            children: [
              {
                label: '建国门社区',
                value: 'jianguomen_community',
                children: [
                  { label: '建国门第一居委会', value: 'jianguomen_1' },
                  { label: '建国门第二居委会', value: 'jianguomen_2' },
                  { label: '建国门第三居委会', value: 'jianguomen_3' }
                ]
              }
            ]
          }
        ]
      },
      {
        label: '西城区',
        value: 'xicheng',
        children: [
          {
            label: '西长安街街道',
            value: 'xichanganjie',
            children: [
              {
                label: '西长安街社区',
                value: 'xichanganjie_community',
                children: [
                  { label: '西长安街第一居委会', value: 'xichanganjie_1' },
                  { label: '西长安街第二居委会', value: 'xichanganjie_2' }
                ]
              }
            ]
          },
          {
            label: '新街口街道',
            value: 'xinjiekou',
            children: [
              {
                label: '新街口社区',
                value: 'xinjiekou_community',
                children: [
                  { label: '新街口第一居委会', value: 'xinjiekou_1' },
                  { label: '新街口第二居委会', value: 'xinjiekou_2' }
                ]
              }
            ]
          }
        ]
      },
      {
        label: '朝阳区',
        value: 'chaoyang',
        children: [
          {
            label: '三里屯街道',
            value: 'sanlitun',
            children: [
              {
                label: '三里屯社区',
                value: 'sanlitun_community',
                children: [
                  { label: '三里屯第一居委会', value: 'sanlitun_1' },
                  { label: '三里屯第二居委会', value: 'sanlitun_2' }
                ]
              }
            ]
          },
          {
            label: '亚运村街道',
            value: 'yayuncun',
            children: [
              {
                label: '亚运村社区',
                value: 'yayuncun_community',
                children: [
                  { label: '亚运村第一居委会', value: 'yayuncun_1' },
                  { label: '亚运村第二居委会', value: 'yayuncun_2' },
                  { label: '亚运村第三居委会', value: 'yayuncun_3' }
                ]
              }
            ]
          }
        ]
      },
      {
        label: '海淀区',
        value: 'haidian',
        children: [
          {
            label: '中关村街道',
            value: 'zhongguancun',
            children: [
              {
                label: '中关村社区',
                value: 'zhongguancun_community',
                children: [
                  { label: '中关村第一居委会', value: 'zhongguancun_1' },
                  { label: '中关村第二居委会', value: 'zhongguancun_2' }
                ]
              }
            ]
          }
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
          {
            label: '天河区',
            value: 'tianhe',
            children: [
              {
                label: '珠江新城街道',
                value: 'zhujiangxincheng',
                children: [
                  {
                    label: '珠江新城社区',
                    value: 'zhujiangxincheng_community',
                    children: [
                      { label: '珠江新城第一居委会', value: 'zhujiangxincheng_1' },
                      { label: '珠江新城第二居委会', value: 'zhujiangxincheng_2' }
                    ]
                  }
                ]
              },
              {
                label: '天河南街道',
                value: 'tianhenan',
                children: [
                  {
                    label: '天河南社区',
                    value: 'tianhenan_community',
                    children: [
                      { label: '天河南第一居委会', value: 'tianhenan_1' },
                      { label: '天河南第二居委会', value: 'tianhenan_2' }
                    ]
                  }
                ]
              }
            ]
          },
          {
            label: '越秀区',
            value: 'yuexiu',
            children: [
              {
                label: '北京路街道',
                value: 'beijinglu',
                children: [
                  {
                    label: '北京路社区',
                    value: 'beijinglu_community',
                    children: [
                      { label: '北京路第一居委会', value: 'beijinglu_1' },
                      { label: '北京路第二居委会', value: 'beijinglu_2' }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        label: '深圳市',
        value: 'shenzhen',
        children: [
          {
            label: '南山区',
            value: 'nanshan',
            children: [
              {
                label: '南头街道',
                value: 'nantou',
                children: [
                  {
                    label: '南头社区',
                    value: 'nantou_community',
                    children: [
                      { label: '南头第一居委会', value: 'nantou_1' },
                      { label: '南头第二居委会', value: 'nantou_2' }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    label: '江苏省',
    value: 'jiangsu',
    children: [
      {
        label: '南京市',
        value: 'nanjing',
        children: [
          {
            label: '玄武区',
            value: 'xuanwu',
            children: [
              {
                label: '梅园新村街道',
                value: 'meiyuanxincun',
                children: [
                  {
                    label: '梅园新村社区',
                    value: 'meiyuanxincun_community',
                    children: [
                      { label: '梅园新村第一居委会', value: 'meiyuanxincun_1' },
                      { label: '梅园新村第二居委会', value: 'meiyuanxincun_2' }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
]

// 响应式数据
interface SelectedItem {
  label: string;
  value: string;
  level: number;
}

const multiSelectValue = ref<string[]>([])
const multiSelectItems = ref<SelectedItem[]>([])
const multiSelectValueNoSearch = ref<string[]>([])
const multiSelectItemsNoSearch = ref<SelectedItem[]>([])
const singleSelectValue = ref<string>('')
const singleSelectItem = ref<SelectedItem | null>(null)

// 事件处理
const handleMultiSelectChange = (value: string | string[], items: SelectedItem[]) => {
  console.log('多选变化（带搜索）:', { value, items })
  multiSelectItems.value = items
}

const handleMultiSelectChangeNoSearch = (value: string | string[], items: SelectedItem[]) => {
  console.log('多选变化（不带搜索）:', { value, items })
  multiSelectItemsNoSearch.value = items
}

const handleSingleSelectChange = (value: string | string[], items: SelectedItem[]) => {
  console.log('单选变化:', { value, items })
  singleSelectItem.value = items[0] || null
}

const handleExport = (items: SelectedItem[]) => {
  console.log('导出数据:', items)
  alert(`导出 ${items.length} 个选中项`)
}

// 测试场景
const testScenario1 = () => {
  // 场景1: 选中北京市（一级）
  multiSelectValue.value = ['beijing']
  console.log('场景1: 选中北京市，预期所有子级显示选中，数据只包含 ["beijing"]')
}

const testScenario2 = () => {
  // 场景2: 选中东城区（二级）
  multiSelectValue.value = ['dongcheng']
  console.log('场景2: 选中东城区，预期该区下所有子级显示选中，数据只包含 ["dongcheng"]')
}

const testScenario3 = () => {
  // 场景3: 选中王府井街道（三级）
  multiSelectValue.value = ['wangfujing']
  console.log('场景3: 选中王府井街道，预期该街道下所有子级显示选中')
}

const testScenario4 = () => {
  // 场景4: 选中王府井社区（四级）
  multiSelectValue.value = ['wangfujing_community']
  console.log('场景4: 选中王府井社区，预期该社区下所有居委会显示选中')
}

const testScenario5 = () => {
  // 场景5: 选中具体居委会（五级）
  multiSelectValue.value = ['wangfujing_1', 'dengshikou_1', 'zhongguancun_1']
  console.log('场景5: 选中具体居委会，验证最底层选择')
}

const testScenario6 = () => {
  // 场景6: 混合选择不同层级
  multiSelectValue.value = ['guangdong', 'dongcheng', 'sanlitun', 'wangfujing_community', 'zhongguancun_1']
  console.log('场景6: 混合选择不同层级的项目')
}

const testComplexScenario = () => {
  // 复杂场景: 先选北京市，然后模拟取消深层居委会
  multiSelectValue.value = ['beijing']
  console.log('复杂场景: 选中北京市后，请手动取消某个深层居委会，验证展开逻辑')
  setTimeout(() => {
    console.log('提示: 请展开 北京市 > 东城区 > 王府井街道 > 王府井社区，然后取消勾选"王府井第一居委会"')
    console.log('预期结果: 北京市被展开，显示除了"王府井第一居委会"之外的所有其他项目')
  }, 1000)
}

const testIndeterminateState = () => {
  // 测试半选状态: 直接选中东华门第二居委会
  multiSelectValue.value = ['donghuamen_2']
  console.log('测试半选状态: 选中"东华门第二居委会"')
  console.log('预期结果: 北京市、东城区、东华门街道、东华门社区都应该显示半选状态（橙色方框）')
  console.log('数据应该只包含: ["donghuamen_2"]')
}

const testFourLevelCase = () => {
  // 测试4级案例: 选中王府井社区（第4级）
  multiSelectValue.value = ['wangfujing_community']
  console.log('\n=== 测试4级案例 ===')
  console.log('操作: 选中"王府井社区"（第4级）')
  console.log('预期结果:')
  console.log('1. 王府井社区下的所有居委会（第5级）都应该显示为选中状态')
  console.log('2. 北京市、东城区、王府井街道应该显示半选状态（橙色方框）')
  console.log('3. 数据应该只包含: ["wangfujing_community"]')
  console.log('4. 已选区域应该只显示: "王府井社区"')
  
  setTimeout(() => {
    console.log('\n请验证以下内容:')
    console.log('✓ 王府井第一居委会 - 应该显示选中（蓝色勾选）')
    console.log('✓ 王府井第二居委会 - 应该显示选中（蓝色勾选）')
    console.log('✓ 王府井第三居委会 - 应该显示选中（蓝色勾选）')
    console.log('✓ 北京市 - 应该显示半选（橙色方框）')
    console.log('✓ 东城区 - 应该显示半选（橙色方框）')
    console.log('✓ 王府井街道 - 应该显示半选（橙色方框）')
    console.log('✓ 王府井社区 - 应该显示选中（蓝色勾选）')
  }, 500)
}

const clearAll = () => {
  multiSelectValue.value = []
  singleSelectValue.value = ''
  console.log('清空所有选择')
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