// 由 2016—2026 考研真题例句的中文译文与词义逐条匹配生成。
// 只标记译文里确实出现、且不是“通过/进行”这类语法高频词支撑的义项。
export const KAOYAN_MEANING_FREQ: { [word: string]: { [meaning: string]: number } } = {
  "part": {
    "n. 一部分": 1
  },
  "base": {
    "n. 基础，底层": 1
  },
  "choice": {
    "n. 选择，抉择": 3
  },
  "author": {
    "n. 作者，作家": 3
  },
  "even": {
    "adv. 甚至": 1
  },
  "such": {
    "adj. 这样的": 1
  },
  "company": {
    "n. 公司，商号": 2
  },
  "university": {
    "n. 大学": 3
  },
  "state": {
    "n. 状态，国家": 1
  },
  "country": {
    "n. 国家，乡村，adj. 国家的，乡村的": 2
  },
  "research": {
    "n./v. 研究，调查": 3
  },
  "single": {
    "adj. 单一的，单身的": 1
  },
  "increase": {
    "vt&vi&n. 增加": 2
  },
  "provide": {
    "v. 提供": 3
  },
  "text": {
    "n. 文本，课文": 3
  },
  "education": {
    "n. 教育": 3
  },
  "government": {
    "n. 政府": 3
  },
  "system": {
    "n. 系统，体系": 3
  },
  "seem": {
    "v. 似乎，好像": 3
  },
  "report": {
    "vt&vi. 报告": 1
  },
  "develop": {
    "开发": 2,
    "v. 发展": 1
  },
  "centre": {
    "n. 中心": 3
  },
  "allow": {
    "v. 允许，准许": 3
  },
  "require": {
    "要求，命令": 1
  },
  "statement": {
    "n. 陈述，声明": 2
  },
  "society": {
    "n. 社会": 3
  },
  "cost": {
    "n. 成本，代价，v. 花费": 3
  },
  "understand": {
    "v. 理解，明白": 1
  },
  "offer": {
    "v. 提供": 3,
    "n. 提供": 3
  },
  "service": {
    "n. 服务": 2
  },
  "product": {
    "n. 产品，产物": 3
  },
  "experience": {
    "经历": 1
  },
  "suggest": {
    "v. 建议，暗示": 2
  },
  "decide": {
    "v. 决定，决心": 2
  },
  "however": {
    "adv. 然而": 3
  },
  "whether": {
    "conj. 是否": 1
  },
  "view": {
    "n. 观点，景色": 2
  },
  "improve": {
    "v. 改善": 2
  },
  "low": {
    "adj. 低的，矮的": 2
  },
  "market": {
    "n. 市场": 3
  },
  "support": {
    "v./n. 支持，支撑": 3
  },
  "include": {
    "v. 包括，包含": 3
  },
  "create": {
    "v. 创造": 1
  },
  "century": {
    "n. 世纪，百年": 3
  },
  "consider": {
    "考虑": 2
  },
  "industry": {
    "n. 工业，产业": 1
  },
  "process": {
    "n. 过程": 2
  },
  "rate": {
    "速度": 1
  },
  "fact": {
    "n. 事实": 3
  },
  "area": {
    "地区": 3
  },
  "million": {
    "num. 百万": 1
  },
  "lose": {
    "v. 失去，输掉": 3
  },
  "rise": {
    "v. 上升，升起": 3
  },
  "control": {
    "v. 控制，克制": 2,
    "n. 控制": 2
  },
  "space": {
    "n. 空间，太空": 3
  },
  "possible": {
    "adj. 可能的": 1
  },
  "ability": {
    "n. 能力": 3
  },
  "value": {
    "n. 价值": 2
  },
  "decision": {
    "n. 决定，决心": 1
  },
  "interest": {
    "n. 兴趣": 3
  },
  "issue": {
    "n. 问题": 1
  },
  "quality": {
    "n. 质量": 2
  },
  "reduce": {
    "v. 减少，减小": 2
  },
  "expect": {
    "v. 预料，预期": 1
  },
  "law": {
    "n. 法律，法令": 3
  },
  "environment": {
    "n. 环境，外界": 3
  },
  "economy": {
    "n. 经济": 3
  },
  "attention": {
    "n. 注意，留心": 1,
    "注意力": 1
  },
  "measure": {
    "v. 量，测量": 1
  },
  "professor": {
    "n. 教授": 3
  },
  "though": {
    "adv. 不过": 1
  },
  "nation": {
    "国家": 2
  },
  "customer": {
    "n. 顾客，主顾": 3
  },
  "ever": {
    "adv. 曾经，永远": 1
  },
  "success": {
    "n. 成功": 2
  },
  "knowledge": {
    "n. 知识，学识": 3
  },
  "stress": {
    "n. 压力": 2
  },
  "raise": {
    "提高": 1
  },
  "identify": {
    "v. 认出，识别，鉴定": 2
  },
  "population": {
    "n. 人口": 2
  },
  "risk": {
    "n. 风险，危险，冒险": 3
  },
  "lack": {
    "vi&vi&n. 缺乏，不足": 3
  },
  "continue": {
    "v. 继续，连续": 1
  },
  "record": {
    "n. 记录": 2,
    "v. 记录": 2
  },
  "community": {
    "n. 社区": 3
  },
  "challenge": {
    "n. 挑战": 1
  },
  "opportunity": {
    "n. 机会，良机": 3
  },
  "relationship": {
    "n. 关系，联系": 2
  },
  "although": {
    "conj. 尽管，虽然": 3
  },
  "condition": {
    "n. 状况，状态": 1
  },
  "behavior": {
    "n. 行为，举止，态度": 3
  },
  "global": {
    "adj. 全球的，全世界的": 1
  },
  "growth": {
    "n. 增长": 2
  },
  "task": {
    "n. 任务，工作": 1
  },
  "scientific": {
    "adj. 科学(上)的": 3
  },
  "effort": {
    "n. 努力": 3
  },
  "encourage": {
    "v. 鼓励，支持，助长": 1
  },
  "career": {
    "n. 生涯，职业，经历": 3
  },
  "influence": {
    "n. 影响": 3,
    "v. 影响": 3
  },
  "avoid": {
    "v. 避免，躲开": 2
  },
  "policy": {
    "n. 政策，方针": 3
  },
  "member": {
    "n. 成员，会员": 2
  },
  "explain": {
    "v. 解释": 3
  },
  "adult": {
    "n. 成年人": 3
  },
  "training": {
    "n. 训练，培训": 3
  },
  "nature": {
    "性质": 2
  },
  "situation": {
    "n. 情况，形势": 3
  },
  "several": {
    "adj. 几个，若干": 2
  },
  "graduate": {
    "n. 毕业生": 2
  },
  "decade": {
    "n. 十年，十年期": 2
  },
  "third": {
    "num. 第三": 1
  },
  "reach": {
    "伸出vi达到": 2
  },
  "earth": {
    "n. 地球，土地，v. 埋": 2
  },
  "standard": {
    "n. 标准，规格": 3,
    "adj. 标准的": 1
  },
  "air": {
    "n. 空气": 3
  },
  "contain": {
    "v. 包含，容纳": 1
  },
  "return": {
    "v./n. 返回，归还": 1
  },
  "affect": {
    "v. 影响": 3
  },
  "translate": {
    "v. 翻译，转化": 1
  },
  "purpose": {
    "n. 目的": 2
  },
  "appear": {
    "似乎": 1,
    "v. 出现": 2
  },
  "impact": {
    "n. 影响，作用": 2
  },
  "quite": {
    "adv. 相当，很": 2
  },
  "position": {
    "姿势": 1
  },
  "attitude": {
    "n. 态度，看法": 2
  },
  "communication": {
    "n. 通讯": 1
  },
  "protect": {
    "v. 保护，保卫，警戒": 3
  },
  "factor": {
    "n. 因素": 2,
    "因子，系数": 1
  },
  "firm": {
    "n. 商行，商号，公司": 1
  },
  "death": {
    "n. 死，死亡": 3
  },
  "academic": {
    "学术的": 1
  },
  "importance": {
    "n. 重要": 3,
    "重要性": 2
  },
  "decline": {
    "v./n. 下降，衰退": 1
  },
  "claim": {
    "v. 声称，主张": 2
  },
  "model": {
    "n. 模型": 2,
    "模式": 1
  },
  "expert": {
    "n. 专家": 3
  },
  "act": {
    "v. 行动": 1
  },
  "send": {
    "v. 发送，寄": 1
  },
  "accept": {
    "v. 接受": 3
  },
  "potential": {
    "n. 潜力": 2
  },
  "degree": {
    "学位": 2
  },
  "resource": {
    "n. 资源，财力": 3
  },
  "pause": {
    "n&vi. 中止，暂停": 1
  },
  "opinion": {
    "n. 意见，看法，主张": 1
  },
  "income": {
    "n. 收入": 3
  },
  "disease": {
    "n. 病，疾病": 1
  },
  "popular": {
    "流行的": 1
  },
  "material": {
    "n. 材料": 1
  },
  "prove": {
    "v. 证明": 2
  },
  "compare": {
    "v. 比较，对照": 1
  },
  "competition": {
    "n. 竞争，比赛": 3
  },
  "perhaps": {
    "adv. 也许，可能，多半": 2
  },
  "loss": {
    "损失": 1
  },
  "evidence": {
    "证据，证人": 2
  },
  "source": {
    "n. 来源，出处": 1
  },
  "security": {
    "n. 安全，安全感": 2
  },
  "pressure": {
    "n. 压力": 3,
    "压力": 3
  },
  "gap": {
    "间隔": 1
  },
  "especially": {
    "adv. 特别，尤其，格外": 3
  },
  "simply": {
    "adv. 简单地": 1
  },
  "responsibility": {
    "n. 责任": 3
  },
  "similar": {
    "adj. 相似的，类似的": 3
  },
  "chance": {
    "n. 机会，机遇": 3
  },
  "apply": {
    "v. 应用，实施，使用": 2
  },
  "oil": {
    "n. 油，石油": 1
  },
  "advantage": {
    "n. 优点，优势": 2
  },
  "manager": {
    "n. 经理，管理人": 2
  },
  "land": {
    "土地": 1,
    "n. 陆地": 1
  },
  "function": {
    "n. 功能": 1
  },
  "management": {
    "n. 管理": 3
  },
  "phrase": {
    "n. 短语": 1
  },
  "experiment": {
    "n. 实验": 2
  },
  "structure": {
    "n. 结构，构造": 3
  },
  "road": {
    "n. 道路": 3
  },
  "limit": {
    "限制": 2
  },
  "sometimes": {
    "adv. 有时": 3
  },
  "fear": {
    "担心": 2
  },
  "supply": {
    "v./n. 供应，供给": 3
  },
  "effective": {
    "adj. 有效的": 1
  },
  "prevent": {
    "v. 预防，防止": 3
  },
  "search": {
    "v./n. 搜索，寻找": 3
  },
  "response": {
    "响应": 2
  },
  "president": {
    "会长": 1,
    "n. 总统": 1
  },
  "climate": {
    "n. 气候": 3
  },
  "traffic": {
    "n. 交通，通行": 2
  },
  "determine": {
    "v. 决定": 1,
    "决心": 2
  },
  "gain": {
    "v. 获得": 1
  },
  "prepare": {
    "vt&vi. 准备，预备": 1
  },
  "publish": {
    "发表": 3
  },
  "positive": {
    "积极的": 1
  },
  "increasingly": {
    "adv. 日益，越来越多地": 2
  },
  "trade": {
    "n. 贸易": 2
  },
  "therefore": {
    "adv. 因此，所以": 2
  },
  "achieve": {
    "v. 完成，实现": 2
  },
  "conflict": {
    "冲突": 2
  },
  "nearly": {
    "adv. 几乎，差不多": 1
  },
  "status": {
    "n. 地位，身分": 2
  },
  "various": {
    "adj. 各种各样的，不同的": 1
  },
  "maintain": {
    "v. 维持": 2
  },
  "failure": {
    "n. 失败": 1
  },
  "feature": {
    "n. 特征，特色": 2
  },
  "hundred": {
    "num. 一百": 1
  },
  "simple": {
    "adj. 简单的，朴素的": 1
  },
  "theory": {
    "n. 理论，学说": 1
  },
  "image": {
    "形象": 2
  },
  "couple": {
    "几个": 1
  },
  "select": {
    "v. 选择，挑选": 2
  },
  "attract": {
    "v. 吸引": 2
  },
  "method": {
    "n. 方法，办法": 2
  },
  "rest": {
    "n./v. 休息，剩余": 1
  },
  "difficulty": {
    "adj. 困难": 2
  },
  "network": {
    "网络": 3
  },
  "detail": {
    "n. 细节": 2
  },
  "normal": {
    "adj. 正常的，普通的": 1
  },
  "discover": {
    "v. 发现": 3
  },
  "device": {
    "n. 器械，装置": 1
  },
  "court": {
    "n. 法院，法庭": 3
  },
  "drug": {
    "n. 药，药物，药材": 1
  },
  "range": {
    "范围": 1
  },
  "solution": {
    "n. 解决，解答": 3
  },
  "indicate": {
    "表明": 2
  },
  "respect": {
    "v./n. 尊重，尊敬": 2
  },
  "error": {
    "n. 错误，谬误": 2
  },
  "belief": {
    "信念": 1
  },
  "museum": {
    "n. 博物馆": 3
  },
  "finally": {
    "adv. 最后": 1
  },
  "concept": {
    "n. 概念，观念，设想": 3
  },
  "crime": {
    "犯罪": 3,
    "n. 罪，罪行": 1
  },
  "damage": {
    "v. 损害，毁坏": 3,
    "n. 损害": 3
  },
  "labor": {
    "n. 劳动，劳工": 2
  },
  "progress": {
    "进步": 2,
    "n. 前进，进展": 1
  },
  "robot": {
    "n. 机器人": 3
  },
  "movement": {
    "n. 动作，活动": 1
  },
  "mistake": {
    "n. 错误": 3
  },
  "enter": {
    "v. 走进，进入": 3
  },
  "charge": {
    "n. 费用": 2
  },
  "variety": {
    "种类": 1
  },
  "race": {
    "n. 比赛，竞赛，竞争": 2
  },
  "manage": {
    "v. 管理": 3
  },
  "treat": {
    "v. 对待": 2
  },
  "employer": {
    "n. 雇佣者，雇主": 3
  },
  "literature": {
    "文献": 1
  },
  "profit": {
    "利润": 2
  },
  "weight": {
    "n. 重量，体重": 2
  },
  "investment": {
    "n. 投资，投资额，投入": 3
  },
  "crisis": {
    "n. 危机": 3
  },
  "immigrant": {
    "n. 移民": 1
  },
  "reality": {
    "n. 现实": 3
  },
  "comment": {
    "n. 评论，意见": 3
  },
  "consequence": {
    "n. 结果，后果": 3
  },
  "style": {
    "n. 风格，样式": 3
  },
  "waste": {
    "v./n. 浪费，废物": 1
  },
  "predict": {
    "v. 预言，预告，预测": 3
  },
  "highly": {
    "adv. 高度地，很，非常": 2
  },
  "purchase": {
    "n. 买，购买": 2
  },
  "director": {
    "导演": 1
  },
  "replace": {
    "v. 取代，替换": 3
  },
  "print": {
    "v. 印刷": 1,
    "n. 印刷": 1
  },
  "shape": {
    "v. 塑造": 2
  },
  "screen": {
    "n. 屏幕，银幕": 2
  },
  "struggle": {
    "v./n. 斗争，挣扎": 1
  },
  "lay": {
    "铺设": 1
  },
  "expand": {
    "v. 扩大": 3
  },
  "cross": {
    "v. 穿过": 1
  },
  "fund": {
    "基金": 1,
    "n. 资金": 2
  },
  "conduct": {
    "n. 举止，行为": 1
  },
  "safety": {
    "n. 安全": 3
  },
  "region": {
    "n. 地区，地带": 2
  },
  "reflect": {
    "反映": 3
  },
  "aim": {
    "v. 瞄准，针对": 1
  },
  "worth": {
    "n. 价值": 1
  },
  "freedom": {
    "n. 自由": 2
  },
  "reveal": {
    "揭示，揭露": 3
  },
  "poverty": {
    "n. 贫穷，贫困": 1
  },
  "advance": {
    "n. 进展": 2
  },
  "limited": {
    "adj. 有限的": 2
  },
  "police": {
    "n. 警察": 1
  },
  "attempt": {
    "v. 尝试，试图": 3
  },
  "wealth": {
    "n. 财富": 2
  },
  "title": {
    "n. 标题，头衔": 1
  },
  "trust": {
    "n. 信任": 3
  },
  "track": {
    "轨道": 1,
    "路径": 1
  },
  "warn": {
    "v. 警告，提醒": 2
  },
  "extra": {
    "adj. 额外的": 1
  },
  "ignore": {
    "v. 不顾，不理，忽视": 3
  },
  "fuel": {
    "n. 燃料": 3
  },
  "danger": {
    "n. 危险": 1
  },
  "option": {
    "n. 选择，选择权": 2
  },
  "background": {
    "n. 背景，后景，经历": 3
  },
  "colleague": {
    "n. 同事，同僚": 3
  },
  "intend": {
    "vt. 想要，打算": 1
  },
  "strategy": {
    "n. 战略": 2,
    "策略": 1
  },
  "exact": {
    "精确的": 1
  },
  "journal": {
    "n. 日报，杂志": 1
  },
  "authority": {
    "n. 当局，官方": 1
  },
  "association": {
    "n. 协会，团体": 3
  },
  "cheap": {
    "adj. 廉价的": 1
  },
  "flight": {
    "n. 航班": 2
  },
  "spread": {
    "v./n. 传播，展开": 2
  },
  "indeed": {
    "确实": 1
  },
  "safe": {
    "adj. 安全的": 1
  },
  "nor": {
    "conj. 也不": 1
  },
  "debate": {
    "n&vi. 争论，辩论": 2
  },
  "educate": {
    "v. 教育": 2
  },
  "compete": {
    "竞争": 2
  },
  "boss": {
    "n. 老板，上司": 3
  },
  "unless": {
    "conj. 除非，如果不": 3
  },
  "unemployment": {
    "n. 失业，失业率": 3
  },
  "application": {
    "n. 请求，申请": 2
  },
  "participant": {
    "n. 参与者，参加者": 3
  },
  "union": {
    "协会": 1
  },
  "threat": {
    "n. 威胁，恐吓，凶兆": 3
  },
  "emotion": {
    "n. 情感，感情": 1
  },
  "western": {
    "adj. 西方的": 2
  },
  "marriage": {
    "n. 结婚，婚姻": 2
  },
  "capacity": {
    "n. 容量": 1
  },
  "obvious": {
    "adj. 明显的，显而易见的": 2
  },
  "relation": {
    "n. 关系，联系": 1
  },
  "passenger": {
    "n. 乘客，旅客，过路人": 3
  },
  "represent": {
    "代表": 2
  },
  "mile": {
    "n. 英里": 1
  },
  "regular": {
    "整齐的": 1
  },
  "voice": {
    "n. 声音，嗓音": 1
  },
  "extend": {
    "扩大": 1
  },
  "majority": {
    "n. 多数，大多数": 3
  },
  "forest": {
    "n. 森林": 2
  },
  "finding": {
    "n. 发现": 1
  },
  "gas": {
    "气体": 2
  },
  "audience": {
    "n. 听众，观众，读者": 1
  },
  "expression": {
    "表达": 2
  },
  "temperature": {
    "n. 温度": 1
  },
  "principle": {
    "n. 原则，原理": 1
  },
  "consume": {
    "v. 消耗，消费": 3
  },
  "campus": {
    "n. 校园，学校场地": 3
  },
  "pain": {
    "n. 痛，疼痛": 1
  },
  "aid": {
    "n. 帮助，救护": 1
  },
  "cell": {
    "n. 细胞": 1
  },
  "confidence": {
    "信心": 1
  },
  "resident": {
    "n. 居民": 3
  },
  "innovation": {
    "n. 创新，革新": 3
  },
  "succeed": {
    "v. 成功，继承": 3
  },
  "strike": {
    "v. 打击，罢工": 1,
    "n. 罢工": 1
  },
  "examine": {
    "v. 检查，仔细观察": 1
  },
  "instruction": {
    "教学": 1
  },
  "cancer": {
    "n. 癌，癌症，肿瘤": 2
  },
  "rely": {
    "v. 依赖，依靠": 3
  },
  "release": {
    "v. 释放": 1,
    "发表": 1
  },
  "harm": {
    "n. 伤害，损害": 2
  },
  "imply": {
    "v. 暗示，意指": 2
  },
  "tradition": {
    "n. 传统，惯例": 1
  },
  "vocabulary": {
    "n. 词汇": 3
  },
  "invite": {
    "v. 邀请，聘请": 1
  },
  "reform": {
    "vt&n. 改革，改良": 3
  },
  "efficiency": {
    "n. 效率": 1
  },
  "gender": {
    "n. 性别，性": 3
  },
  "dangerous": {
    "危险的": 2
  },
  "emerge": {
    "v. 出现，涌现": 2
  },
  "enhance": {
    "v. 提高，增强": 1
  },
  "connect": {
    "v. 连接，连结": 1
  },
  "debt": {
    "n. 债，债务，欠债": 3
  },
  "diet": {
    "n. 饮食，食物": 1
  },
  "connection": {
    "n. 连接，联系": 3
  },
  "manufacture": {
    "v. 制造": 3,
    "n. 制造": 3
  },
  "employment": {
    "使用": 1
  },
  "advocate": {
    "n. 倡导者": 1
  },
  "contrast": {
    "n. 对比，对照，悬殊": 1
  },
  "vehicle": {
    "n. 车辆，机动车": 2
  },
  "artist": {
    "n. 艺术家，美术家": 3
  },
  "novel": {
    "n. 小说": 1
  },
  "analysis": {
    "n. 分析，分解，解析": 2
  },
  "citizen": {
    "n. 公民": 3
  },
  "strength": {
    "n. 力量，实力": 1
  },
  "advanced": {
    "adj. 先进的": 1
  },
  "budget": {
    "n. 预算": 2
  },
  "explore": {
    "vt&vi. 探险，探索": 2
  },
  "estimate": {
    "v. 估计，评价": 3,
    "n. 估计": 3
  },
  "agriculture": {
    "n. 农业，农艺": 1
  },
  "scan": {
    "扫描": 1
  },
  "distance": {
    "n. 距离，间距": 1,
    "远处": 1
  },
  "ban": {
    "禁止": 3
  },
  "basis": {
    "n. 基础，根据": 2
  },
  "boost": {
    "v. 促进，提高": 1
  },
  "reserve": {
    "v. 储备，保留": 1
  },
  "productivity": {
    "n. 生产力，生产率": 2
  },
  "revolution": {
    "n. 革命": 2
  },
  "previous": {
    "前的": 1
  },
  "attractive": {
    "adj. 有吸引力的": 1
  },
  "communicate": {
    "传达": 2
  },
  "candidate": {
    "n. 候选人": 2
  },
  "identity": {
    "n. 身份，特性": 2
  },
  "web": {
    "n. 网，网络": 2
  },
  "original": {
    "adj. 最初的": 1
  },
  "signal": {
    "n. 信号": 3
  },
  "expectation": {
    "n. 期待，期望，预期": 3
  },
  "recession": {
    "n. 衰退，不景气，后退": 1
  },
  "ourselves": {
    "pron. 我们自己": 2
  },
  "burn": {
    "燃烧": 2
  },
  "decrease": {
    "vi&n. 减少，减少": 2
  },
  "obtain": {
    "v. 获得，得到，买到": 3
  },
  "ahead": {
    "提前": 1
  },
  "obesity": {
    "n. 肥胖，肥胖症": 1
  },
  "threaten": {
    "vt&vi. 威胁，恐吓": 2
  },
  "marry": {
    "v. 结婚": 1
  },
  "criminal": {
    "n. 犯人，罪犯，刑事犯": 1
  },
  "familiar": {
    "adj. 熟悉的": 1
  },
  "friendly": {
    "adj. 友好的，友谊的": 2
  },
  "useful": {
    "adj. 有用的": 2
  },
  "series": {
    "n. 连续，系列": 3
  },
  "visitor": {
    "n. 访客，游客": 3
  },
  "revenue": {
    "n. 收入，税收": 3
  },
  "calorie": {
    "n. 卡路里，热量": 1
  },
  "cite": {
    "v. 引用，引证": 3
  },
  "pupil": {
    "n. 学生，小学生": 3
  },
  "insurance": {
    "n. 保险": 3
  },
  "label": {
    "n. 标签": 1
  },
  "differ": {
    "v. 不同，相异": 2
  },
  "admit": {
    "v. 承认": 2
  },
  "contribution": {
    "贡献": 2
  },
  "complain": {
    "v. 抱怨，拆苦": 3
  },
  "rent": {
    "v. 出租": 1
  },
  "circumstance": {
    "n. 情况，条件": 1
  },
  "target": {
    "n. 目标，靶子": 2
  },
  "alter": {
    "v. 改变，变更": 3
  },
  "sensitive": {
    "adj. 敏感的": 1
  },
  "requirement": {
    "要求": 2
  },
  "property": {
    "n. 财产，资产": 1
  },
  "eliminate": {
    "v. 消灭，消除，排除": 1
  },
  "engineering": {
    "n. 工程，工程学": 3
  },
  "teenager": {
    "n. 青少年": 3
  },
  "secretary": {
    "大臣": 1
  },
  "complaint": {
    "n. 抱怨": 1
  },
  "priority": {
    "n. 优先，优先权": 3,
    "优先事项": 3
  },
  "sex": {
    "n. 性别，性": 2
  },
  "prospect": {
    "前景，前程": 3
  },
  "payment": {
    "n. 支付，支付的款项": 2
  },
  "anxiety": {
    "n. 焦虑，忧虑": 3
  },
  "psychology": {
    "n. 心理学，心理": 3
  },
  "talent": {
    "人才": 3
  },
  "fiction": {
    "n. 小说": 1,
    "虚构，杜撰": 1
  },
  "preserve": {
    "保存": 3
  },
  "explanation": {
    "n. 解释，说明": 3
  },
  "flow": {
    "v. 流动": 1
  },
  "technique": {
    "n. 技术，技巧": 3,
    "方法": 1
  },
  "delay": {
    "延误": 1
  },
  "broad": {
    "广泛的": 1
  },
  "sufficient": {
    "adj. 足够的，充分的": 1
  },
  "wealthy": {
    "adj. 富有的，富裕的，丰富的，n. 富人，有钱人": 3
  },
  "exhibit": {
    "陈列，展览": 1
  },
  "blame": {
    "v. 责备，把…归咎于": 1
  },
  "invest": {
    "v. 投资": 2,
    "投入": 1
  },
  "emphasis": {
    "n. 强调，重点，重要性": 1
  },
  "survival": {
    "n. 生存，幸存": 1
  },
  "import": {
    "vt&n. 输入，进口": 3
  },
  "invention": {
    "n. 发明，创造": 3
  },
  "discovery": {
    "n. 发现": 2
  },
  "element": {
    "要素": 2
  },
  "narrow": {
    "adj. 狭的，狭窄的": 1
  },
  "transfer": {
    "v. 转移": 1,
    "调动vi转移": 1
  },
  "participate": {
    "v. 参与，参加": 1
  },
  "advise": {
    "建议": 3,
    "通知": 1
  },
  "loan": {
    "n. 贷款": 1
  },
  "recommend": {
    "v. 推荐，介绍": 1
  },
  "valuable": {
    "adj. 有价值的，宝贵的": 1
  },
  "contract": {
    "n. 契约，合同": 3
  },
  "district": {
    "地区，区域": 1
  },
  "moreover": {
    "adv. 再者，加之，此外": 2
  },
  "strengthen": {
    "v. 加强，巩固": 1
  },
  "cash": {
    "n. 现金，现款": 1
  },
  "secret": {
    "n. 秘密": 2
  },
  "thought": {
    "n. 思想，想法": 1
  },
  "persuade": {
    "v. 说服": 1
  },
  "software": {
    "软件": 3
  },
  "evolution": {
    "发展": 1
  },
  "corporation": {
    "n. 公司，企业": 3
  },
  "athlete": {
    "n. 运动员": 1
  },
  "outcome": {
    "n. 结果，后果，成果": 1
  },
  "surface": {
    "n. 表面，外表": 2
  },
  "entry": {
    "n. 入口处": 1
  },
  "justice": {
    "司法": 1
  },
  "notice": {
    "v. 注意": 1,
    "注意": 1
  },
  "final": {
    "adj. 最后的": 1
  },
  "rarely": {
    "adv. 很少，难得": 2
  },
  "privacy": {
    "n. 隐私，私密，隐居": 3
  },
  "cycle": {
    "n. n自行车，循环": 1
  },
  "satellite": {
    "n. 卫星": 3
  },
  "salary": {
    "n. 薪水，工资": 1
  },
  "guarantee": {
    "n. 保证": 2
  },
  "annual": {
    "adj. 每年的": 1
  },
  "comfort": {
    "安慰": 2,
    "v. 安慰": 2
  },
  "request": {
    "n&v. 请求，要求": 3
  },
  "foundation": {
    "基金": 1
  },
  "engine": {
    "n. 发动机，引擎": 2
  },
  "symbol": {
    "n. 象征": 1
  },
  "earthquake": {
    "n. 地震": 1
  },
  "arise": {
    "v. 出现": 2
  },
  "curiosity": {
    "n. 好奇，好奇心": 3
  },
  "widespread": {
    "adj. 广泛的，普遍的": 2
  },
  "suitable": {
    "adj. 合适的，适宜的": 1
  },
  "favor": {
    "n. 恩惠，支持": 1
  },
  "transport": {
    "v. 运输": 1,
    "n. 运输": 1
  },
  "notion": {
    "n. 概念，观念": 2
  },
  "perspective": {
    "观点": 1
  },
  "friendship": {
    "n. 友谊，友好": 3
  },
  "ambition": {
    "n. 雄心，抱负，野心": 1
  },
  "definition": {
    "n. 定义，释义": 1
  },
  "reject": {
    "v. 拒绝": 1
  },
  "disappear": {
    "消失": 1
  },
  "leadership": {
    "n. 领导": 1
  },
  "inspire": {
    "v. 鼓舞": 1
  },
  "youth": {
    "青年": 1
  },
  "phenomenon": {
    "n. 现象": 3
  },
  "physician": {
    "n. 医生，内科医生": 3
  },
  "duty": {
    "责任": 1,
    "n. 职责": 1
  },
  "assistant": {
    "助教": 2,
    "n. 助手，助理": 1
  },
  "administration": {
    "n. 管理": 2,
    "管理部门": 1
  },
  "enormous": {
    "adj. 巨大的，庞大的": 1
  },
  "conservation": {
    "n. 保存，保护": 3
  },
  "concentrate": {
    "v. 集中": 3
  },
  "impression": {
    "印象": 2
  },
  "immediate": {
    "直接的": 1
  },
  "commission": {
    "委员会": 1
  },
  "insist": {
    "v. 坚持": 2,
    "坚持要求": 2
  },
  "editor": {
    "n. 编辑，编者，校订者": 3
  },
  "scholar": {
    "n. 学者(尤指文学方面)": 1
  },
  "institute": {
    "n. 研究所": 1
  },
  "plastic": {
    "n. 塑料": 3
  },
  "wisdom": {
    "n. 智慧，明智": 1
  },
  "mood": {
    "n. 心情，情绪": 3
  },
  "neglect": {
    "v. 忽视，忽略": 3
  },
  "transform": {
    "v. 改变": 3
  },
  "inflation": {
    "n. 通货膨胀，膨胀，充气，夸大": 3
  },
  "atmosphere": {
    "n. 大气": 2
  },
  "seldom": {
    "adv. 很少，不常": 1
  },
  "tip": {
    "v. 给小费": 1
  },
  "pose": {
    "摆姿势、造成、提出": 1
  },
  "cancel": {
    "v. 取消，撤消": 3
  },
  "depth": {
    "n. 深度": 1
  },
  "protein": {
    "n. 蛋白质，朊": 1
  },
  "profession": {
    "n. 职业": 3
  },
  "specialist": {
    "n. 专家": 1
  },
  "possess": {
    "v. 占用，拥有(财产)": 1
  },
  "attribute": {
    "n. 属性": 1
  },
  "continent": {
    "n. 大陆": 3
  },
  "reduction": {
    "n. 减少，减小，缩减": 2
  },
  "stimulate": {
    "v. 刺激，激励，激发": 2
  },
  "volunteer": {
    "n. 志愿者": 1
  },
  "meanwhile": {
    "adv. 同时，当时": 3
  },
  "merely": {
    "adv. 仅仅，只不过": 1
  },
  "absorb": {
    "v. 吸收": 2
  },
  "belong": {
    "v. 属于，附属": 2
  },
  "joy": {
    "n. 欢乐，喜悦": 1
  },
  "highway": {
    "n. 公路": 1
  },
  "publication": {
    "出版": 3,
    "出版物": 2
  },
  "poetry": {
    "n. 诗，诗歌，诗作": 2
  },
  "usual": {
    "adj. 通常的": 1
  },
  "adjust": {
    "v. 调整，调节": 2
  },
  "announce": {
    "v. 宣布，宣告，发表": 3
  },
  "exposure": {
    "曝光": 1
  },
  "acknowledge": {
    "v. 承认": 3
  },
  "imagination": {
    "n. 想象": 2,
    "想象力": 1
  },
  "incentive": {
    "n. 激励，动机": 2
  },
  "airline": {
    "n. 航空公司": 2
  },
  "asset": {
    "n. 资产，财产": 3
  },
  "leisure": {
    "n. 空闲时间": 1
  },
  "council": {
    "n. 理事会，委员会": 2
  },
  "document": {
    "n. 公文，文件": 1
  },
  "entertainment": {
    "n. 娱乐，消遣，款待": 3
  },
  "ceremony": {
    "n. 典礼，仪式": 2
  },
  "procedure": {
    "n. 程序": 3
  },
  "stick": {
    "v. 粘贴，坚持": 1
  },
  "observation": {
    "n. 注意": 1,
    "观察": 3
  },
  "jam": {
    "n. 果酱": 1
  },
  "location": {
    "n. 位置，场所": 1
  },
  "inevitable": {
    "adj. 不可避免的，必然的": 3
  },
  "independence": {
    "n. 独立，自主，自立": 1
  },
  "satisfy": {
    "v. 满足，使满意": 2
  },
  "recruit": {
    "v. 招募，招聘，吸收，n. 新成员，新兵": 1
  },
  "skin": {
    "n. 皮肤": 1
  },
  "retail": {
    "n. 零售，零售业": 3
  },
  "grain": {
    "n. 谷物，谷粒": 1
  },
  "proposal": {
    "n. 提议，建议": 3
  },
  "exhibition": {
    "n. 展览，陈列": 1
  },
  "edge": {
    "n. 边缘，边": 1
  },
  "recycle": {
    "回收": 1
  },
  "selection": {
    "n. 选择，挑选": 1
  },
  "instrument": {
    "n. 仪器": 1,
    "工具": 1
  },
  "empty": {
    "空的": 1
  },
  "valley": {
    "n. 山谷": 1
  },
  "clothing": {
    "n. 衣服，被褥": 1
  },
  "pursuit": {
    "n. 追求，追赶，嗜好": 1
  },
  "assumption": {
    "n. 假设，设想": 1
  },
  "equality": {
    "n. 等同，平等": 3
  },
  "suspect": {
    "v. 怀疑": 2
  },
  "spirit": {
    "n. 精神，灵魂": 3
  },
  "muscle": {
    "n. 肌肉，肌": 3
  },
  "beat": {
    "打败": 1
  },
  "peak": {
    "n. 山顶，巅": 1
  },
  "delete": {
    "v. 删除": 1
  },
  "literary": {
    "adj. 文学(上)的": 3
  },
  "reference": {
    "n. 参考": 2
  },
  "register": {
    "n&vt. 登记，注册": 2
  },
  "invent": {
    "v. 发明，创造": 3
  },
  "season": {
    "n. 季节，赛季": 3
  },
  "congress": {
    "国会，议会": 3
  },
  "category": {
    "n. 种类，类别": 1
  },
  "infant": {
    "n. 婴儿": 3
  },
  "battle": {
    "斗争": 3
  },
  "divorce": {
    "n. 离婚，离异": 3,
    "vi. 离婚": 3
  },
  "accurate": {
    "adj. 准确的，正确无误的": 1
  },
  "weigh": {
    "v. 称重，权衡": 1
  },
  "elite": {
    "n. 精英，精华": 3
  },
  "trial": {
    "n. 试，试验": 2
  },
  "distinction": {
    "n. 差别，不同，区分": 1
  },
  "automation": {
    "n. 自动，自动化": 3
  },
  "plenty": {
    "n. 丰富，充足，大量": 1
  },
  "curriculum": {
    "n. 课程，课程体系": 3
  },
  "remark": {
    "vt&vi&n. 评论，谈论": 1
  },
  "contrary": {
    "n. 相反": 1
  },
  "interact": {
    "v. 互动，相互作用": 3
  },
  "scheme": {
    "n. 计划，规划": 1
  },
  "desert": {
    "n. 沙漠": 1
  },
  "usage": {
    "n. 使用，对待": 1
  },
  "surround": {
    "v. 包围，围绕": 1
  },
  "whereas": {
    "conj. 然而，尽管": 1
  },
  "journey": {
    "n. 旅行，旅程": 3,
    "n. 旅行": 1
  },
  "anticipate": {
    "v. 预料，预期，期望": 1
  },
  "finance": {
    "n. 财政，金融": 1
  },
  "guideline": {
    "n. 指南，指导方针": 2
  },
  "route": {
    "n. 路，路线，路程": 3
  },
  "protest": {
    "vt&vi&n. 抗议": 1
  },
  "journalist": {
    "n. 记者，新闻工作者": 1
  },
  "boom": {
    "n./v. 繁荣，激增": 1
  },
  "fairly": {
    "adv. 相当": 2
  },
  "stable": {
    "adj. 稳定的，不变的": 1
  },
  "zone": {
    "n. 地区，区域，范围": 2
  },
  "philosophy": {
    "n. 哲学": 1
  },
  "modify": {
    "v. 更改，修改": 1
  },
  "literacy": {
    "n. 读写能力，有文化": 1
  },
  "emergency": {
    "n. 紧急情况，突然事件": 1
  },
  "restore": {
    "v. 恢复": 3
  },
  "accelerate": {
    "v. (使)加快": 2
  },
  "era": {
    "n. 时代，年代": 2
  },
  "prison": {
    "n. 监狱，监禁": 1
  },
  "barrier": {
    "n. 栅栏，屏障": 1
  },
  "infrastructure": {
    "n. 基础设施": 3
  },
  "landscape": {
    "n. 风景，景观": 1
  },
  "crucial": {
    "adj. 至关重要的，决定性的": 1
  },
  "rock": {
    "n. 岩石": 1
  },
  "devote": {
    "v. 将…奉献，致力于": 1
  },
  "broadcast": {
    "n. 广播，播音": 2
  },
  "greenhouse": {
    "n. 温室，玻璃暖房": 2
  },
  "luxury": {
    "n. 奢侈，奢华": 1
  },
  "remind": {
    "v. 提醒，使想起": 3
  },
  "sacrifice": {
    "n&vt. 牺牲": 1
  },
  "tuition": {
    "学费、教学": 2
  },
  "laboratory": {
    "n. 实验室，研究室": 3
  },
  "tendency": {
    "n. 趋向，趋势，倾向": 1
  },
  "coast": {
    "n. 海岸，海滨(地区)": 1
  },
  "obstacle": {
    "n. 障碍，障碍物，妨害": 1
  },
  "constitute": {
    "v. 构成，组成": 1
  },
  "abuse": {
    "v. 滥用": 1,
    "n. 滥用": 1
  },
  "motor": {
    "机动车": 1
  },
  "thrive": {
    "v. 兴旺，繁荣，旺盛": 2
  },
  "profound": {
    "adj. 深刻的，深远的": 1
  },
  "flood": {
    "v. 淹没": 1,
    "n. 洪水": 2
  },
  "village": {
    "n. 村庄": 2
  },
  "bond": {
    "n. 联结，联系": 2
  },
  "weapon": {
    "n. 武器，兵器": 3
  },
  "prejudice": {
    "n. 偏见，成见": 2
  },
  "vitamin": {
    "n. 维生素，维他命": 1
  },
  "mirror": {
    "v. 反映，反射": 1
  },
  "quote": {
    "v. 引用，引证": 1
  },
  "trap": {
    "n. 陷阱": 1
  },
  "bias": {
    "n. 偏见，偏心": 2
  },
  "photograph": {
    "n. 照片，相片": 3
  },
  "disorder": {
    "n. 混乱，杂乱": 1
  },
  "encounter": {
    "v. 遭遇，遇到": 1
  },
  "overwhelm": {
    "v. 压倒，使不知所措": 1
  },
  "sponsor": {
    "v. 发起": 1
  },
  "neighborhood": {
    "n. 社区，邻里": 3
  },
  "principal": {
    "adj. 主要的": 1
  },
  "proof": {
    "证明": 2,
    "n. 证据": 1
  },
  "investigate": {
    "vt&vi. 调查": 2
  },
  "genuine": {
    "真正的": 2
  },
  "exception": {
    "n. 例外，除外": 1
  },
  "permit": {
    "v. 允许": 1
  },
  "core": {
    "n. 果实的心，核心": 3
  },
  "unexpected": {
    "adj. 想不到的，意外的": 2
  },
  "occupation": {
    "职业": 2
  },
  "delivery": {
    "n. 投递": 2
  },
  "historian": {
    "n. 历史学家": 3
  },
  "restrict": {
    "v. vt限制，限定，约束": 1
  },
  "democratic": {
    "adj. 民主的，民主政体的": 1
  },
  "compensate": {
    "v. 补偿，赔偿": 1
  },
  "resist": {
    "vt&vi. 抵抗，抵制": 1
  },
  "legislation": {
    "n. 立法，法律": 3
  },
  "controversy": {
    "n. 争论，争议": 2
  },
  "collapse": {
    "崩溃，瓦解": 1
  },
  "extensive": {
    "广泛的": 1
  },
  "assistance": {
    "n. 援助，帮助，协助": 1
  },
  "insect": {
    "n. 昆虫，虫": 1
  },
  "nearby": {
    "adj. 附近的": 3
  },
  "lend": {
    "v. 借出": 1
  },
  "genius": {
    "n. 天才，天赋，天资": 1
  },
  "victory": {
    "n. 胜利": 2
  },
  "feedback": {
    "n. 回授，反馈，反应": 2
  },
  "arouse": {
    "v. 引起，唤起": 1
  },
  "theme": {
    "n. 主题，题目": 1
  },
  "combination": {
    "n. 结合，联合": 1
  },
  "database": {
    "n. 数据库": 2
  },
  "wise": {
    "adj. 明智的，聪明的": 1
  },
  "remarkable": {
    "adj. 异常的，非凡的": 2
  },
  "fatal": {
    "adj. 致命的": 1
  },
  "lobby": {
    "v. 游说": 3
  },
  "calm": {
    "冷静、镇定": 1
  },
  "bury": {
    "v. 埋葬，葬": 1
  },
  "drought": {
    "n. 旱灾，干旱": 2
  },
  "sympathy": {
    "n. 同情，同感": 3
  },
  "mechanism": {
    "n. 机制，机械装置": 1
  },
  "ethic": {
    "伦理": 3
  },
  "representative": {
    "n. 代表": 2
  },
  "qualification": {
    "n. 资格，条件": 1
  },
  "retain": {
    "v. 保持，保留，保有": 2
  },
  "stability": {
    "n. 稳定，稳定性，巩固": 2
  },
  "fossil": {
    "n. 化石": 3
  },
  "forum": {
    "n. 论坛，讨论会，广场": 1
  },
  "preparation": {
    "n. 准备，预备": 1
  },
  "dean": {
    "n. 院长，系主任": 1
  },
  "accumulate": {
    "v. 积累": 1
  },
  "railway": {
    "n. 铁路，铁道": 1
  },
  "integrate": {
    "融入": 1
  },
  "component": {
    "n. 组成部分": 1
  },
  "prosperity": {
    "n. 繁荣": 3
  },
  "imitate": {
    "v. 模仿，仿效": 2
  },
  "distribute": {
    "v. 分发，分送": 1
  },
  "phase": {
    "n. 阶段": 1
  },
  "revise": {
    "v. 修订，校订": 1
  },
  "exceed": {
    "v. 超过，胜过": 1
  },
  "implement": {
    "v. 实施，执行": 2
  },
  "pension": {
    "n. 养老金，退休金": 1
  },
  "sink": {
    "v. 下沉，沉没": 1
  },
  "beneficial": {
    "adj. 有利的，有益的": 1
  },
  "jury": {
    "n. 陪审团": 1
  },
  "motion": {
    "n. 运动": 1
  },
  "commodity": {
    "n. 商品，日用品": 1
  },
  "negotiate": {
    "v. 谈判，协商": 2
  },
  "compromise": {
    "n. 妥协，和解": 1
  },
  "endure": {
    "v. 忍受": 2
  },
  "command": {
    "v. 命令，指挥": 1
  },
  "norm": {
    "n. 标准，规范，准则": 2
  },
  "hazard": {
    "n. 危险": 1
  },
  "arrest": {
    "v. 逮捕，拘留": 1
  },
  "magic": {
    "n. 魔法，巫术": 1
  },
  "philosopher": {
    "n. 哲学家": 1
  },
  "stranger": {
    "n. 陌生人": 3
  },
  "shock": {
    "n. 震惊": 2
  },
  "strive": {
    "v. 努力，奋斗": 2
  },
  "passion": {
    "n. 激情，热情": 2,
    "爱好": 1
  },
  "biology": {
    "n. 生物学": 1
  },
  "parliament": {
    "n. 议会，国会": 1
  },
  "penalty": {
    "n. 处罚，惩罚": 3
  },
  "distract": {
    "v. 分散注意力": 1
  },
  "enemy": {
    "n. 敌人": 1
  },
  "automobile": {
    "n. 汽车，机动车": 1
  },
  "calculate": {
    "v. 计算": 1
  },
  "poet": {
    "n. 诗人": 1
  },
  "soul": {
    "n. 灵魂，心灵": 1
  },
  "pioneer": {
    "先驱者": 1
  },
  "interference": {
    "n. 干涉，干预": 1
  },
  "anger": {
    "n. 怒，愤怒": 3
  },
  "menu": {
    "n. 菜单": 1
  },
  "bomb": {
    "n. 炸弹": 1
  },
  "random": {
    "adj. 随机的，任意的": 1
  },
  "prolong": {
    "v. 延长，拉长，拖延，延期，拖长（音节等）": 1
  },
  "approval": {
    "批准": 3
  },
  "shut": {
    "v. 关闭": 1
  },
  "platform": {
    "n. 平台": 3
  },
  "enforce": {
    "v. 实施，执行": 3
  },
  "battery": {
    "一套，一组": 1,
    "n. 电池": 2
  },
  "fatigue": {
    "n. 疲劳，劳累": 1
  },
  "wheat": {
    "n. 小麦": 1
  },
  "impulse": {
    "n. 冲动，推动力": 1
  },
  "shelter": {
    "掩蔽，庇护": 1
  },
  "subtle": {
    "adj. 微妙的，精细的": 1
  },
  "spouse": {
    "n. 配偶，夫妻": 3
  },
  "tension": {
    "n. 紧张,不安,拉紧,张力": 1
  },
  "limitation": {
    "n. 限制": 2
  },
  "foster": {
    "v. 培养，促进": 1
  },
  "nutrition": {
    "n. 营养，营养学": 1
  },
  "suburb": {
    "n. 郊区，市郊": 2
  },
  "exploit": {
    "利用": 1
  },
  "gesture": {
    "n. 姿势，手势": 1
  },
  "deficit": {
    "n. 赤字，亏损": 1
  },
  "explosion": {
    "n. 爆炸，爆发，炸裂": 1
  },
  "melt": {
    "vi. 融化": 1
  },
  "caution": {
    "谨慎、警告": 1
  },
  "primitive": {
    "adj. 原始的": 1
  },
  "lower": {
    "adj. 较低的": 1
  },
  "harvest": {
    "n. 收获，收成": 1
  },
  "ancestor": {
    "n. 祖宗，祖先": 1
  },
  "permission": {
    "n. 允许，许可，同意": 2
  },
  "vice": {
    "恶习": 1
  },
  "hinder": {
    "v. 阻碍，妨碍": 2
  },
  "semester": {
    "学期": 1
  },
  "hence": {
    "adv. 因此，所以": 1
  },
  "forever": {
    "adv. 永远，总是，老是": 1
  },
  "census": {
    "n. 人口普查，统计": 1
  },
  "entrepreneur": {
    "n. 企业家，创业者": 3
  },
  "forecast": {
    "n. 预测，预报": 2
  },
  "oppose": {
    "v. 反对": 1
  },
  "subsidy": {
    "n. 补贴，津贴": 1
  },
  "frequency": {
    "频率": 1
  },
  "wedding": {
    "n. 婚礼": 1
  },
  "upgrade": {
    "v./n. 升级": 3
  },
  "supplement": {
    "n&vt. 增补，补充": 3
  },
  "compound": {
    "n. 化合物": 2
  },
  "decorate": {
    "v. 装饰，装璜，修饰": 1
  },
  "scope": {
    "n. 范围，视野": 1
  },
  "loyalty": {
    "n. 忠诚，忠心": 1
  },
  "prohibit": {
    "v. 禁止，阻止": 1
  },
  "alliance": {
    "n. 联盟，同盟": 2
  },
  "copyright": {
    "n. 版权": 2
  },
  "acquisition": {
    "n. 获得，收购": 2
  },
  "consequently": {
    "adv. 因此，因而，所以": 1
  },
  "logical": {
    "adj. 逻辑的": 1
  },
  "motive": {
    "n. 动机，目的": 1
  },
  "holder": {
    "持有者": 1
  },
  "servant": {
    "n. 仆人，佣人": 1
  },
  "edit": {
    "v. 编辑": 1
  },
  "housework": {
    "家务": 1
  },
  "lifetime": {
    "n. 一生，终身": 1
  },
  "instruct": {
    "指示": 2
  },
  "virus": {
    "n. 病毒": 1
  },
  "horizon": {
    "n. 地平线": 3
  },
  "guidance": {
    "n. 引导，指导，领导": 1
  },
  "fierce": {
    "adj. 凶猛的，狂热的": 1
  },
  "guilt": {
    "n. 内疚，有罪": 3
  },
  "instinct": {
    "n. 本能": 2
  },
  "collective": {
    "adj. 集体的": 2
  },
  "variable": {
    "n. 变量": 1
  },
  "concrete": {
    "n. 混凝土": 1
  },
  "governor": {
    "n. 州长": 3
  },
  "habitat": {
    "n. 栖息地，产地": 3
  },
  "heritage": {
    "n. 遗产，传统": 1
  },
  "format": {
    "n. 格式": 2
  },
  "coin": {
    "n. 硬币": 1,
    "铸造(硬币)": 1
  },
  "tremendous": {
    "adj. 极大的，非常的": 1
  },
  "accuracy": {
    "n. 准确(性)": 1
  },
  "patience": {
    "n. 忍耐，容忍，耐心": 3
  },
  "suspicious": {
    "可疑的": 1
  },
  "fare": {
    "n. 车费，船费，票价": 1
  },
  "pollute": {
    "v. 弄脏，污染，沾污": 3
  },
  "behalf": {
    "n. 利益，维护，支持": 1
  },
  "tolerate": {
    "v. 忍受，容忍，宽恕": 1
  },
  "rear": {
    "背面": 1
  },
  "organisation": {
    "组织": 2
  },
  "intensity": {
    "强度": 2
  },
  "consensus": {
    "n. 一致，共识": 3
  },
  "cotton": {
    "棉线": 1
  },
  "undergo": {
    "v. 经历，经受，忍受": 1
  },
  "wallet": {
    "钱包": 1
  },
  "fate": {
    "n. 命运，天数": 1
  },
  "desperate": {
    "绝望的": 1
  },
  "hesitate": {
    "v. 犹豫，踌躇": 1
  },
  "index": {
    "指数": 2
  },
  "membership": {
    "会员": 2
  },
  "underground": {
    "地下": 2
  },
  "consultant": {
    "n. 顾问，咨询者": 2
  },
  "elevate": {
    "v. 提升，举起": 1
  },
  "stereotype": {
    "刻板": 1
  },
  "endeavor": {
    "n./v. 努力，尽力": 1
  },
  "inch": {
    "n. 英寸": 1
  },
  "frame": {
    "n. 框架，框子": 1
  },
  "liability": {
    "n. 责任，债务": 2
  },
  "criterion": {
    "n. 标准，准则": 3
  },
  "click": {
    "v. 点击，发出咔嗒声，n. 点击": 2
  },
  "chemistry": {
    "n. 化学": 1
  },
  "manipulate": {
    "v. 操纵，操作": 1
  },
  "migrate": {
    "v. 迁移，迁徙，移居，移栖，转移": 1
  },
  "somebody": {
    "pron. 某人，有人": 1
  },
  "clinic": {
    "n. 诊所，门诊部": 1
  },
  "destructive": {
    "adj. 破坏性的，毁灭性的": 3
  },
  "recreation": {
    "n. 娱乐，消遣，休养，娱乐活动，精神放松，休闲，娱乐设施，再创造": 1
  },
  "monopoly": {
    "n. 垄断，专卖": 1
  },
  "laughter": {
    "n. 笑，笑声": 1
  },
  "trail": {
    "小径": 1
  },
  "discard": {
    "v. 丢弃，抛弃，遗弃": 1
  },
  "classify": {
    "v. 把…分类": 1
  },
  "quest": {
    "n. 探索，追求": 1
  },
  "conceive": {
    "v. 构思，设想": 1
  },
  "underestimate": {
    "v. 低估，看轻，n. 低估": 2
  },
  "density": {
    "密度": 2
  },
  "inhabitant": {
    "n. 居民，住户": 1
  },
  "momentum": {
    "n. 动力，势头": 1
  },
  "slice": {
    "n. 薄片，切片": 1
  },
  "inherent": {
    "adj. 固有的，内在的": 1,
    "与生俱来的": 1
  },
  "tag": {
    "标签": 2
  },
  "agenda": {
    "n. 议程，日程": 1
  },
  "apology": {
    "n. 道歉，认错，谢罪": 1
  },
  "silence": {
    "n. 沉默": 2
  },
  "speculate": {
    "v. 推测，猜测，投机，思索，做投机买卖": 2
  },
  "quota": {
    "n. 配额，限额": 3
  },
  "supervise": {
    "v. 监督，管理": 1
  },
  "senator": {
    "n. 参议员": 1
  },
  "hormone": {
    "n. 激素，荷尔蒙": 3
  },
  "revive": {
    "v. 复兴，复苏，复活，恢复，苏醒，使苏醒，重振，使复兴，使恢复精力，使再生效，回想起，使重新流行，使复活，使复苏，使振奋，使振兴，使复兴，n. 复苏，复兴，复活，恢复，苏醒，重振，恢复，振兴，再流行，复活": 1
  },
  "resemble": {
    "v. 像，类似": 2
  },
  "temptation": {
    "n. 诱惑，引诱": 1
  },
  "cater": {
    "v. 迎合，满足": 1
  },
  "historic": {
    "adj. 有历史意义的，历史性的": 1
  },
  "nursery": {
    "n. 托儿所": 2
  },
  "simplify": {
    "v. 简化，使单纯": 3
  },
  "cooperate": {
    "v. 合作，协作": 2
  },
  "volcano": {
    "n. 火山": 1
  },
  "prestige": {
    "n. 威望，声望": 1,
    "声誉": 1
  },
  "charter": {
    "n. 宪章，特许状": 1
  },
  "engagement": {
    "n. 参与，订婚": 3
  },
  "rocket": {
    "n. 火箭，火箭发动机": 1
  },
  "devise": {
    "v. 设计，发明": 1
  },
  "opt": {
    "选择": 3
  },
  "sculpture": {
    "n. 雕塑，雕刻，雕塑作品，雕塑艺术，雕刻术，v. 雕塑，雕刻，造型，从事雕塑，雕刻，雕塑，n. 雕塑，雕刻，雕塑作品，雕刻艺术，雕塑艺术，v. 雕刻，雕塑，造型，雕刻，雕塑，做雕塑": 3
  },
  "warmth": {
    "n. 暖和，温暖": 1
  },
  "input": {
    "n. 输入": 2
  },
  "seize": {
    "v. 抓住，逮捕": 1
  },
  "hint": {
    "n. 暗示，示意": 1
  },
  "lip": {
    "n. 嘴唇": 1
  },
  "carpet": {
    "n. 地毯，毡毯，毛毯": 2
  },
  "queen": {
    "女王": 1
  },
  "depict": {
    "v. 描绘，描述": 1
  },
  "setting": {
    "环境": 1,
    "n. 安装，调整": 1
  },
  "comply": {
    "v. 遵守，顺从": 2
  },
  "imitation": {
    "n. 模仿，仿制品，仿效 adj. 人造的": 1
  },
  "stroke": {
    "中风": 1
  },
  "alleviate": {
    "v. 减轻，缓解": 1
  },
  "flaw": {
    "n. 缺陷，瑕疵": 3
  },
  "reliance": {
    "n. 依赖，依靠": 3
  },
  "visa": {
    "n. 签证": 3
  },
  "commute": {
    "v. 通勤，乘车往返": 1
  },
  "compute": {
    "v. 计算，估计，估算": 2
  },
  "intervene": {
    "v. 干预，介入": 1
  },
  "merge": {
    "v. 合并，融合": 1
  },
  "heaven": {
    "天，天空": 1
  },
  "legitimate": {
    "adj. 合法的，正当的": 2
  },
  "violate": {
    "v. 违反，侵犯": 3
  },
  "divert": {
    "v. 转移，使转向": 2
  },
  "bachelor": {
    "n. 学士，单身汉": 2
  },
  "meaning": {
    "n. 意义，意思": 1
  },
  "reap": {
    "v. 收割，收获，获得，取得，得到，获得成果，遭到报应，收获庄稼，遭到恶报": 1
  },
  "calendar": {
    "n. 日历，历书": 3
  },
  "dairy": {
    "乳制品": 3
  },
  "cyberspace": {
    "网络空间": 1
  },
  "dawn": {
    "n. 黎明": 1
  },
  "mayor": {
    "n. 市长": 2
  },
  "subjective": {
    "adj. 主观的，个人的": 1
  },
  "timely": {
    "adj. 及时的，适时的，及时的，合时的，adv. 及时地，早，及时地": 1
  },
  "ward": {
    "n. 病房，守卫，保卫，选区，监视，监禁，v. 保护，守卫，避开，挡住，防止，使入病房": 1
  },
  "litter": {
    "n. 垃圾，杂物，一窝（幼崽） v. 乱扔，乱丢": 1
  },
  "telescope": {
    "n. 望远镜": 3
  },
  "ritual": {
    "仪式": 2
  },
  "vanish": {
    "v. 突然不见，消失": 2
  },
  "petrol": {
    "n. (英)汽油": 1
  },
  "subsequent": {
    "adj. 随后的，后来的": 2
  },
  "bonus": {
    "n. 奖金，红利": 2
  },
  "consent": {
    "n. 同意，赞成": 2,
    "v. 同意": 2
  },
  "ant": {
    "蚂蚁": 2
  },
  "handful": {
    "少数，一小撮": 1
  },
  "dignity": {
    "n. 尊严": 1
  },
  "rhythm": {
    "节奏": 2
  },
  "curve": {
    "n. 曲线": 1
  },
  "paradox": {
    "n. 悖论，矛盾": 3
  },
  "collaborate": {
    "v. 合作，协作": 1
  },
  "deteriorate": {
    "退化": 1
  },
  "equation": {
    "n. 方程(式)": 1
  },
  "sentiment": {
    "观点": 1,
    "n. 感情，情绪": 1
  },
  "distort": {
    "v. 扭曲，歪曲": 2
  },
  "immense": {
    "adj. 巨大的": 1
  },
  "surpass": {
    "v. 超过，胜过": 1
  },
  "champion": {
    "n. 冠军，得胜者": 1
  },
  "threshold": {
    "n. 门槛，阈值": 3
  },
  "tactic": {
    "策略": 2
  },
  "constrain": {
    "v. 强迫，限制": 2
  },
  "cooperative": {
    "adj. 合作的，协作的": 1
  },
  "glimpse": {
    "v. 瞥见": 1
  },
  "expenditure": {
    "n. 支出，花费，经费": 1
  },
  "fantasy": {
    "n. 幻想，想象": 1
  },
  "persuasion": {
    "n. 说服，劝说，信念，派别，说服力，信仰": 1
  },
  "algorithm": {
    "n. 算法，计算程序": 3
  },
  "disposal": {
    "n. 丢掉，处理，销毁": 1
  },
  "lawn": {
    "n. 草地，草坪，草场": 3
  },
  "spectrum": {
    "n. 光谱，波谱，频谱，范围，系列，幅度，领域": 1
  },
  "tablet": {
    "n. 平板电脑，药片，碑": 1
  },
  "tent": {
    "n. 帐篷": 1
  },
  "revolve": {
    "v. 旋转，围绕，循环，公转，转动，反复思考，盘算，旋转，绕转，环绕，周转，n. 旋转，循环，旋转舞台，旋转，绕转，公转，旋转，循环，周转": 1
  },
  "magnify": {
    "v. 放大，夸大": 1
  },
  "senate": {
    "n. 参议院，上院": 2
  },
  "angle": {
    "n. 角，角度": 1
  },
  "envy": {
    "羡慕": 1
  },
  "tangible": {
    "adj. 有形的，切实的": 2
  },
  "chaos": {
    "n. 混乱，混沌": 2
  },
  "premise": {
    "前提": 3
  },
  "refusal": {
    "n. 拒绝": 1
  },
  "technician": {
    "n. 技术员，技师": 1
  },
  "diary": {
    "n. 日记，日记簿": 1
  },
  "nut": {
    "螺母": 1
  },
  "acre": {
    "n. 英亩(=607亩)": 3
  },
  "gigantic": {
    "adj. 巨大的，庞大的": 1
  },
  "overturn": {
    "掀翻、推翻": 2
  },
  "inject": {
    "v. 注射，注入，投入，引入": 1
  },
  "loom": {
    "织布机": 2
  },
  "astronaut": {
    "n. 宇宙航行员，宇航员": 1
  },
  "conviction": {
    "n. 定罪，信念": 1
  },
  "absurd": {
    "adj. 荒谬的，可笑的": 1
  },
  "confidential": {
    "adj. 机密的，秘密的": 1
  },
  "prayer": {
    "祈祷": 1
  },
  "trash": {
    "垃圾": 2
  },
  "detective": {
    "n. 侦探": 1
  },
  "gum": {
    "n. 口香糖": 1
  },
  "renaissance": {
    "n. 文艺复兴，复兴": 1
  },
  "default": {
    "n. 违约，默认，缺席": 2
  },
  "duration": {
    "n. 持续，持久": 1
  },
  "finite": {
    "adj. 有限的，有尽的": 1
  },
  "intuition": {
    "n. 直觉，直觉力": 3
  },
  "comprehend": {
    "v. 理解，领悟": 1
  },
  "hamper": {
    "v. 妨碍，阻碍": 1
  },
  "sanction": {
    "n./v. 制裁，批准": 1
  },
  "realm": {
    "领域": 1
  },
  "archive": {
    "n. 档案，档案馆，v. 存档，归档": 1
  },
  "domain": {
    "领域": 1
  },
  "infinite": {
    "adj. 无限的": 2
  },
  "navigation": {
    "导航": 1
  },
  "hug": {
    "v./n. 拥抱，紧抱，抱有": 3
  },
  "ideology": {
    "n. 意识形态，思想体系": 1
  },
  "legacy": {
    "n. 遗产，遗赠，遗留问题，后遗症，adj. 遗留的": 2
  },
  "lever": {
    "n. 杆，杠杆": 1
  },
  "condemn": {
    "v. 谴责，指责": 1
  },
  "filter": {
    "v. 过滤": 1
  },
  "fluid": {
    "n. 流体，液体": 3
  },
  "pave": {
    "v. 铺，铺设，为...铺平道路": 2
  },
  "shield": {
    "v. 保护": 1
  },
  "contemplate": {
    "v. 沉思，考虑": 1
  },
  "discriminate": {
    "v. 歧视，辨别": 1
  },
  "receipt": {
    "收条，收据": 1
  },
  "bulb": {
    "n. 电灯泡": 1
  },
  "lover": {
    "n. 爱好者": 1
  },
  "pub": {
    "酒吧": 1
  },
  "organise": {
    "组织": 2
  },
  "pulse": {
    "脉冲，脉动": 1
  },
  "monarch": {
    "n. 君主，帝王，最高统治者，国王，女王": 1
  },
  "predecessor": {
    "n. 前任，前辈": 2
  },
  "chemist": {
    "n. 化学家": 1
  },
  "ink": {
    "n. 墨水，油墨": 1
  },
  "bunch": {
    "一群": 1
  },
  "spontaneous": {
    "adj. 自发的，自然的": 1
  },
  "adhere": {
    "坚持，遵守": 1
  },
  "catalog": {
    "目录": 1
  },
  "erupt": {
    "v. 爆发，喷发": 1
  },
  "fluctuate": {
    "v. 波动，起伏": 1
  },
  "displace": {
    "v. 取代，移置": 1
  },
  "offset": {
    "v./n. 抵消，补偿": 1
  },
  "tail": {
    "尾巴": 1
  },
  "pedestrian": {
    "n. 行人，步行者": 1
  },
  "scenario": {
    "n. 情况，场景": 1
  },
  "pilgrim": {
    "n. 朝圣者，朝圣，旅行者，香客，清教徒，漫游者": 1
  },
  "conscience": {
    "n. 良心，道德心": 1
  },
  "presently": {
    "目前": 1
  },
  "classification": {
    "n. 分类": 1
  },
  "explicit": {
    "adj. 明确的，清楚的": 1
  },
  "nightmare": {
    "n. 噩梦，梦魇": 1
  },
  "warehouse": {
    "n. 仓库，货栈，仓储，大商店，v. 储入仓库，以他人名义持有，使落栈": 2
  },
  "safeguard": {
    "v./n. 保护，保障": 3
  },
  "transparent": {
    "adj. 透明的": 1
  },
  "analyse": {
    "v. 分析，分解，解析": 1
  },
  "candle": {
    "蜡烛": 1
  },
  "neat": {
    "adj. 整洁的": 2
  },
  "timber": {
    "n. 木材，木料": 3
  },
  "merchant": {
    "n. 商人": 2
  },
  "sand": {
    "n. 沙子": 1
  },
  "deploy": {
    "v. 部署，调配": 3
  },
  "monster": {
    "n. 怪物，怪兽，恶人，巨人，巨兽 adj. 巨大的，庞大的": 2
  },
  "dedicate": {
    "v. 奉献，致力于": 1
  },
  "viewpoint": {
    "观点": 2
  },
  "clash": {
    "v./n. 冲突，碰撞": 1
  },
  "designate": {
    "v. 指定，指派": 1
  },
  "string": {
    "一串": 1
  },
  "courtyard": {
    "n. 庭院，院子": 2
  },
  "testimony": {
    "n. 证词，证明": 1
  },
  "weed": {
    "v. 除草": 1
  },
  "auction": {
    "n./v. 拍卖": 1
  },
  "verdict": {
    "n. 裁决，判决": 1
  },
  "compile": {
    "v. 编辑，编制，搜集": 1
  },
  "hygiene": {
    "卫生": 2
  },
  "impair": {
    "v. 损害，削弱": 1
  },
  "levy": {
    "征收": 2
  },
  "signature": {
    "n. 署名，签字，签名": 2
  },
  "contrive": {
    "设计、发明": 2
  },
  "selfish": {
    "adj. 自私的": 1
  },
  "verge": {
    "n. 边缘，边界，界限，草地，v. 濒临，接近，下沉，趋向，处于...的边缘": 1
  },
  "erode": {
    "v. 侵蚀，腐蚀": 1
  },
  "miracle": {
    "n. 奇迹，令人惊奇的人": 1
  },
  "astronomy": {
    "n. 天文学": 3
  },
  "prosecute": {
    "v. 起诉，检举": 3
  },
  "beginning": {
    "n. 开始，开端": 1
  },
  "consolidate": {
    "v. 巩固，合并": 1
  },
  "regime": {
    "制度": 1
  },
  "coalition": {
    "n. 联盟，联合": 3
  },
  "novelty": {
    "n. 新奇，新颖，新奇的事物，小玩意，新鲜感": 1
  },
  "stall": {
    "n. 摊位，畜舍": 2
  },
  "antique": {
    "adj. 古董的 n. 古董": 1
  },
  "bless": {
    "v. 为…祝福": 2
  },
  "concede": {
    "v. 承认，让步": 1
  },
  "pasture": {
    "n. 牧场，草地，牧草，牲畜饲养 v. 放牧，吃草，把（牲畜）作为牧场": 1
  },
  "disgust": {
    "n. 厌恶，憎恶": 1
  },
  "ignite": {
    "v. 点燃，引发": 1
  },
  "notify": {
    "通知": 1
  },
  "transcend": {
    "v. 超越，超出": 1
  },
  "differentiate": {
    "v. 区分，区别，使不同": 2
  },
  "toast": {
    "n. 烤面包": 1
  },
  "bolt": {
    "n. 螺栓": 1
  },
  "dinosaur": {
    "恐龙": 1
  },
  "discern": {
    "v. 辨别，识别": 1
  },
  "cricket": {
    "蟋蟀": 1
  },
  "ecology": {
    "n. 生态学": 1
  },
  "guild": {
    "协会": 1
  },
  "endorse": {
    "v. 赞同，支持": 1
  },
  "scent": {
    "气味": 1
  },
  "veto": {
    "n./v. 否决，禁止": 1
  },
  "sibling": {
    "兄弟姐妹": 2
  },
  "inspect": {
    "v. 检查，审查": 1
  },
  "republic": {
    "n. 共和国，共和政体": 2
  },
  "zeal": {
    "n. 热情，热忱": 1
  },
  "symphony": {
    "交响乐": 1
  },
  "bolster": {
    "v. 支持，增强": 1
  },
  "jazz": {
    "n. 爵士音乐，爵士舞曲": 1
  },
  "geometry": {
    "n. 几何，几何学": 2
  },
  "hen": {
    "母鸡": 1
  },
  "baggage": {
    "n. 行李": 1
  },
  "compass": {
    "n. 罗盘，指南针": 1
  },
  "meadow": {
    "n. 草地，牧草地": 1
  },
  "plumber": {
    "管道工": 1
  },
  "psychiatry": {
    "n. 精神病学": 2
  },
  "recite": {
    "v. 背诵，朗诵": 1
  },
  "retention": {
    "n. 保留，保持": 1
  },
  "breach": {
    "n./v. 违反，破坏": 1
  },
  "broom": {
    "n. 扫帚": 1
  },
  "civilisation": {
    "文明": 2
  },
  "millionaire": {
    "n. 百万富翁，大富豪，巨富": 1
  },
  "parameter": {
    "n. 参数，参量，变数，范围，界限，决定因素": 1
  },
  "vicinity": {
    "n. 邻近，附近，近处，周围地区，接近，亲近，邻近地区": 1
  },
  "defer": {
    "推迟": 1
  },
  "strawberry": {
    "草莓": 2
  },
  "vanity": {
    "虚荣心": 1
  },
  "overhaul": {
    "v. 彻底检修，全面改革，n. 大修": 1
  },
  "born": {
    "出生的": 2
  },
  "feast": {
    "n. 盛宴，筵席": 1
  },
  "humidity": {
    "n. 湿度": 2
  },
  "pedal": {
    "n. 踏板，脚蹬，脚踏键 v. 踩踏板，骑自行车，踩动": 1
  },
  "peninsula": {
    "半岛": 1
  },
  "petition": {
    "n. 请愿，请愿书，申请，诉状，祈求 v. 请愿，请求，恳求，上诉，祈求": 2
  },
  "pirate": {
    "n. 海盗，盗版者，剽窃者，侵犯版权者，海盗船 v. 盗版，剽窃，掠夺，做海盗": 2
  },
  "pond": {
    "n. 池塘": 1
  },
  "scar": {
    "疤痕": 1
  },
  "interface": {
    "n. 界面，接口，交界面，分界面 v. 连接": 2
  },
  "lumber": {
    "n. 木材": 1
  },
  "adjective": {
    "n. 形容词": 1
  },
  "foam": {
    "n. 泡沫，泡沫材料 v. 起泡沫": 3
  },
  "sew": {
    "v. 缝纫": 1
  },
  "trench": {
    "n. 沟渠，战壕，海沟，v. 挖战壕，侵害，侵犯，挖沟，切，刻，n. 战壕，沟渠，海沟": 1
  },
  "abdomen": {
    "腹部": 1
  },
  "bribe": {
    "贿赂": 1
  },
  "encyclopedia": {
    "百科全书": 1
  },
  "equator": {
    "n. 赤道": 1
  },
  "understanding": {
    "理解": 1
  },
  "cabbage": {
    "n. 洋白菜，卷心菜": 1
  },
  "data": {
    "n. 数据": 3
  },
  "economics": {
    "n. 经济学": 3
  },
  "goods": {
    "n. 货物，商品": 3
  },
  "media": {
    "n. 媒体，媒介": 3
  },
  "politics": {
    "n. 政治，政治学": 1
  },
  "rectangle": {
    "n. 长方形，矩形，长方形物，矩形体，长方形的东西": 1
  },
  "species": {
    "n. 物种，种类": 3
  },
  "statistics": {
    "n. 统计，统计学": 2
  },
  "striking": {
    "显著的": 1
  },
  "sympathise": {
    "同情": 1
  }
};
