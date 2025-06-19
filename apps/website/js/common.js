// 创建Vue应用的通用配置和组件
const createApp = (options) => {
    const app = Vue.createApp({
        data() {
            return {
                contactModalVisible: false, // 确保初始值为false
                menuActive: false, // 移动端菜单状态
                dropdownActive: false, // 产品下拉菜单状态
                contactForm: {
                    name: '',
                    company: '',
                    companyType: '',
                    position: '',
                    phone: '',
                    email: '',
                    interests: [],
                    message: '',
                    agreePolicy: false
                },
                ...options.data()
            };
        },
        methods: {
            // 显示联系我们弹窗
            showContactModal() {
                this.contactModalVisible = true;
            },

            // 隐藏联系我们弹窗
            hideContactModal() {
                this.contactModalVisible = false;
            },

            // 切换移动端菜单
            toggleMenu() {
                this.menuActive = !this.menuActive;
                // 如果关闭菜单，同时关闭下拉菜单
                if (!this.menuActive) {
                    this.dropdownActive = false;
                }
                // 切换菜单按钮的样式
                const menuToggle = document.querySelector('.menu-toggle');
                if (menuToggle) {
                    menuToggle.classList.toggle('active');
                }
            },

            // 切换产品下拉菜单
            toggleDropdown(event) {
                // 在移动端时才需要手动切换下拉菜单
                if (window.innerWidth <= 768) {
                    event.preventDefault();
                    this.dropdownActive = !this.dropdownActive;
                }
            },

            // 提交联系表单
            submitContactForm() {
                // 表单验证
                if (!this.contactForm.name) {
                    alert('请填写姓名');
                    return;
                }
                if (!this.contactForm.company) {
                    alert('请填写公司名称');
                    return;
                }
                if (!this.contactForm.companyType) {
                    alert('请选择公司类型');
                    return;
                }
                if (!this.contactForm.position) {
                    alert('请填写职位');
                    return;
                }
                if (!this.contactForm.phone) {
                    alert('请填写电话');
                    return;
                }
                if (!this.contactForm.email) {
                    alert('请填写邮箱');
                    return;
                }
                if (this.contactForm.interests.length === 0) {
                    alert('请选择至少一个您想了解的内容');
                    return;
                }
                if (!this.contactForm.agreePolicy) {
                    alert('请阅读并同意隐私政策');
                    return;
                }

                // 在实际应用中，这里会发送表单数据到服务器
                console.log('提交表单数据:', this.contactForm);

                // 模拟提交成功
                alert('提交成功！我们会尽快与您联系。');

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
                    agreePolicy: false
                };
                this.hideContactModal();
            },
            jump(type) {
                switch (type) {
                    case '1':
                        window.open('https://beian.miit.gov.cn/#/Integrated/index', '_blank');
                        break;
                    case '2':
                        window.open('https://beian.mps.gov.cn/#/query/webSearch', '_blank');
                        break;
                    case '3':
                        window.open('https://www.flowfusion.cn/image/yyzz.png', '_blank');
                        break;
                    case 'sdkPrivacyPolicy':
                        window.open('https://www.flowfusion.cn/sdk-privacy-policy', '_blank');
                        break;
                    case 'sdkUserAgreement':
                        window.open('https://www.flowfusion.cn/sdk-user-agreement', '_blank');
                        break;
                    default:
                        break;
                }
            },

            ...options.methods
        },
        mounted() {
            // 响应式导航栏处理
            const handleResize = () => {
                // 如果屏幕宽度大于768px，重置菜单状态
                if (window.innerWidth > 768) {
                    this.menuActive = false;
                    this.dropdownActive = false;
                    const menuToggle = document.querySelector('.menu-toggle');
                    if (menuToggle) {
                        menuToggle.classList.remove('active');
                    }
                }
            };

            window.addEventListener('resize', handleResize);
            handleResize(); // 初始化时调用一次

            // 确保弹窗在页面加载时不显示
            this.contactModalVisible = false;

            // 点击页面其他区域关闭菜单
            document.addEventListener('click', (event) => {
                // 如果点击的不是菜单按钮、导航菜单或其子元素
                const menuToggle = document.querySelector('.menu-toggle');
                const nav = document.querySelector('.nav');
                if (this.menuActive &&
                    !event.target.closest('.menu-toggle') &&
                    !event.target.closest('.nav')) {
                    this.menuActive = false;
                    this.dropdownActive = false;
                    if (menuToggle) {
                        menuToggle.classList.remove('active');
                    }
                }
            });

            // 调用传入的mounted钩子
            if (options.mounted) {
                options.mounted.call(this);
            }
        },
        unmounted() {
            window.removeEventListener('resize', handleResize);
            document.removeEventListener('click', this.handleDocumentClick);

            // 调用传入的unmounted钩子
            if (options.unmounted) {
                options.unmounted.call(this);
            }
        }
    });

    return app;
};

// 导航栏产品下拉菜单交互
document.addEventListener('DOMContentLoaded', function () {
    // 获取产品导航项
    const productNavItem = document.querySelector('.nav li:nth-child(2)');

    // 下拉菜单通过CSS hover效果控制显示和隐藏
});