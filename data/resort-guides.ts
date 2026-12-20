// Paths resolve against the resort's official site. No third-party media is embedded.
export type Guide = {
  base: string; access: string; terrain: string; snow: string; weather: string;
  lessons: string; camera: string; links: {
    report:string; forecast:string; map:string; travel:string; tickets:string;
    school:string; cams:string;
  }
};
export const guides: Record<string,Guide> = {
  'cypress-mountain': {
    base:'6000 Cypress Bowl Road, West Vancouver, BC',
    access:'从 1 号公路转入 Cypress Bowl Road。高山滑雪前往 Cypress Creek Lodge，越野滑雪和雪鞋活动在 Hollyburn 北欧区，两个入口不同。',
    terrain:'高山雪道分布在 Black Mountain 和 Mount Strachan。想滑长距离，可在地图上找 T33 接 Collins 的路线，全长约 4.1 公里。',
    snow:'高山滑雪和北欧区分开报告。查看缆车开放情况时，先选 Downhill，再看两座山各自的通行情况。',
    weather:'Mount Strachan 山顶海拔 1,440 米，Black Mountain 山顶 1,200 米，Cypress Creek Lodge 为 915 米。比较气温时注意测点高度。',
    lessons:'高山课程涵盖双板和单板。越野滑雪属于 Nordic 区，购票和集合地点与高山课程分开。',
    camera:'在官网查看山上不同角度的画面，留意拍摄时间和云层高度。',
    links:{report:'mountain-report',forecast:'mountain-report',map:'trail-maps-and-stats',travel:'getting-here',tickets:'downhill-tickets/lift-tickets',school:'downhill-lessons',cams:'webcams'},
  },
  'grouse-mountain': {
    base:'6400 Nancy Greene Way, North Vancouver, BC',
    access:'从市中心 Waterfront 乘 SeaBus 到 Lonsdale Quay，再换乘 236 路至山脚。山脚与滑雪区之间需乘上山缆车。',
    terrain:'山脚是登山缆车入口，雪道集中在山上。可先在冬季地图找到 Peak Chalet，再查看 Paradise 初学区与 The Cut 雪道的位置。',
    snow:'上山缆车和滑雪吊椅分开运营。查看 Skyride 或 Grouse Gondola 之后，还要看目标雪道及吊椅的开放列表。',
    weather:'滑雪区在山上，山脚停车场的气温不代表雪道气温。官网的 Current Conditions 提供山上天气与运营信息。',
    lessons:'滑雪日票与普通登山观光票用途不同。初学者可比较 Discovery Day 入门课和私人课，按课程说明选择雪票与租具。',
    camera:'官网按机位展示山上画面，可对照滑雪区和山顶的能见度。',
    links:{report:'current_conditions',forecast:'current_conditions',map:'maps/winter-map',travel:'location-hours',tickets:'products/lift-tickets',school:'ski-snowboard-lessons',cams:'web-cams'},
  },
  'mt-seymour': {
    base:'1700 Mount Seymour Road, North Vancouver, BC',
    access:'可在 Phibbs Exchange 附近的 Oxford Street 或 Parkgate Community Centre 搭乘雪场接驳车。部分雪票含接驳，订票时查看乘车权益和返程班次。',
    terrain:'Goldie 学习区设有魔毯。查看地图时可从这里定位 Lodge、Mystery Peak 和 Brockton 各缆车服务的雪道。',
    snow:'官网可展开各缆车的 Run Status，分别查看日间与夜间雪道。Goldie 魔毯单独列出。',
    weather:'雪场提供独立的山地预报。若计划夜滑，可对照傍晚时段的温度和降水变化。',
    lessons:'多日课程按年龄及单双板分组。需要租装备时，可在订票或预订课程时一并安排。',
    camera:'Stoke-O-Meter 展示积雪标尺，Mystery Peak 镜头用于观察高处视野。两个直播入口都在官方雪况页的 Webcams 栏目。',
    links:{report:'the-mountain/todays-conditions-hours',forecast:'the-mountain/weather-forecast',map:'the-mountain/trail-map',travel:'the-mountain/getting-here/shuttle-bus',tickets:'winter/ski-ride',school:'winter/lessons-camps/multi-day-camps',cams:'the-mountain/todays-conditions-hours'},
  },
  'whistler-blackcomb': {
    base:'Whistler Village Gondola, Whistler, BC',
    access:'从温哥华沿 99 号公路前往惠斯勒。Whistler Village、Upper Village 和 Creekside 均有上山入口，导航前先确认课程或租具订单上的集合点。',
    terrain:'Whistler 与 Blackcomb 各有独立的缆车和雪道系统。PEAK 2 PEAK 横跨山谷连接两山，地图还标出了分别下撤到村庄和 Creekside 的路线。',
    snow:'官网将雪况报告与缆车运行表分开发布。跨山行程可同时查看两侧高山区和 PEAK 2 PEAK 的状态。',
    weather:'村庄与高山区域海拔相差超过 1,600 米。官方报告提供不同高度的天气信息，留意高山风速与冰点高度。',
    lessons:'课程有成人、儿童和私人教学等选择。两山的集合点不同，订课时同时确认上山入口、雪票和装备安排。',
    camera:'官方 Mountain Cams 汇集两山画面，适合对比村庄、山腰和高山区的云雾。',
    links:{report:'the-mountain/mountain-conditions/snow-and-weather-report.aspx',forecast:'the-mountain/mountain-conditions/snow-and-weather-report.aspx',map:'the-mountain/about-the-mountain/trail-maps.aspx',travel:'explore-the-resort/about-the-resort/getting-here.aspx',tickets:'',school:'plan-your-trip/ski-and-ride-lessons.aspx',cams:'the-mountain/mountain-conditions/mountain-cams.aspx'},
  },
  'sasquatch-mountain-resort': {
    base:'20955 Hemlock Valley Road, Hemlock Valley, BC',
    access:'雪场位于 Mission 与 Agassiz 之间的山区。最后一段沿 Hemlock Valley Road 上山，官网 Getting Here 提供路线和山路信息。',
    terrain:'以山脚服务区为起点，可在官方地图上分别查找 Sasquatch 和 Yeti 缆车服务的区域。同行者玩雪圈时另看 Snow Tubing 区。',
    snow:'官方报告分别列出缆车与雪道运行情况。雪圈区有独立开放安排，夜滑也需按日期查看。',
    weather:'雪况页分别提供 Sasquatch 和 Yeti 顶站读数。对照雪道图，可找到对应的山上区域。',
    lessons:'Snow School 提供双板和单板教学。滑雪票、课程与雪圈活动有不同的预订入口。',
    camera:'通过 Live Webcams 查看雪场现场画面，开放信息以雪场的 Snow Report 为准。',
    links:{report:'snow-report/',forecast:'snow-report/',map:'trail-map-2/',travel:'getting-here/',tickets:'lift-ticket/',school:'snow-school/',cams:'webcams/'},
  },
};
