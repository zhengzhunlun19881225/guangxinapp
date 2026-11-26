export const briefExampleDate = '2026-11-19';

export const briefTopics = [
  {
    name: '跟踪事项', badge: '跟', tone: 'orange', count: 5, unit: '项',
    text: '2 项在等对方确认，最久的一条跟了 6 天。其余为合同用印与到货清单核对，暂无阻塞。',
    expandable: false,
  },
  {
    name: '部门日程', badge: '部', tone: 'green', count: 3, unit: '项',
    text: '周三例会与月底分享会需提前报名。四季度安全培训排在 11/25，与深圳出差行程相邻。同时需确认培训签到名单及参会人员，提前安排出行时间。',
    expandable: true,
  },
  {
    name: '出差申请', badge: '差', tone: 'blue', count: 2, unit: '项',
    text: '11 月两趟行程（广州 11/20、深圳 12/02）均停在部门审批环节，尚未订票，需留意时间。',
    expandable: false,
  },
  {
    name: '我的会议', badge: '会', tone: 'red', count: 1, unit: '场',
    text: '14:00 AI 平台需求评审，需提前准备接口清单与演示环境。今日仅此一场，会后需出纪要。参会人还需确认测试账号和下轮评审时间。',
    expandable: true,
  },
  {
    name: '个人日程', badge: '程', tone: 'orange', count: 1, unit: '项',
    text: '17:30 提交当月工时，本月已报 32 小时、还差 8 小时，今日尚未填报，注意截止时间。',
    expandable: false,
  },
] as const;

export const briefIntroduction = '已获取 5 项跟踪事项、3 项部门日程、2 项出差申请等 5 类。其中 2 项在等对方确认，最久跟了 6 天，建议先催。';

export const workloadCategories = [
  {label: '跟踪事项', tone: 'orange'},
  {label: '出差申请', tone: 'blue'},
  {label: '我的会议', tone: 'red'},
  {label: '发票/报销', tone: 'purple'},
  {label: '个人日程', tone: 'green'},
  {label: '待办', tone: 'gray'},
  {label: '未出行订单', tone: 'cyan'},
] as const;

type WorkloadCounts = readonly [
  tracking: number,
  travel: number,
  meeting: number,
  reimbursement: number,
  personal: number,
  todo: number,
  upcomingOrder: number,
];
type WorkloadPoint = {label: string; counts: WorkloadCounts};
type WorkloadSeries = {
  title: string;
  comparison: string;
  current: string;
  points: readonly WorkloadPoint[];
};

const [tracking, , travel, meeting, personal] = briefTopics;
const todayCounts: WorkloadCounts = [tracking.count, travel.count, meeting.count, 1, personal.count, 1, 1];

export const workloadOptions = [
  {value: 'day', label: '日'},
  {value: 'week', label: '周'},
  {value: 'month', label: '月'},
] as const;
export type WorkloadPeriod = typeof workloadOptions[number]['value'];

// Sample category counts for the design brief, with the same totals per period.
export const briefWorkload: Record<WorkloadPeriod, WorkloadSeries> = {
  day: {
    title: '近 7 日工作量', comparison: '较昨日', current: '今日',
    points: [
      {label: '13日', counts: [5, 2, 1, 1, 1, 1, 1]},
      {label: '14日', counts: [5, 2, 2, 1, 1, 1, 1]},
      {label: '15日', counts: [4, 2, 1, 1, 1, 2, 0]},
      {label: '16日', counts: [6, 2, 2, 1, 2, 2, 1]},
      {label: '17日', counts: [5, 3, 2, 1, 1, 2, 1]},
      {label: '18日', counts: [6, 2, 1, 2, 1, 2, 1]},
      {label: '今日', counts: todayCounts},
    ],
  },
  week: {
    title: '近 7 周工作量', comparison: '较上周', current: '本周',
    points: [
      {label: '41周', counts: [22, 10, 7, 3, 6, 6, 3]},
      {label: '42周', counts: [27, 11, 8, 4, 6, 6, 3]},
      {label: '43周', counts: [24, 10, 8, 4, 7, 7, 2]},
      {label: '44周', counts: [30, 12, 9, 5, 8, 8, 3]},
      {label: '45周', counts: [28, 11, 9, 4, 8, 7, 4]},
      {label: '46周', counts: [29, 12, 10, 5, 9, 8, 3]},
      {label: '本周', counts: [22, 9, 7, 4, 7, 6, 3]},
    ],
  },
  month: {
    title: '近 7 月工作量', comparison: '较上月', current: '本月',
    points: [
      {label: '5月', counts: [98, 41, 32, 16, 24, 22, 11]},
      {label: '6月', counts: [104, 42, 34, 18, 27, 23, 12]},
      {label: '7月', counts: [107, 45, 36, 19, 28, 24, 13]},
      {label: '8月', counts: [101, 44, 35, 17, 27, 25, 13]},
      {label: '9月', counts: [113, 47, 39, 21, 30, 26, 15]},
      {label: '10月', counts: [122, 49, 40, 22, 30, 27, 13]},
      {label: '本月', counts: [82, 32, 28, 15, 23, 21, 10]},
    ],
  },
};
