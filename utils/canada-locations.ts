export type Province = { code:string; en:string; zh:string; cities:{en:string;zh:string}[] };
export const CANADA_LOCATIONS: Province[] = [
  {code:'BC',en:'British Columbia',zh:'不列颠哥伦比亚省',cities:[['Vancouver','温哥华'],['Burnaby','本拿比'],['Richmond','列治文'],['Surrey','素里'],['Coquitlam','高贵林'],['North Vancouver','北温哥华'],['Victoria','维多利亚'],['Kelowna','基洛纳']].map(([en,zh])=>({en,zh}))},
  {code:'AB',en:'Alberta',zh:'阿尔伯塔省',cities:[['Calgary','卡尔加里'],['Edmonton','埃德蒙顿'],['Red Deer','红鹿市'],['Lethbridge','莱斯布里奇']].map(([en,zh])=>({en,zh}))},
  {code:'SK',en:'Saskatchewan',zh:'萨斯喀彻温省',cities:[['Saskatoon','萨斯卡通'],['Regina','里贾纳']].map(([en,zh])=>({en,zh}))},
  {code:'MB',en:'Manitoba',zh:'马尼托巴省',cities:[['Winnipeg','温尼伯'],['Brandon','布兰登']].map(([en,zh])=>({en,zh}))},
  {code:'ON',en:'Ontario',zh:'安大略省',cities:[['Toronto','多伦多'],['Ottawa','渥太华'],['Mississauga','密西沙加'],['Markham','万锦'],['Hamilton','哈密尔顿'],['London','伦敦']].map(([en,zh])=>({en,zh}))},
  {code:'QC',en:'Quebec',zh:'魁北克省',cities:[['Montréal','蒙特利尔'],['Québec City','魁北克市'],['Laval','拉瓦尔'],['Gatineau','加蒂诺']].map(([en,zh])=>({en,zh}))},
  {code:'NB',en:'New Brunswick',zh:'新不伦瑞克省',cities:[['Moncton','蒙克顿'],['Fredericton','弗雷德里克顿'],['Saint John','圣约翰']].map(([en,zh])=>({en,zh}))},
  {code:'NS',en:'Nova Scotia',zh:'新斯科舍省',cities:[['Halifax','哈利法克斯'],['Sydney','悉尼']].map(([en,zh])=>({en,zh}))},
  {code:'PE',en:'Prince Edward Island',zh:'爱德华王子岛省',cities:[{en:'Charlottetown',zh:'夏洛特敦'}]},
  {code:'NL',en:'Newfoundland and Labrador',zh:'纽芬兰与拉布拉多省',cities:[{en:"St. John's",zh:'圣约翰斯'}]},
  {code:'YT',en:'Yukon',zh:'育空地区',cities:[{en:'Whitehorse',zh:'白马市'}]},
  {code:'NT',en:'Northwest Territories',zh:'西北地区',cities:[{en:'Yellowknife',zh:'黄刀镇'}]},
  {code:'NU',en:'Nunavut',zh:'努纳武特地区',cities:[{en:'Iqaluit',zh:'伊魁特'}]},
];
