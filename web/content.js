const origin = 'https://team.xmu.edu.cn/botianlab';
const zh = origin + '/zh_CN';
const list = (category, id) => zh + '/' + category + '/' + id + '/list/index.htm';
const detail = (category, id, item) => zh + '/' + category + '/' + id + '/content/' + item + '.htm';

const links = {
  home: list('index', 1160056), news: list('article', 1160062), notices: list('article', 1160063),
  team: list('td', 1160058), overview: zh + '/more/1160056/tdgd/index.htm', research: list('yjfx', 1160060),
  papers: list('lwcg', 1160065), awards: list('hjxx', 1160068), join: list('zdylm', 1160075),
  english: origin + '/en/index.htm', physics: 'https://phys.xmu.edu.cn/info/1676/12881.htm',
  email: 'botian@xmu.edu.cn'
};

const research = [
  {
    id: 'wafer', short: '晶圆级制备与硅基集成', en: 'Wafer-scale integration', image: 'wafer',
    title: '晶圆级二维材料制备与硅基集成',
    intro: '发展晶圆级单晶二维材料的可控制备工艺，将原子级薄膜集成到硅基芯片。',
    body: '面向后摩尔时代的器件需求，课题组研究二维半导体在绝缘衬底上的单晶生长，并探索低温、无转移的片上集成。研究覆盖薄膜均匀性、工艺重复性和硅基制造兼容性，目标是实现可阵列化的电子和光电子器件。',
    topics: ['绝缘衬底上的二维半导体可控制备', '晶圆级二维单晶的生长机制', '二维材料与硅基平台的异质集成', '电子器件及阵列构筑', '芯片制造工艺的兼容性验证'],
    project: '新型二维材料晶圆级硅基芯片集成', date: '2026-04-10', projectRef: 37490, ref: 2055
  },
  {
    id: 'deep-uv', short: '超宽禁带与深紫外器件', en: 'Deep-UV optoelectronics', image: 'deep-uv',
    title: '二维超宽禁带材料与深紫外光电器件',
    intro: '从超宽禁带薄膜与异质结设计出发，研究深紫外探测器、阵列和成像系统。',
    body: '课题组关注空间通信、环境监测与高端制造中的深紫外应用。研究跨越材料结构控制、异质结和器件物理，通过降低噪声、提高响应和波段选择性，逐步从单个探测器走向成像阵列。',
    topics: ['超宽禁带二维薄膜的生长与结构控制', '深紫外探测器及其物理机制', '窄带选择性、噪声和响应性能', '探测阵列与成像系统', '光电芯片架构'],
    project: '超宽禁带二维材料深紫外光电成像', date: '2026-04-10', projectRef: 37491, ref: 2056
  },
  {
    id: 'moire', short: '二维量子与莫尔异质结构', en: 'Quantum materials & moiré', image: 'moire',
    title: '二维量子材料与莫尔异质结构',
    intro: '调控层间转角和晶体堆垛，研究莫尔超晶格中的铁电、关联电子态和拓扑效应。',
    body: '课题组通过洁净范德华组装制备莫尔异质结构，也探索用 CVD 直接生长特定堆垛或转角的量子材料。利用低温输运、电容谱、光谱和扫描探针等手段，研究层间晶格失配和莫尔周期势对能带重构、局域态及电子相互作用的影响。',
    topics: ['石墨烯/hBN 与过渡金属硫族化合物莫尔结构', '转角与莫尔超晶格调控', '2H、3R 等堆垛结构', '二维铁电、关联电子与拓扑物性', '低温测量、光谱及扫描探针表征'],
    project: '二维莫尔异质结量子材料物性研究', date: '2026-04-17', projectRef: 37560, ref: 2061
  },
  {
    id: 'autonomous', short: 'AI 驱动材料自主实验', en: 'Autonomous materials lab', image: 'autonomous',
    title: 'AI 驱动二维材料自主实验',
    intro: '结合实验自动化、机器视觉和机器学习，闭环优化生长与器件制备。',
    body: '二维材料实验参数多、周期长。课题组将 CVD、机器人、原位表征和数据建模连接到同一实验流程，让系统从多模态测量结果中推荐下一组条件并继续实验。长期目标是建设面向二维材料的自主实验室。',
    topics: ['CVD 自动化与机器人实验', '原位多模态表征和机器视觉', '晶圆级拉曼、光学和电学测量', '实验数据库与机器学习建模', '贝叶斯优化、主动学习与强化学习', '实验设计和参数的闭环优化'],
    project: '人工智能驱动二维材料自主实验室', date: '2026-04-10', projectRef: 37492, ref: 2057
  }
].map(item => ({...item, source: detail('yjfx', 1160060, item.ref), projectSource: detail('kyxm', 1160070, item.projectRef)}));

