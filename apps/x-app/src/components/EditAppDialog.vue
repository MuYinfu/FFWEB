<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="formData" label-width="100px" :rules="formRules" ref="editFormRef">
      <el-form-item label="应用名称" prop="name">
        <el-input v-model="formData.name" />
      </el-form-item>
      <el-form-item label="应用类型" prop="type">
        <el-select v-model="formData.type" placeholder="请选择应用类型">
          <!-- TODO: 实际的应用类型选项 -->
          <el-option label="小说阅读" value="novel" />
          <el-option label="其他类型" value="other" />
        </el-select>
      </el-form-item>
      <el-form-item label="OS" prop="os">
        <el-select v-model="formData.os" placeholder="请选择OS">
          <!-- TODO: 实际的OS选项 -->
          <el-option label="iOS" value="ios" />
          <el-option label="Android" value="android" />
        </el-select>
      </el-form-item>
      <!-- TODO: 根据原型图添加其他表单项 -->
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineExpose, watch } from 'vue'
import type { ElForm } from 'element-plus' // 导入 ElForm 类型

const visible = ref(false)
const dialogTitle = ref('创建应用')

interface FormData {
  name: string;
  type: string;
  os: string;
  // TODO: 添加其他表单字段
}

const initialFormData: FormData = {
  name: '',
  type: '',
  os: '',
}

const formData = ref<FormData>({ ...initialFormData })
const isEditMode = ref(false)
const editFormRef = ref<InstanceType<typeof ElForm> | null>(null) // 表单引用

// 表单验证规则
const formRules = ref({
  name: [
    { required: true, message: '请输入应用名称', trigger: 'blur' },
  ],
  type: [
    { required: true, message: '请选择应用类型', trigger: 'change' },
  ],
  os: [
    { required: true, message: '请选择OS', trigger: 'change' },
  ],
  // TODO: 添加其他字段的验证规则
})

// 监听currentApp的变化来填充表单（如果是编辑模式）
const currentApp = ref<any>(null) // 用于存放当前编辑的应用数据

watch(currentApp, (newVal) => {
  if (newVal) {
    // 如果传入了应用数据，则是编辑模式，填充表单
    formData.value = { ...newVal }
    dialogTitle.value = '编辑应用'
    isEditMode.value = true
  } else {
    // 如果没有传入应用数据，则是创建模式，清空表单
    formData.value = { ...initialFormData }
    dialogTitle.value = '创建应用'
    isEditMode.value = false
  }
}, { immediate: true })

const open = (app?: any) => {
  currentApp.value = app
  visible.value = true
  // 在dialog打开动画结束后重置表单验证状态
  // ElForm的resetFields方法需要在组件渲染后才能调用
  // 可以考虑使用nextTick或监听dialog的opened事件
  // nextTick(() => {
  //     editFormRef.value?.resetFields()
  // })
}

const handleClose = () => {
  console.log('EditAppDialog closed')
  currentApp.value = null
  // 关闭时重置表单验证状态
  if (editFormRef.value) {
      editFormRef.value.resetFields()
  }
}

const handleConfirm = () => {
  console.log('EditAppDialog confirmed', formData.value)

  // 触发表单验证
  editFormRef.value?.validate((valid) => {
    if (valid) {
      console.log('表单验证通过')
      // TODO: 根据isEditMode执行创建或编辑应用的API请求
      if (isEditMode.value) {
        console.log('执行编辑逻辑')
      } else {
        console.log('执行创建逻辑')
      }
      visible.value = false
      // TODO: 根据API请求结果，刷新列表或显示提示信息
    } else {
      console.log('表单验证失败')
      // TODO: 显示验证失败提示
    }
  })
}

defineExpose({ visible, open })
</script> 