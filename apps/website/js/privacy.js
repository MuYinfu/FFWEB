// 初始化关于页面Vue应用
document.addEventListener('DOMContentLoaded', () => {
  const app = createApp({
    data() {
      return {
        contactModalVisible: false,
        contactForm: {
          name: '',
          company: '',
          companyType: '',
          position: '',
          phone: '',
          email: '',
          interests: [],
          message: '',
          agreePolicy: false,
        },
        // 各政策菜单项的展开/折叠状态
        activePolicies: {
          privacyPolicy: false,
          developerGuidelines: false,
          sdkUsageInstructions: false,
          sdkprivacyPolicy: false,
          sdkPermissionExplanation: false,
          thirdPartyDataSharingList: false,
          userAgreement: true,
        },
      };
    },
    methods: {
      // 切换政策菜单项的展开/折叠状态
      togglePolicy(policyKey) {
        // 如果当前项已经激活，检查是否有其他激活项
        if (this.activePolicies[policyKey]) {
          // 计算当前激活的政策数量
          const activeCount = Object.values(this.activePolicies).filter(
            (value) => value
          ).length;
          // 如果只有一项激活，则不允许取消
          if (activeCount <= 1) {
            return; // 不执行取消操作
          }
        }

        // 先将所有政策设为非激活状态
        for (const key in this.activePolicies) {
          this.activePolicies[key] = false;
        }

        // 然后将当前点击的政策设为激活状态
        this.activePolicies[policyKey] = true;
      },
      showContactModal() {
        this.contactModalVisible = true;
        document.body.style.overflow = 'hidden'; // 防止背景滚动
      },
      hideContactModal() {
        this.contactModalVisible = false;
        document.body.style.overflow = ''; // 恢复背景滚动
      },
      submitContactForm() {
        // 表单验证
        if (
          !this.contactForm.name ||
          !this.contactForm.company ||
          !this.contactForm.companyType ||
          !this.contactForm.position ||
          !this.contactForm.phone ||
          !this.contactForm.email ||
          this.contactForm.interests.length === 0 ||
          !this.contactForm.agreePolicy
        ) {
          alert('请填写所有必填字段');
          return;
        }

        // 这里可以添加表单提交逻辑，例如发送到后端API
        console.log('提交表单数据:', this.contactForm);

        // 模拟提交成功
        alert('表单提交成功！我们将尽快与您联系。');

        // 重置表单并关闭弹窗
        this.contactForm = {
          name: '',
          company: '',
          companyType: '',
          position: '',
          phone: '',
          email: '',
          interests: [],
          message: '',
          agreePolicy: false,
        };
        this.hideContactModal();
      },
    },
    mounted() {
      console.log('Vue app mounted, checking URL params...');
      console.log(window.location);

      // 检查URL参数中是否包含tag参数
      const urlParams = new URLSearchParams(window.location.search);
      const tagParam = urlParams.get('tag');
      console.log('Tag parameter:', tagParam);

      // 如果tag参数存在且是activePolicies中的有效属性名，则自动调用togglePolicy
      if (
        tagParam &&
        Object.prototype.hasOwnProperty.call(this.activePolicies, tagParam)
      ) {
        console.log('Auto-toggling policy:', tagParam);
        this.togglePolicy(tagParam);
      }
    },
  });
  app.mount('#app');
});
