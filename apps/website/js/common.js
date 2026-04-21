// 创建Vue应用的通用配置和组件
// Message 组件 - 参考 Element Plus 的 Message 组件设计
// 提供成功、警告、失败等多种状态的消息提示
class Message {
  constructor() {
    this.instances = [];
    this.zIndex = 2000;
    this.offset = 20;
    this.createContainer();
  }

  // 创建消息容器
  createContainer() {
    if (document.getElementById('message-container')) return;

    const container = document.createElement('div');
    container.id = 'message-container';
    container.style.cssText = `
      position: fixed;
      top: 20px;
      left: 0;
      right: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      z-index: ${this.zIndex};
      pointer-events: none;
    `;
    document.body.appendChild(container);
  }

  // 显示消息
  show(options) {
    if (typeof options === 'string') {
      options = { message: options };
    }

    const config = {
      type: 'info',
      message: '',
      duration: 3000,
      showClose: false,
      center: false,
      dangerouslyUseHTMLString: false,
      ...options,
    };

    const instance = this.createInstance(config);
    this.instances.push(instance);
    this.updatePositions();

    // 自动关闭
    if (config.duration > 0) {
      setTimeout(() => {
        this.close(instance);
      }, config.duration);
    }

    return instance;
  }

  // 创建消息实例
  createInstance(config) {
    const messageEl = document.createElement('div');
    const id =
      'message_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

    messageEl.id = id;
    messageEl.className = `message message--${config.type}`;
    messageEl.style.cssText = `
      display: flex;
      align-items: center;
      min-width: 380px;
      max-width: 600px;
      padding: 15px 20px;
      margin-bottom: 10px;
      background-color: #fff;
      border: 1px solid #ebeef5;
      border-radius: 4px;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      font-size: 14px;
      line-height: 1.4;
      position: relative;
      transition: all 0.3s ease;
      pointer-events: auto;
      opacity: 0;
      transform: translateY(-100%);
    `;

    // 设置类型样式
    this.setTypeStyle(messageEl, config.type);

    // 创建图标
    const iconEl = this.createIcon(config.type);
    messageEl.appendChild(iconEl);

    // 创建消息内容
    const contentEl = document.createElement('span');
    contentEl.className = 'message__content';
    contentEl.style.cssText = `
      margin-left: 10px;
      flex: 1;
    `;

    if (config.dangerouslyUseHTMLString) {
      contentEl.innerHTML = config.message;
    } else {
      contentEl.textContent = config.message;
    }

    messageEl.appendChild(contentEl);

    // 创建关闭按钮
    if (config.showClose) {
      const closeEl = this.createCloseButton();
      closeEl.onclick = () => this.close({ id, element: messageEl });
      messageEl.appendChild(closeEl);
    }

    // 居中样式
    if (config.center) {
      contentEl.style.textAlign = 'center';
    }

    const container = document.getElementById('message-container');
    container.appendChild(messageEl);

    // 触发动画
    setTimeout(() => {
      messageEl.style.opacity = '1';
      messageEl.style.transform = 'translateY(0)';
    }, 10);

    return {
      id,
      element: messageEl,
      config,
    };
  }

  // 设置类型样式
  setTypeStyle(element, type) {
    const styles = {
      success: {
        borderColor: '#e1f3d8',
        backgroundColor: '#f0f9ff',
        color: '#67c23a',
      },
      warning: {
        borderColor: '#faecd8',
        backgroundColor: '#fdf6ec',
        color: '#e6a23c',
      },
      error: {
        borderColor: '#fde2e2',
        backgroundColor: '#fef0f0',
        color: '#f56c6c',
      },
      info: {
        borderColor: '#e1f3d8',
        backgroundColor: '#f4f4f5',
        color: '#909399',
      },
    };

    const style = styles[type] || styles.info;
    element.style.borderColor = style.borderColor;
    element.style.backgroundColor = style.backgroundColor;
    element.style.color = style.color;
  }

  // 创建图标
  createIcon(type) {
    const iconEl = document.createElement('i');
    iconEl.className = 'message__icon';
    iconEl.style.cssText = `
      font-size: 16px;
      font-style: normal;
      display: inline-block;
    `;

    const icons = {
      success: '✓',
      warning: '⚠',
      error: '✕',
      info: 'ℹ',
    };

    iconEl.textContent = icons[type] || icons.info;
    return iconEl;
  }

  // 创建关闭按钮
  createCloseButton() {
    const closeEl = document.createElement('i');
    closeEl.className = 'message__close';
    closeEl.style.cssText = `
      font-size: 16px;
      font-style: normal;
      margin-left: 15px;
      cursor: pointer;
      color: #c0c4cc;
      transition: color 0.2s;
    `;
    closeEl.textContent = '✕';

    closeEl.onmouseenter = () => {
      closeEl.style.color = '#909399';
    };

    closeEl.onmouseleave = () => {
      closeEl.style.color = '#c0c4cc';
    };

    return closeEl;
  }

