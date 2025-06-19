// 初始化首页Vue应用
document.addEventListener('DOMContentLoaded', () => {
    const app = createApp({
        data() {
            return {
                // 首页特定的数据
                activeVisionTab: 'qqfg', // 默认选中全球覆盖tab
                activePartnerCategory: 'yx',
                partnerLogos: {
                    'yx': [
                        {
                            name: '动能无线',
                            url: './image/partner/yx-dnwx.png'
                        },
                        {
                            name: '巨人网络',
                            url: './image/partner/yx-jrwl.png'
                        },
                        {
                            name: '流连互娱',
                            url: './image/partner/yx-llhy.png'
                        },
                        {
                            name: '英雄游戏',
                            url: './image/partner/yx-yxyx.png'
                        },
                        {
                            name: '益世界',
                            url: './image/partner/yx-ysj.png'
                        },
                        {
                            name: '西山居',
                            url: './image/partner/yx-xsj.png'
                        }
                    ],
                    'dls': [
                        {
                            name: '百盛集团',
                            url: './image/partner/dls-bt.png'
                        },
                        {
                            name: '麦当劳',
                            url: './image/partner/dls-mdl.png'
                        },
                        {
                            name: '乐动力',
                            url: './image/partner/dls-ldl.png'
                        },
                        {
                            name: '瑞幸咖啡',
                            url: './image/partner/dls-rx.png'
                        },
                        {
                            name: '享物说',
                            url: './image/partner/dls-xws.png'
                        },
                        {
                            name: '永辉超市',
                            url: './image/partner/dls-yhcs.png'
                        }
                    ],
                    'jr': [
                        {
                            name: '和讯',
                            url: './image/partner/jr-hx.png'
                        },
                        {
                            name: '泰康',
                            url: './image/partner/jr-tk.png'
                        },
                        {
                            name: '中国人寿',
                            url: './image/partner/jr-zgrs.png'
                        },
                        {
                            name: '中国银行',
                            url: './image/partner/jr-zgyh.png'
                        },
                        {
                            name: '招商信诺',
                            url: './image/partner/jr-zs.png'
                        },
                        {
                            name: '中邮消费金融',
                            url: './image/partner/jr-zy.png'
                        }
                    ],
                    'jlhk': [
                        {
                            name: '春秋航空',
                            url: './image/partner/jlhk-cq.png'
                        },
                        {
                            name: '滴滴',
                            url: './image/partner/jlhk-dd.png'
                        },
                        {
                            name: '华住集团',
                            url: './image/partner/jlhk-hz.png'
                        },
                        {
                            name: '深圳航空',
                            url: './image/partner/jlhk-szhk.png'
                        },
                        {
                            name: '厦门航空',
                            url: './image/partner/jlhk-xmhk.png'
                        },
                        {
                            name: '马蜂窝',
                            url: './image/partner/jlhk-mfw.png'
                        }
                    ],
                    'ds': [
                        {
                            name: 'DIOR',
                            url: './image/partner/ds-dior.png'
                        },
                        {
                            name: 'GUCCI',
                            url: './image/partner/ds-gucci.png'
                        },
                        {
                            name: '环球易购',
                            url: './image/partner/ds-hqyg.png'
                        },
                        {
                            name: 'LOUIS VUITTON',
                            url: './image/partner/ds-Lv.png'
                        },
                        {
                            name: 'OLIGHT',
                            url: './image/partner/ds-olight.png'
                        },
                        {
                            name: '微软',
                            url: './image/partner/ds-wr.png'
                        }
                    ],
                    'nrsj': [
                        {
                            name: 'CSDN',
                            url: './image/partner/nrsj-csdn.png'
                        },
                        {
                            name: '虎扑',
                            url: './image/partner/nrsj-hp.png'
                        },
                        {
                            name: '荔枝FM',
                            url: './image/partner/nrsj-lz.png'
                        },
                        {
                            name: '美篇',
                            url: './image/partner/nrsj-mp.png'
                        },
                        {
                            name: '蜻蜓FM',
                            url: './image/partner/nrsj-qtfm.png'
                        },
                        {
                            name: '追书神器',
                            url: './image/partner/nrsj-zssq.png'
                        }
                    ],
                    'jy': [
                        {
                            name: '火花思维',
                            url: './image/partner/jy-hhsw.png'
                        },
                        {
                            name: '海文考研',
                            url: './image/partner/jy-hwky.png'
                        },
                        {
                            name: 'VIP KID',
                            url: './image/partner/jy-vip-kid.png'
                        },
                        {
                            name: '英孚教育',
                            url: './image/partner/jy-yfjy.png'
                        },
                        {
                            name: '跟谁学',
                            url: './image/partner/jy-gsx.png'
                        },
                        {
                            name: '新东方',
                            url: './image/partner/jy-xdf.png'
                        }

                    ],
                    'fw': [{
                        name: 'BAYER',
                        url: './image/partner/fw-bayer.png'
                    },
                    {
                        name: '斗米',
                        url: './image/partner/fw-dm.png'
                    },
                    {
                        name: '酷开网路',
                        url: './image/partner/fw-kkwr.png'
                    },
                    {
                        name: '墨迹天气',
                        url: './image/partner/fw-mjtq.png',

                    },
                    {
                        name: '中国移动',
                        url: './image/partner/fw-zgyd.png'
                    },
                    {
                        name: '自如网',
                        url: './image/partner/fw-zr.png'
                    }
                    ]
                }
            };
        },
        methods: {
            // 切换全球视野tab
            switchVisionTab(tabId) {
                this.activeVisionTab = tabId;
            },

            // 切换合作伙伴类别
            switchPartnerCategory(category) {
                // 类别名称映射
                const categoryMap = {
                    '游戏': 'yx',
                    '大零售': 'dls',
                    '金融': 'jr',
                    '酒旅航空': 'jlhk',
                    '电商': 'ds',
                    '内容社交': 'nrsj',
                    '教育': 'jy',
                    '服务': 'fw'
                };

                // 设置当前活动类别
                this.activePartnerCategory = categoryMap[category] || 'yx';
            },

            // 滚动到指定部分
            scrollToSection(sectionId) {
                const section = document.getElementById(sectionId);
                if (section) {
                    section.scrollIntoView({ behavior: 'smooth' });
                }
            },
            jumpAbout() {
                window.location.href = './about.html'
            }
        },
        mounted() {
            // 为合作伙伴类别添加点击事件
            const categoryElements = document.querySelectorAll('.partner-categories .category');
            categoryElements.forEach(element => {
                element.addEventListener('click', () => {
                    const category = element.textContent.trim();
                    this.switchPartnerCategory(category);

                    // 更新UI，添加选中样式
                    categoryElements.forEach(el => el.classList.remove('active'));
                    element.classList.add('active');
                });
            });

            // 初始化时选中第一个类别
            if (categoryElements.length > 0) {
                categoryElements[0].classList.add('active');
            }

            // 添加滚动动画效果
            const animateOnScroll = () => {
                const elements = document.querySelectorAll('.feature, .stat-item, .growth-content, .monetization-content');

                elements.forEach(element => {
                    const elementTop = element.getBoundingClientRect().top;
                    const elementBottom = element.getBoundingClientRect().bottom;
                    const isVisible = elementTop < window.innerHeight && elementBottom > 0;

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
        }
    });

    app.mount('#app');
});