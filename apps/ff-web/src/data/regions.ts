// 行政区域数据
export interface RegionData {
  label: string
  value: string
  children?: RegionData[]
}

// 中国行政区域数据（省-市-区县三级）
export const regionData: RegionData[] = [
  {
    label: '北京市',
    value: 'beijing',
    children: [
      {
        label: '东城区',
        value: 'dongcheng',
        children: [
          { label: '东华门街道', value: 'donghuamen' },
          { label: '景山街道', value: 'jingshan' },
          { label: '交道口街道', value: 'jiaodaokou' }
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
          { label: '建国门外街道', value: 'jianguomenwai' },
          { label: '朝外街道', value: 'chaowai' },
          { label: '呼家楼街道', value: 'hujialou' },
          { label: '三里屯街道', value: 'sanlitun' },
          { label: '左家庄街道', value: 'zuojiazhuang' }
        ]
      },
      {
        label: '海淀区',
        value: 'haidian',
        children: [
          { label: '万寿路街道', value: 'wanshoulu' },
          { label: '永定路街道', value: 'yongdinglu' },
          { label: '羊坊店街道', value: 'yangfangdian' },
          { label: '甘家口街道', value: 'ganjikou' }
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
          { label: '半淞园路街道', value: 'bansonglu' }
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
      },
      {
        label: '长宁区',
        value: 'changning',
        children: [
          { label: '华阳路街道', value: 'huayanglu' },
          { label: '江苏路街道', value: 'jiangsulu' },
          { label: '新华路街道', value: 'xinhualu' }
        ]
      },
      {
        label: '静安区',
        value: 'jingan',
        children: [
          { label: '江宁路街道', value: 'jiangninglu' },
          { label: '石门二路街道', value: 'shimenerlu' },
          { label: '南京西路街道', value: 'nanjingxilu' }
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
          { label: '越秀区', value: 'yuexiu' },
          { label: '海珠区', value: 'haizhu' },
          { label: '荔湾区', value: 'liwan' },
          { label: '天河区', value: 'tianhe' },
          { label: '白云区', value: 'baiyun' },
          { label: '黄埔区', value: 'huangpu_gz' }
        ]
      },
      {
        label: '深圳市',
        value: 'shenzhen',
        children: [
          { label: '罗湖区', value: 'luohu' },
          { label: '福田区', value: 'futian' },
          { label: '南山区', value: 'nanshan' },
          { label: '宝安区', value: 'baoan' },
          { label: '龙岗区', value: 'longgang' },
          { label: '盐田区', value: 'yantian' }
        ]
      },
      {
        label: '珠海市',
        value: 'zhuhai',
        children: [
          { label: '香洲区', value: 'xiangzhou' },
          { label: '斗门区', value: 'doumen' },
          { label: '金湾区', value: 'jinwan' }
        ]
      },
      {
        label: '汕头市',
        value: 'shantou',
        children: [
          { label: '龙湖区', value: 'longhu' },
          { label: '金平区', value: 'jinping' },
          { label: '濠江区', value: 'haojiang' },
          { label: '潮阳区', value: 'chaoyang_st' },
          { label: '潮南区', value: 'chaonan' }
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
          { label: '玄武区', value: 'xuanwu' },
          { label: '秦淮区', value: 'qinhuai' },
          { label: '建邺区', value: 'jianye' },
          { label: '鼓楼区', value: 'gulou' },
          { label: '浦口区', value: 'pukou' },
          { label: '栖霞区', value: 'qixia' }
        ]
      },
      {
        label: '无锡市',
        value: 'wuxi',
        children: [
          { label: '锡山区', value: 'xishan' },
          { label: '惠山区', value: 'huishan' },
          { label: '滨湖区', value: 'binhu' },
          { label: '梁溪区', value: 'liangxi' },
          { label: '新吴区', value: 'xinwu' }
        ]
      },
      {
        label: '徐州市',
        value: 'xuzhou',
        children: [
          { label: '鼓楼区', value: 'gulou_xz' },
          { label: '云龙区', value: 'yunlong' },
          { label: '贾汪区', value: 'jiawang' },
          { label: '泉山区', value: 'quanshan' }
        ]
      }
    ]
  },
  {
    label: '浙江省',
    value: 'zhejiang',
    children: [
      {
        label: '杭州市',
        value: 'hangzhou',
        children: [
          { label: '上城区', value: 'shangcheng' },
          { label: '下城区', value: 'xiacheng' },
          { label: '江干区', value: 'jianggan' },
          { label: '拱墅区', value: 'gongshu' },
          { label: '西湖区', value: 'xihu' },
          { label: '滨江区', value: 'binjiang' }
        ]
      },
      {
        label: '宁波市',
        value: 'ningbo',
        children: [
          { label: '海曙区', value: 'haishu' },
          { label: '江北区', value: 'jiangbei' },
          { label: '北仑区', value: 'beilun' },
          { label: '镇海区', value: 'zhenhai' },
          { label: '鄞州区', value: 'yinzhou' }
        ]
      },
      {
        label: '温州市',
        value: 'wenzhou',
        children: [
          { label: '鹿城区', value: 'lucheng' },
          { label: '龙湾区', value: 'longwan' },
          { label: '瓯海区', value: 'ouhai' },
          { label: '洞头区', value: 'dongtou' }
        ]
      }
    ]
  },
  {
    label: '四川省',
    value: 'sichuan',
    children: [
      {
        label: '成都市',
        value: 'chengdu',
        children: [
          { label: '锦江区', value: 'jinjiang' },
          { label: '青羊区', value: 'qingyang' },
          { label: '金牛区', value: 'jinniu' },
          { label: '武侯区', value: 'wuhou' },
          { label: '成华区', value: 'chenghua' },
          { label: '龙泉驿区', value: 'longquanyi' }
        ]
      },
      {
        label: '自贡市',
        value: 'zigong',
        children: [
          { label: '自流井区', value: 'ziliujing' },
          { label: '贡井区', value: 'gongjing' },
          { label: '大安区', value: 'daan' },
          { label: '沿滩区', value: 'yantan' }
        ]
      },
      {
        label: '攀枝花市',
        value: 'panzhihua',
        children: [
          { label: '东区', value: 'dongqu' },
          { label: '西区', value: 'xiqu' },
          { label: '仁和区', value: 'renhe' },
          { label: '米易县', value: 'miyi' }
        ]
      }
    ]
  }
]