  // 关闭消息
  close(instance) {
    const index = this.instances.findIndex((item) => item.id === instance.id);
    if (index === -1) return;

    const messageEl = instance.element;
    messageEl.style.opacity = '0';
    messageEl.style.transform = 'translateY(-100%)';

    setTimeout(() => {
      if (messageEl.parentNode) {
        messageEl.parentNode.removeChild(messageEl);
      }
      this.instances.splice(index, 1);
      this.updatePositions();
    }, 300);
  }

  // 更新位置
  updatePositions() {
    this.instances.forEach((instance, index) => {
      const top = this.offset + index * (instance.element.offsetHeight + 10);
      instance.element.style.top = top + 'px';
    });
  }

  // 关闭所有消息
  closeAll() {
    this.instances.forEach((instance) => {
      this.close(instance);
    });
  }

  // 成功消息
  success(message, options = {}) {
    return this.show({
      type: 'success',
      message,
      ...options,
    });
  }

  // 警告消息
  warning(message, options = {}) {
    return this.show({
      type: 'warning',
      message,
      ...options,
    });
  }

  // 错误消息
  error(message, options = {}) {
    return this.show({
      type: 'error',
      message,
      ...options,
    });
  }

  // 信息消息
  info(message, options = {}) {
    return this.show({
      type: 'info',
      message,
      ...options,
    });
  }
}

// 创建全局实例
const messageInstance = new Message();

// 导出便捷方法
const message = {
  success: (msg, options) => messageInstance.success(msg, options),
  warning: (msg, options) => messageInstance.warning(msg, options),
  error: (msg, options) => messageInstance.error(msg, options),
  info: (msg, options) => messageInstance.info(msg, options),
  show: (options) => messageInstance.show(options),
  close: (instance) => messageInstance.close(instance),
  closeAll: () => messageInstance.closeAll(),
};

// 将message挂载到全局
window.Message = Message;
window.message = message;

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
          agreePolicy: false,
        },
        ...options.data(),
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
          message.warning('请填写姓名');
          return;
        }
        if (!this.contactForm.company) {
          message.warning('请填写公司名称');
          return;
        }
        if (!this.contactForm.companyType) {
          message.warning('请选择公司类型');
          return;
        }
        if (!this.contactForm.position) {
          message.warning('请填写职位');
          return;
        }
        if (!this.contactForm.phone) {
          message.warning('请填写电话');
          return;
        }
        // 验证手机号格式
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(this.contactForm.phone)) {
          message.warning('请填写正确的手机号格式');
          return;
        }
        if (!this.contactForm.email) {
          message.warning('请填写邮箱');
          return;
        }
        // 验证邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(this.contactForm.email)) {
          message.warning('请填写正确的邮箱格式');
          return;
        }
        if (this.contactForm.interests.length === 0) {
          message.warning('请选择至少一个您想了解的内容');
          return;
        }
        if (!this.contactForm.agreePolicy) {
          message.warning('请阅读并同意法律协议');
          return;
        }

        http
          .post('/api/v1/save_custom_ad', {
            user_name: this.contactForm.name,
            phone_number: Number(this.contactForm.phone),
            email: this.contactForm.email,
            position: this.contactForm.position,
            company: this.contactForm.company,
            company_type: this.contactForm.companyType,
            require_type: this.contactForm.interests.join(','),
            message: this.contactForm.message,
          })
          .then((res) => {
            message.success('提交成功！我们会尽快与您联系。');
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
          })
          .catch((error) => {
            message.error(error.message);
          });
      },
      jump(type) {
        const baseUrl = window.location.origin;
        switch (type) {
          case '1':
            window.open('https://beian.miit.gov.cn', '_blank');
            break;
          case '2':
            window.open(
              'https://beian.mps.gov.cn/#/query/webSearch?code=11010502058561',
              '_blank'
            );
            break;
          case '3':
            window.open(
              `${baseUrl}/website/image/yyzz.jpg`,
              '_blank'
            );
            break;
          case '4':
            // 同窗口跳转，保留浏览器 history（返回可回到上一页）
            window.location.assign('./home.html');
            break;
          case '5':
            window.location.assign(`${baseUrl}/ff-web/register`);
            break;
          case '6':
            window.location.assign(`${baseUrl}/ff-web/login`);
            break;
          case '7':
            if (!window.location.href.includes('home.html')) {
              window.location.assign(baseUrl);
            }
            break;
          default:
            break;
        }
      },

      ...options.methods,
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
        if (
          this.menuActive &&
          !event.target.closest('.menu-toggle') &&
          !event.target.closest('.nav')
        ) {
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
    },
  });

  return app;
};

// 导航栏产品下拉菜单交互
document.addEventListener('DOMContentLoaded', function () {
  // 获取产品导航项
  const productNavItem = document.querySelector('.nav li:nth-child(2)');

  // 下拉菜单通过CSS hover效果控制显示和隐藏
});

// 将createApp函数导出到全局作用域
window.createApp = createApp;
