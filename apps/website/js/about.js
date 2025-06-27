// 初始化关于页面Vue应用
document.addEventListener('DOMContentLoaded', () => {
  const { createApp } = Vue;
  const app = createApp({
    data() {
      return {
        // 关于页面特定的数据
        activePartnerCategory: 'yx',
        partnerLogos: {
          yx: [
            {
              name: '动能无线',
              url: '/website/image/partner/yx-dnwx.png',
            },
            {
              name: '巨人网络',
              url: '/website/image/partner/yx-jrwl.png',
            },
            {
              name: '流连互娱',
              url: '/website/image/partner/yx-llhy.png',
            },
            {
              name: '英雄游戏',
              url: '/website/image/partner/yx-yxyx.png',
            },
            {
              name: '益世界',
              url: '/website/image/partner/yx-ysj.png',
            },
            {
              name: '西山居',
              url: '/website/image/partner/yx-xsj.png',
            },
          ],
          dls: [
            {
              name: '百盛集团',
              url: '/website/image/partner/dls-bt.png',
            },
            {
              name: '麦当劳',
              url: '/website/image/partner/dls-mdl.png',
            },
            {
              name: '乐动力',
              url: '/website/image/partner/dls-ldl.png',
            },
            {
              name: '瑞幸咖啡',
              url: '/website/image/partner/dls-rx.png',
            },
            {
              name: '享物说',
              url: '/website/image/partner/dls-xws.png',
            },
            {
              name: '永辉超市',
              url: '/website/image/partner/dls-yhcs.png',
            },
          ],
          jr: [
            {
              name: '和讯',
              url: '/website/image/partner/jr-hx.png',
            },
            {
              name: '泰康',
              url: '/website/image/partner/jr-tk.png',
            },
            {
              name: '中国人寿',
              url: '/website/image/partner/jr-zgrs.png',
            },
            {
              name: '中国银行',
              url: '/website/image/partner/jr-zgyh.png',
            },
            {
              name: '招商信诺',
              url: '/website/image/partner/jr-zs.png',
            },
            {
              name: '中邮消费金融',
              url: '/website/image/partner/jr-zy.png',
            },
          ],
          jlhk: [
            {
              name: '春秋航空',
              url: '/website/image/partner/jlhk-cq.png',
            },
            {
              name: '滴滴',
              url: '/website/image/partner/jlhk-dd.png',
            },
            {
              name: '华住集团',
              url: '/website/image/partner/jlhk-hz.png',
            },
            {
              name: '深圳航空',
              url: '/website/image/partner/jlhk-szhk.png',
            },
            {
              name: '厦门航空',
              url: '/website/image/partner/jlhk-xmhk.png',
            },
            {
              name: '马蜂窝',
              url: '/website/image/partner/jlhk-mfw.png',
            },
          ],
          ds: [
            {
              name: 'DIOR',
              url: '/website/image/partner/ds-dior.png',
            },
            {
              name: 'GUCCI',
              url: '/website/image/partner/ds-gucci.png',
            },
            {
              name: '环球易购',
              url: '/website/image/partner/ds-hqyg.png',
            },
            {
              name: 'LOUIS VUITTON',
              url: '/website/image/partner/ds-Lv.png',
            },
            {
              name: 'OLIGHT',
              url: '/website/image/partner/ds-olight.png',
            },
            {
              name: '微软',
              url: '/website/image/partner/ds-wr.png',
            },
          ],
          nrsj: [
            {
              name: 'CSDN',
              url: '/website/image/partner/nrsj-csdn.png',
            },
            {
              name: '虎扑',
              url: '/website/image/partner/nrsj-hp.png',
            },
            {
              name: '荔枝FM',
              url: '/website/image/partner/nrsj-lz.png',
            },
            {
              name: '美篇',
              url: '/website/image/partner/nrsj-mp.png',
            },
            {
              name: '蜻蜓FM',
              url: '/website/image/partner/nrsj-qtfm.png',
            },
            {
              name: '追书神器',
              url: '/website/image/partner/nrsj-zssq.png',
            },
          ],
          jy: [
            {
              name: '火花思维',
              url: '/website/image/partner/jy-hhsw.png',
            },
            {
              name: '海文考研',
              url: '/website/image/partner/jy-hwky.png',
            },
            {
              name: 'VIP KID',
              url: '/website/image/partner/jy-vip-kid.png',
            },
            {
              name: '英孚教育',
              url: '/website/image/partner/jy-yfjy.png',
            },
            {
              name: '跟谁学',
              url: '/website/image/partner/jy-gsx.png',
            },
            {
              name: '新东方',
              url: '/website/image/partner/jy-xdf.png',
            },
          ],
          fw: [
            {
              name: 'BAYER',
              url: '/website/image/partner/fw-bayer.png',
            },
            {
              name: '斗米',
              url: '/website/image/partner/fw-dm.png',
            },
            {
              name: '酷开网路',
              url: '/website/image/partner/fw-kkwr.png',
            },
            {
              name: '墨迹天气',
              url: '/website/image/partner/fw-mjtq.png',
            },
            {
              name: '中国移动',
              url: '/website/image/partner/fw-zgyd.png',
            },
            {
              name: '自如网',
              url: '/website/image/partner/fw-zr.png',
            },
          ],
        },
      };
    },
    methods: {
      // 切换合作伙伴类别
      switchPartnerCategory(category) {
        // 类别名称映射
        const categoryMap = {
          游戏: 'yx',
          大零售: 'dls',
          金融: 'jr',
          酒旅航空: 'jlhk',
          电商: 'ds',
          内容社交: 'nrsj',
          教育: 'jy',
          服务: 'fw',
        };

        // 设置当前活动类别
        this.activePartnerCategory = categoryMap[category] || 'yx';
      },
    },
    mounted() {
      // 为合作伙伴类别添加点击事件
      const categoryElements = document.querySelectorAll(
        '.partner-categories .category'
      );
      categoryElements.forEach((element) => {
        element.addEventListener('click', () => {
          const category = element.textContent.trim();
          this.switchPartnerCategory(category);

          // 更新UI，添加选中样式
          categoryElements.forEach((el) => el.classList.remove('active'));
          element.classList.add('active');
        });
      });

      // 初始化时选中第一个类别
      if (categoryElements.length > 0) {
        categoryElements[0].classList.add('active');
      }

      // 添加滚动动画效果
      const animateOnScroll = () => {
        const elements = document.querySelectorAll('.intro-content p');

        elements.forEach((element) => {
          const elementTop = element.getBoundingClientRect().top;
          const elementBottom = element.getBoundingClientRect().bottom;
          const isVisible =
            elementTop < window.innerHeight && elementBottom > 0;

          if (isVisible) {
            element.classList.add('animate');
          }
        });
      };

      window.addEventListener('scroll', animateOnScroll);
      animateOnScroll(); // 初始化时调用一次
    },
    unmounted() {
      window.removeEventListener('scroll', animateOnScroll);
    },
  });

  app.mount('#app');
});