const papers = [
  ['hbn', 'Single-crystal hBN monolayers from aligned hexagonal islands', 'Nature Communications', 2024, '15(1), 8589', 296909,
    'Junzhu Li, Abdus Samad, Yue Yuan, Qingxiao Wang, Mohamed Nejib Hedhili, Mario Lanza, Udo Schwingenschlögl, Iwnetim Abate, Deji Akinwande, Zheng Liu, Bo Tian*, Xixiang Zhang*',
    '被 Science 和 Nature Communications 专题介绍。'],
  ['copper', 'Ultraflat Cu(111) foils by surface acoustic wave assisted annealing', 'Nature Communications', 2024, '15(1), 9488', 296908,
    'Bo Tian*, Junzhu Li, Qingxiao Wang, Abdus Samad, Yue Yuan, Mohamed Nejib Hedhili, Arun Jangir, Marco Gruenewald, Mario Lanza, Udo Schwingenschlögl, Torsten Fritz, Xixiang Zhang*, Zheng Liu*'],
  ['graphene', 'Wafer-scale single-crystal monolayer graphene grown on sapphire substrate', 'Nature Materials', 2022, '21(7), 740–747', 296907,
    'Junzhu Li, Mingguang Chen, Abdus Samad, Haocong Dong, Avijeet Ray, Junwei Zhang, Xiaochuan Jiang, Udo Schwingenschlögl, Jari Domke, Cailing Chen, Yu Han, Torsten Fritz, Rodney S. Ruoff, Bo Tian*, Xixiang Zhang*', '', 'https://www.nature.com/articles/s41563-021-01174-1'],
  ['insulators', 'Nonepitaxial wafer-scale single-crystal 2D materials on insulators', 'Advanced Materials', 2024, '36(11), 2310921', 296910,
    'Junzhu Li, Yue Yuan, Mario Lanza, Iwnetim Abate, Bo Tian*, Xixiang Zhang*'],
  ['mesh', 'Production of large-area nucleus-free single-crystal graphene-mesh metamaterials with zigzag edges', 'Advanced Materials', 2022, '34(48), 2201253', 296911,
    'Bo Tian*, Junzhu Li, Abdus Samad, Udo Schwingenschlögl, Mario Lanza, Xixiang Zhang*'],
  ['islands', 'Morphology-control growth of graphene islands by nonlinear carbon supply', 'Advanced Materials', 2022, '34(44), 2206080', 296912,
    'Junzhu Li, Abdus Samad, Udo Schwingenschlögl, Bo Tian*, Mario Lanza*, Xixiang Zhang*'],
  ['fractal', 'Fractal-theory-based control of the shape and quality of CVD-grown 2D materials', 'Advanced Materials', 2019, '31(35), 1902431', 296913,
    'Junzhu Li, Mingguang Chen, Chenhui Zhang, Haocong Dong, Weiyi Lin, Pingping Zhuang, Yan Wen, Bo Tian*, Weiwei Cai*, Xixiang Zhang*', '封面论文。'],
  ['trilayer', 'Synthesis of AAB-stacked single-crystal graphene/hBN/graphene trilayer van der Waals heterostructures by in situ CVD', 'Advanced Science', 2022, '9(21), 2201324', 296914,
    'Bo Tian*, Junzhu Li, Mingguang Chen, Haocong Dong, Xixiang Zhang*']
].map(([id, title, journal, year, volume, ref, authors, note, publisher]) => ({id, title, journal, year, volume, authors, note, publisher, source: detail('lwcg', 1160065, ref)}));

