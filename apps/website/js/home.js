// 初始化首页Vue应用
document.addEventListener('DOMContentLoaded', () => {
    const app = createApp({
        data() {
            return {
                // 首页特定的数据
                activeSlide: 0, // 轮播当前激活的幻灯片索引
                carouselInterval: null, // 轮播定时器
                touchStartX: null, // 触摸开始的X坐标
                touchStartY: null, // 触摸开始的Y坐标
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
            // 轮播相关方法
            // 下一张幻灯片
            nextSlide() {
                this.activeSlide = (this.activeSlide + 1) % 2; // 目前只有2张幻灯片
                this.resetCarouselTimer(); // 重置定时器
            },
            
            // 上一张幻灯片
            prevSlide() {
                this.activeSlide = (this.activeSlide - 1 + 2) % 2; // 目前只有2张幻灯片
                this.resetCarouselTimer(); // 重置定时器
            },
            
            // 设置当前幻灯片
            setActiveSlide(index) {
                this.activeSlide = index;
                this.resetCarouselTimer(); // 重置定时器
            },
            
            // 重置轮播定时器
            resetCarouselTimer() {
                if (this.carouselInterval) {
                    clearInterval(this.carouselInterval);
                }
                this.startCarouselTimer();
            },
            
            // 开始轮播定时器
            startCarouselTimer() {
                this.carouselInterval = setInterval(() => {
                    this.nextSlide();
                }, 5000); // 5秒切换一次
            },
            
            // 处理触摸开始事件
            handleTouchStart(event) {
                this.touchStartX = event.touches[0].clientX;
                this.touchStartY = event.touches[0].clientY;
                // 添加拖动中的视觉反馈
                event.currentTarget.classList.add('dragging');
            },
            
            // 处理触摸移动事件
            handleTouchMove(event) {
                if (!this.touchStartX || !this.touchStartY) {
                    return;
                }
                
                const touchEndX = event.touches[0].clientX;
                const touchEndY = event.touches[0].clientY;
                
                const diffX = this.touchStartX - touchEndX;
                const diffY = this.touchStartY - touchEndY;
                
                // 确保水平滑动距离大于垂直滑动距离，避免与页面上下滚动冲突
                if (Math.abs(diffX) > Math.abs(diffY)) {
                    // 防止触发多次滑动
                    if (Math.abs(diffX) > 50) { // 滑动距离阈值
                        if (diffX > 0) {
                            // 向左滑动，显示下一张
                            this.nextSlide();
                        } else {
                            // 向右滑动，显示上一张
                            this.prevSlide();
                        }
                        
                        // 重置触摸起始点，防止连续触发
                        this.touchStartX = null;
                        this.touchStartY = null;
                    }
                }
            },
            
            // 处理触摸结束事件
            handleTouchEnd(event) {
                // 重置触摸起始点
                this.touchStartX = null;
                this.touchStartY = null;
                
                // 移除拖动中的视觉反馈
                event.currentTarget.classList.remove('dragging');
            },
            
            // 处理鼠标按下事件
            handleMouseDown(event) {
                this.touchStartX = event.clientX;
                this.touchStartY = event.clientY;
                // 添加鼠标移动和松开事件监听器
                document.addEventListener('mousemove', this.handleMouseMove);
                document.addEventListener('mouseup', this.handleMouseUp);
                // 添加拖动中的视觉反馈
                event.currentTarget.classList.add('dragging');
            },
            
            // 处理鼠标移动事件
            handleMouseMove(event) {
                if (!this.touchStartX || !this.touchStartY) {
                    return;
                }
                
                const mouseEndX = event.clientX;
                const mouseEndY = event.clientY;
                
                const diffX = this.touchStartX - mouseEndX;
                const diffY = this.touchStartY - mouseEndY;
                
                // 确保水平滑动距离大于垂直滑动距离，避免与页面上下滚动冲突
                if (Math.abs(diffX) > Math.abs(diffY)) {
                    // 防止触发多次滑动
                    if (Math.abs(diffX) > 50) { // 滑动距离阈值
                        if (diffX > 0) {
                            // 向左滑动，显示下一张
                            this.nextSlide();
                        } else {
                            // 向右滑动，显示上一张
                            this.prevSlide();
                        }
                        
                        // 重置触摸起始点，防止连续触发
                        this.touchStartX = null;
                        this.touchStartY = null;
                        
                        // 移除鼠标事件监听器
                        this.handleMouseUp();
                    }
                }
            },
            
            // 处理鼠标松开事件
            handleMouseUp() {
                // 重置触摸起始点
                this.touchStartX = null;
                this.touchStartY = null;
                
                // 移除鼠标移动和松开事件监听器
                document.removeEventListener('mousemove', this.handleMouseMove);
                document.removeEventListener('mouseup', this.handleMouseUp);
                
                // 移除拖动中的视觉反馈
                const carousel = document.querySelector('.carousel');
                if (carousel) {
                    carousel.classList.remove('dragging');
                }
            },
            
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
            // 初始化轮播
            this.startCarouselTimer();
            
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
            
            // 保存animateOnScroll函数引用，以便在unmounted中移除事件监听器
            this.animateOnScroll = animateOnScroll;
        },
        unmounted() {
            // 清除轮播定时器
            if (this.carouselInterval) {
                clearInterval(this.carouselInterval);
            }
            
            // 移除滚动事件监听器
            if (this.animateOnScroll) {
                window.removeEventListener('scroll', this.animateOnScroll);
            }
        }
    });

    app.mount('#app');
});
