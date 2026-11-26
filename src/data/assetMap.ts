// Local asset examples only. Both total and leased areas are in square metres.
export const assetMapData=[
  {id:'650000',name:'新疆',house:{total:186500,leased:142800},land:{total:326800,leased:218600}},
  {id:'110000',name:'北京',house:{total:42600,leased:38600},land:{total:22800,leased:16800}},
  {id:'140000',name:'山西',house:{total:63800,leased:48600},land:{total:116500,leased:82500}},
  {id:'320000',name:'江苏',house:{total:128600,leased:108500},land:{total:186200,leased:135800}},
  {id:'340000',name:'安徽',house:{total:96800,leased:72600},land:{total:158600,leased:108600}},
  {id:'510000',name:'四川',house:{total:156200,leased:128600},land:{total:268500,leased:186500}},
  {id:'500000',name:'重庆',house:{total:48600,leased:36800},land:{total:86400,leased:52600}},
  {id:'430000',name:'湖南',house:{total:88600,leased:66800},land:{total:156800,leased:112600}},
  {id:'450000',name:'广西',house:{total:126800,leased:96800},land:{total:236500,leased:168600}},
  {id:'440000',name:'广东',house:{total:386500,leased:328600},land:{total:568200,leased:426800}},
  {id:'460000',name:'海南',house:{total:56800,leased:42600},land:{total:126800,leased:86500}},
];
export type AssetMapMode='house'|'land';

// The national housing figures are supplied separately from the province examples.
export const nationalHouseAreas = {leased: 270_500, available: 1_111_300, total: 5_042_245.21};