const leader = {
  id: 'bo-tian', name: '田博', en: 'Bo Tian', role: '教授 · 博士生导师', source: detail('tdcy', 1160056, 1712),
  summary: '厦门大学物理学系教授、博士生导师，研究二维材料的可控制备、晶圆级集成和自主实验。',
  bio: [
    '田博是厦门大学物理科学与技术学院物理系教授、博士生导师，入选国家高层次青年人才和厦门大学南强青年拔尖人才 A 类。本科在厦门大学物理系就读，随后赴 KAUST 张西祥教授课题组攻读博士，并在南洋理工大学材料科学与工程学院与刘政教授合作开展博士后研究。',
    '研究涵盖二维材料的 CVD 生长机理、晶圆级石墨烯、hBN 与 TMD 单晶的制备、层数和堆垛调控、低温无转移硅基集成、光电子与量子器件，以及 AI 驱动自主实验。',
    '以通讯作者身份在 Nature Materials、Nature Communications、Advanced Materials 和 Advanced Science 等期刊发表论文。担任 Carbon 编委及 Nano-Micro Letters、Carbon Neutralization 青年编委，并为 Nature Nanotechnology、Nature Communications、Advanced Materials、Small、Applied Physics Letters 等期刊审稿。'
  ],
  history: [
    ['2026.01 至今', '厦门大学物理学系 · 教授、博士生导师'],
    ['2024.01 – 2026.01', '南洋理工大学材料科学与工程学院 · 博士后'],
    ['2023.01 – 2024.01', '阿卜杜拉国王科技大学物理科学与工程 · 访问学者'],
    ['2018.08 – 2022.12', '阿卜杜拉国王科技大学物理科学与工程 · 博士'],
    ['2011.09 – 2015.07', '厦门大学物理学系 · 学士']
  ]
};

const member = (id, name, ref, group, info, topic, education) => ({
  id, name, info, topic, education, source: detail('tdcy', group, ref)
});
const groups = [
  {name: '博士研究生', en: 'PhD students', people: [
    member('ma-ziliang', '马子谅', 1762, 1160058, '2025 级博士研究生', '二维材料电子器件', '2021–2025 · 厦门大学物理科学与技术学院，物理学学士')
  ]},
  {name: '硕士研究生', en: 'Master’s students', people: [
    member('deng-junkai', '邓骏凯', 1813, 1160058, '2026 级硕士研究生', 'TMD 晶圆级生长与集成', '2020–2024 · 西安理工大学理学院，应用物理学学士'),
    member('cai-gaoqia', '蔡高恰', 1812, 1160058, '2026 级硕士研究生', '磁控溅射金属薄膜沉积', '2021–2026 · 合肥工业大学材料科学与工程学院，新能源材料与器件学士'),
    member('dong-yongjia', '董永佳', 1811, 1160058, '2026 级硕士研究生', 'hBN 晶圆级生长与集成', '2022–2026 · 江西科技师范大学信息工程学院，物理学学士')
  ]},
  {name: '本科生', en: 'Undergraduate students', people: [
    member('jiang-xiaoxiang', '江晓翔', 1720, 1160058, '2024 级物理系拔尖班本科生', '分子束外延（MBE）材料生长'),
    member('wang-xinyan', '王鑫彦', 1760, 1160058, '2024 级物理系拔尖班本科生', 'hBN 制备与晶圆集成'),
    member('liang-kaiyang', '梁楷杨', 1810, 1160058, '2025 级物理系拔尖班本科生', '磁控溅射金属薄膜沉积')
  ]}
];

const archivedMember = member('chen-minghong', '陈铭洪', 1721, 1160056, '曾列于原站早期团队总览的本科生栏目，资料记录为厦门大学物理学系拔尖班本科生。');

const collaborators = [
  ['zheng-liu', '刘政', '南洋理工大学', 'https://personal.ntu.edu.sg/z.liu/#/'],
  ['xixiang-zhang', '张西祥', '阿卜杜拉国王科技大学', 'https://eslp.kaust.edu.sa/'],
  ['rodney-ruoff', 'Rodney Ruoff', '蔚山科学技术院', 'https://chemistry.unist.ac.kr/en/ruoff-rodney-s/'],
  ['deji-akinwande', 'Deji Akinwande', '得克萨斯大学奥斯汀分校', 'https://www.ece.utexas.edu/people/faculty/deji-akinwande']
];

const notice = {
  title: '课题组计划招收 2–3 名硕士和博士研究生', date: '2026-04-10',
  body: '根据 2026 年 4 月发布的通知，课题组当年计划招收 2–3 名硕士及博士研究生。意向申请人可通过电子邮件联系课题组。',
  source: detail('article', 1160063, 1997)
};

const recruitment = {
  fields: ['二维材料的生长和表征', '微纳加工与器件制造', '光电探测和成像', '自动化控制和自主实验室', '机器学习、AI for Science 与数据驱动材料研究'],
  preferred: ['二维材料制备、转移或器件加工', 'CVD、溅射或 MBE 薄膜生长', '洁净室、微纳加工和器件测试', '光电器件、电学表征与半导体分析', 'Python、数据分析、机器学习或计算材料'],
  benefits: ['公开招募页所列年薪约 20–40 万元（含补贴），提供五险一金及学校福利。符合条件者可叠加国家、省市人才项目资助。', '课题组提供科研经费支持，也可申请中国博士后科学基金。', '可按政策申请校内博士后公寓或租房补贴。', '子女可享受幼儿园至初中的教育资源。', '支持在站期间的海外交流和科研合作。', '提供科研平台、实验条件、年度体检及工会福利。'],
  documents: ['个人简历', '成绩单（硕士和博士申请者）', '代表性论文、项目经历或其他科研成果'],
  subjects: ['硕士申请-姓名-学校', '博士申请-姓名-学校', '博士后申请-姓名-研究方向']
};

// The catalog uses the same records and permanent detail URLs as the homepage.
const publicationNotes = {
  hbn: ['10.1038/s41467-024-52944-9', ['hBN','单晶生长'], '让取向一致的六边形晶畴拼接，制备单层单晶六方氮化硼（hBN）。'],
  copper: ['10.1038/s41467-024-53573-y', ['衬底工程'], '将表面声波引入退火过程，制备超平整的 Cu(111) 铜箔，改善二维材料生长所用的衬底表面。'],
  insulators: ['10.1002/adma.202310921', ['晶圆级制备','单晶生长'], '讨论在绝缘衬底上制备晶圆级二维单晶的非外延方法，关注晶畴如何在缺少外延关系时实现取向一致。'],
  graphene: ['10.1038/s41563-021-01174-1', ['石墨烯','晶圆级制备','单晶生长'], '在蓝宝石衬底上直接生长晶圆级单层单晶石墨烯，省去从金属衬底转移薄膜的步骤。'],
  mesh: ['10.1002/adma.202201253', ['石墨烯','形貌调控'], '制备具有锯齿形边缘的大面积单晶石墨烯网格，研究如何在保持晶格连续性的同时构筑网孔。'],
  islands: ['10.1002/adma.202206080', ['石墨烯','形貌调控'], '让碳源供应随时间非线性变化，从而控制石墨烯晶岛的生长形貌。'],
  trilayer: ['10.1002/advs.202201324', ['石墨烯','hBN','异质结构'], '通过原位化学气相沉积（CVD），在两层石墨烯之间引入单层六方氮化硼，构筑 AAB 堆垛的三层单晶异质结构。'],
  fractal: ['10.1002/adma.201902431', ['形貌调控'], '用分形理论描述二维晶畴的边界，研究如何在化学气相沉积（CVD）过程中控制晶畴形状与晶体质量。']
};
for (const paper of papers) {
  const [doi, topics, summary] = publicationNotes[paper.id] || ['', [], ''];
  Object.assign(paper, { doi, topics, summary });
  if (doi) paper.publisher ||= 'https://doi.org/' + doi;
}

const initialSite = {
  copy: {
    brand:'XMU 2D LAB', affiliation:'XIAMEN UNIVERSITY', line1:'XMU',line2:'2D LAB',
    name:'二维材料晶圆集成实验室', description:'从原子层生长到晶圆级器件，探索二维材料的制备、集成与应用。',
    primary:'探索研究方向',secondary:'浏览 3D 实验室', caption:'二维原子层示意',
    research:'主要研究方向', projects:'科研项目',people:'团队成员',friends:'合作人员',
    investigator:'团队负责人',outputs:'主要研究成果',lab:'XMU 2D AI LAB',
    labIntro:'点击「启动演示」观看机械臂与传送带协同转运样品，也可以切换室内环视、全室俯视或编辑布局。',
    researchIntro:'从晶圆级制造、光电器件到莫尔量子物性与材料自主实验。',
    paperIntro:'从单层 hBN、石墨烯的可控生长，到晶圆级二维单晶与异质结构。',
    joinIntro:'课题组每年招收 2–3 名硕士和博士研究生，并长期招募博士后研究人员。',
    disciplines:'凝聚态物理、材料工程、光电信息工程。',school:'厦门大学物理科学与技术学院',
    address:'厦门大学海韵园物理楼 671',email:links.email,logo:'/assets/xmu-crest.png', labFile:'', labName:'',filmFile:'',filmName:'',filmTitle:'课题组视频',filmCaption:'AI 驱动的二维材料自主实验室\n单层 MoS₂ 背栅晶体管实验流程仿真',
    navHome:'首页',navResearch:'研究方向',navTeam:'团队成员',navResults:'科研成果',navNews:'新闻',navJoin:'加入我们'
  },
  leader:{...leader,photo:'/assets/people/bo-tian.webp', history:leader.history.map(r=>r.join(' ｜ '))},
  research:research.map(r=>({...r,photo:'/assets/'+r.image+'.webp'})),
  members:groups.flatMap(g=>g.people.map(p=>({...p,photo:'/assets/people/'+p.id+'.webp',group:g.name,bio:''}))),
  partners:collaborators.map(([id,name,info,source])=>({id,name,info,source,photo:'/assets/people/'+id+'.webp',bio:'',topic:''})),
  papers, news:[{...notice,id:'recruitment',kind:'notices',photo:''}], recruitment,
  blocks:[], archive: archivedMember, links
};

// XMU School of Materials Science and Engineering, 2026-12.
// Each image is paired with its institutional record, in the original gallery order.
const jun = 'https://team.xmu.edu.cn/junzhulab/zh_CN/';
const junDetail = (section,id) => jun+section+'/content/'+id+'.htm';
const originalPhotos = new Map([
  [1717, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pSSWWAXkGmAACycBT3BqU861.jpg'],
  [1719, 'https://team.xmu.edu.cn/_resources/group1/M00/00/14/rBtL9GnfhoWAID2QAABV36NAxC8616.jpg'],
  [1771, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL82p1oEKAfkdDAARRfFPv-T4580.png'],
  [1791, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL82qxUDiAE25HAAEVP_fTVVo702.jpg'],
  [1792, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL82qwdJOACYLoAAB29NCCKjU761.jpg'],
  [1793, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL82qwcHGASZuFAAGngo8MuaY541.jpg'],
  [1797, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL9GqwdIOAGshFAAFCHjG4eYc127.jpg'],
  [1795, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL82qwdNSAWMbLAAJMltP6VPg206.jpg'],
  [1794, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL9GqxT_2AA_l8AAOj9W4YrHM326.jpg'],
  [2014, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL9Gq7sIOAYJrrAcdJdWGHARs875.jpg'],
  [2015, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN6Z6AVreDAATLEM9FcZo265.jpg'],
  [2019, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN5jaAeYxgAAQhKMr9GPE408.jpg'],
  [2020, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL9Gq7t66AUGX-AEQlZzMTY7c697.jpg'],
  [2030, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN5maAMa-5AAU0TKlzzJs549.jpg'],
  [2010, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN6Z2ANmlYAAPW-Q4Iyh0200.jpg'],
  [2016, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN5jOAX6A7AAM5_J4s4Ak153.jpg'],
  [2022, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN6aCAMgyHAAQkmeMjc2M694.jpg'],
  [2023, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN5jaAZ0X-AAPUKFFD7lc500.jpg'],
  [2011, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN5jSATOedAAO4TNnql2g623.jpg'],
  [2027, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN5jSANeKqAALPVOtTo-I276.jpg'],
  [2012, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN5jSAa8jQAARFy97mLpo420.jpg'],
  [2032, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpSSsGATWMPAAPOWetZpsQ807.jpg'],
  [2017, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN5jWAZpurAAUyZzAcC8I546.jpg'],
  [2021, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN5maAbgl6AASY_IhFLQM958.jpg'],
  [2008, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN5jSAG1z3AASLjvQscZU632.jpg'],
  [2024, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN6aGAf8SUAAO2O8GJBPs014.jpg'],
  [2091, 'https://team.xmu.edu.cn/_resources/group1/M00/00/16/rBtL9Gq7uF-AWbm1ADIi5zwS7Go343.jpg'],
  [2025, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN5jWACdqGAAOryuxzgCE356.jpg'],
  [2026, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN6aGAMOUKAANCfLglPU8673.jpg'],
  [2028, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN6aGAVgBwAANK_xTuZPs780.jpg'],
  [2029, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL9GpN5jSAeyjuAAPmafEZyec083.jpg'],
  [2018, 'https://team.xmu.edu.cn/_resources/group1/M00/00/15/rBtL82pN5jWAJ8H8AALc0y_Ce-c285.jpg']
]);
const junPhoto = new Map([...originalPhotos.keys()].map(id=>[id,'/assets/jun/'+id+'.webp']));
const physicsSchool='物理科学与技术学院', materialsSchool='材料学院';
const junPerson=(id,name,ref,group,info,topic,education,bio='')=>({
  id,name,group,info,topic,education,bio,school:materialsSchool,
  source:junDetail('tdcy/1160392',ref),photo:junPhoto.get(ref)
});
initialSite.editionSchema=2;
initialSite.copy.school='厦门大学物理科学与技术学院 · 材料学院';
initialSite.copy.navGallery='实验室图片';
initialSite.links.materialsPapers=jun+'lwcg/1160399/list/index.htm';
initialSite.links.materialsTeam=jun+'td/1160392/list/index.htm';
initialSite.links.materials='https://cm.xmu.edu.cn/info/1171/25445.htm';
initialSite.links.equipment=jun+'img/1163801/list/index.htm';
initialSite.leader.school=physicsSchool;
initialSite.coLeader={
  id:'junzhu-li',name:'李俊竺',en:'Junzhu Li',role:'教授 · 博士生导师',school:materialsSchool,
  photo:junPhoto.get(1717),source:junDetail('tdcy/1160392',1717),email:'jzli@xmu.edu.cn',
  summary:'研究二维材料的晶圆级单晶生长、低温片上集成与范德华异质结光电器件。',
  bio:[
    '李俊竺是厦门大学材料学院教授、博士生导师，入选国家高层次青年人才和厦门大学南强青年拔尖人才 A 类。本科毕业于厦门大学物理系，后在阿卜杜拉国王科技大学取得博士学位，并先后在该校和南洋理工大学开展博士后研究。',
    '研究石墨烯、六方氮化硼（hBN）和过渡金属硫族化合物（TMD）的化学气相沉积生长，关注如何在晶圆尺度控制晶体取向，以及如何在低温下将二维材料直接集成到芯片上。另一项研究重点是范德华异质结的光电性质及其器件应用。',
    '以第一作者身份在 Nature Materials、Nature Communications、Advanced Materials 等期刊发表论文。2025 年入选福布斯亚洲 30 岁以下精英榜。'
  ],
  history:[
    '2026.01 至今 ｜ 厦门大学材料学院 · 教授、博士生导师',
    '2024.07 – 2026.01 ｜ 南洋理工大学材料系 · 博士后',
    '2022.12 – 2024.05 ｜ 阿卜杜拉国王科技大学材料系 · 博士后',
    '2019.01 – 2022.12 ｜ 阿卜杜拉国王科技大学材料系 · 博士',
    '2013.09 – 2017.07 ｜ 厦门大学物理系 · 学士'
  ]
};
for(const p of initialSite.members)p.school=physicsSchool;
initialSite.members.push(
  junPerson('su-mengyao','苏梦瑶',1719,'助理教授','助理教授','二维半导体与纳米光子学、光热电探测',
    '2021–2025 · 北京理工大学，材料工程博士\n2018–2021 · 北京理工大学，材料科学与工程硕士\n2014–2018 · 宁夏大学，材料化学学士',
    '2025 年 7 月起任厦门大学材料学院助理教授。研究半导体纳米晶与无机／聚合物复合材料的光热电转换及纳米光子学机制，探索光热电探测和仿生软体机器人中的应用。'),
  junPerson('liu-yingying','刘莹莹',1771,'博士后','博士后','TMD 及其范德华异质结的堆叠工程',
    '2022–2026 · 湖南大学，材料与化工博士\n2019–2022 · 湖南大学，化学硕士\n2015–2019 · 周口师范学院，化学学士','2026 年 9 月起在厦门大学材料学院开展博士后研究。'),
  junPerson('chen-tianyou','陈天佑',1791,'博士研究生','博士研究生','WSe₂ 的可控生长与晶相工程','2022–2026 · 厦门大学，材料科学与工程学士'),
  junPerson('feng-yuxuan','冯宇煊',1792,'硕士研究生','硕士研究生','InAs 的化学气相运输（CVT）生长与功能应用','2022–2026 · 武汉理工大学，应用化学学士'),
  junPerson('cao-jie','曹杰',1793,'本科生','2024 级本科生','非晶氮化硼（a-BN）的 CVD 制备与电子器件应用','2024 年至今 · 厦门大学，材料科学与工程'),
  junPerson('li-qixing','李啟星',1797,'本科生','2025 级本科生','MoS₂ 的可控制备与功能应用','2025 年至今 · 厦门大学，材料科学与工程'),
  junPerson('zhang-rui','张睿',1795,'本科生','2025 级本科生','hBN 的 CVD 制备、界面调控与功能应用','2025 年至今 · 厦门大学，材料科学与工程'),
  junPerson('lu-jindi','鲁金迪',1794,'本科生','2025 级本科生','NbOX₂ 的化学气相运输（CVT）生长与调控','2025 年至今 · 厦门大学，材料科学与工程')
);
initialSite.gallery=[
  [2014, 'CVD 实验室 · 01', '实验空间'],
  [2015, 'CVD 实验室 · 02', '实验空间'],
  [2019, '化学实验室 · 01', '实验空间'],
  [2020, '化学实验室 · 02', '实验空间'],
  [2030, '自动化CVD-PECVD', '材料生长'],
  [2010, '4 英寸 hBN CVD', '材料生长'],
  [2016, '4 英寸 hBN CVD · 02', '材料生长'],
  [2022, '多温区自动化CVD', '材料生长'],
  [2023, '多温区自动化CVD · 02', '材料生长'],
  [2011, '5 英寸 PECVD', '材料生长'],
  [2027, '石英样品传送杆', '加工与表征'],
  [2012, '1600 °C 高温退火炉', '材料生长'],
  [2032, '3 英寸 TMD CVD', '材料生长'],
  [2017, '2 英寸 TMD CVDs', '材料生长'],
  [2021, '多套CVT生长系统', '材料生长'],
  [2008, '2 英寸 CVT系统', '材料生长'],
  [2024, '奥林巴斯偏光显微镜', '加工与表征'],
  [2091, '二维材料电动转移台', '加工与表征'],
  [2025, '激光切割机', '加工与表征'],
  [2026, '石英真空封管机', '加工与表征'],
  [2028, '等离子体刻蚀机', '加工与表征'],
  [2029, '等离子体刻蚀机 · 02', '加工与表征'],
  [2018, '匀胶机与热台', '加工与表征']
].map(([ref,title,category])=>({id:'equipment-'+ref,title,category,photo:junPhoto.get(ref),source:junDetail('img/1163801',ref)}));
initialSite.research.push(
  {id:'hbn-crystal',title:'晶圆级单晶六方氮化硼（hBN）生长',short:'晶圆级单晶六方氮化硼（hBN）生长',en:'Single-crystal hBN',
   intro:'控制晶核密度和取向，让相邻 hBN 晶畴在晶圆上无缝拼接。',
   body:'相邻晶畴在生长时能否沿同一方向排列，决定了它们相遇后能否拼成一片单晶。课题组研究单晶金属与合金表面的催化作用，调节前驱体反应和晶圆上各处的温度与气流，控制 hBN 的成核、层数与堆垛，为超薄介电层和范德华异质结构提供均匀的薄膜。',
   topics:['单晶金属和合金催化衬底','低密度成核与单一取向生长','晶畴拼接与缺陷控制','层数、堆垛与晶圆均匀性'],
   source:junDetail('yjfx/1160394',2058),photo:'/assets/hbn.webp',caption:'六方氮化硼晶畴在铜表面同向生长与拼接示意',date:'',project:'',projectSource:''},
  {id:'direct-growth',title:'低温无转移直接生长与片上集成',short:'低温无转移直接生长与片上集成',en:'Transfer-free integration',
   intro:'在器件允许的温度范围内，将二维材料直接生长在电极、绝缘衬底或芯片上。',
   body:'已完成部分加工的芯片对后续工艺温度有严格限制。课题组研究如何在较低温度下分解前驱体，并使 hBN、石墨烯和 TMD 在指定区域结晶。直接生长可以省去薄膜搬运步骤，研究重点包括界面洁净度、缺陷密度与 CMOS 工艺兼容性。',
   topics:['低温前驱体裂解与结晶','区域选择性生长','金属电极和绝缘衬底上的界面控制','预加工器件与 CMOS 芯片集成'],
   source:junDetail('yjfx/1160394',2059),photo:'/assets/chip.webp',caption:'二维材料在电极之间原位生长示意',date:'',project:'',projectSource:''}
);
initialSite.papers.push({
  id:'cellulose-acetate',title:'Evolution of cellulose acetate to monolayer graphene',
  journal:'Carbon',year:2021,volume:'174, 24–35',doi:'10.1016/j.carbon.2020.11.084',
  authors:'Mingguang Chen, Junzhu Li, Junwei Zhang, Yinchang Ma, Haocong Dong, Wangxiang Li, Elena Bekyarova, Yas Fadel Al-Hadeethi, Long Chen, Mohamed N. Hedhili, Bo Tian, Xixiang Zhang',
  topics:['石墨烯','单层生长'],summary:'以醋酸纤维素为固态碳源，研究其在铜衬底上转化为单层石墨烯的过程。',
  note:'Mingguang Chen、Junzhu Li 和 Junwei Zhang 为共同第一作者。',
  source:junDetail('lwcg/1160399',296958),publisher:'https://doi.org/10.1016/j.carbon.2020.11.084'
});
