// 内容安全闸门：人工逐张复核后确认不适合展示的配图。
// 覆盖性暗示/裸露、血腥、尸体、恐怖怪物、极端暴力、灾难、枪械、政治符号、水印/乱码文字等。
// 与 imageGate 分开维护，避免自动生成脚本覆盖。
export const CONTENT_HIDDEN = new Set<string>([
  // 性暗示/裸露/不当身体
  'compulsory', 'leg', 'jeans', 'attraction', 'moan', 'scandal',
  'secret', 'suck', 'tempt', 'temptation', 'underwear', 'pose',
  'yielding', 'savage',

  // 恐怖/尸体/血腥/灾难
  'abrupt', 'animal', 'benign', 'badly', 'chronic', 'chunk',
  'cruel', 'dying', 'earthquake', 'embed', 'ethical', 'flesh',
  'flood', 'heart', 'horrible', 'hungry', 'malignant', 'medieval',
  'milestone', 'mob', 'needless', 'nightmare', 'outbreak', 'overwhelmingly',
  'persecute', 'pierce', 'procession', 'raid', 'repression', 'riot',
  'severe', 'siege', 'spite', 'tragedy', 'tragic', 'tuck',
  'tumour', 'tyrant', 'weird', 'whirlwind', 'wicked', 'wildfire',
  'withdrawal', 'ghost',

  // 枪械/战争/暴力
  'attack', 'bandit', 'bomb', 'bullet', 'burst', 'cannon',
  'captive', 'cartridge', 'combat', 'explosive', 'fight', 'hunt',
  'hurl', 'inhibit', 'invade', 'invasive', 'crisis', 'cocaine',
  'coerce', 'heroin', 'heighten', 'pistol', 'shooter', 'soldier', 'submarine',
  'strategist', 'tactics', 'wartime', 'weapon', 'resolution', 'surrender',
  'settlement', 'revolution', 'revolutionary', 'rally', 'strife',

  // 国内政治/敏感政治
  'chairman', 'embassy', 'franchise', 'injustice', 'enact', 'patriot',
  'patriotic', 'peace', 'prosperity', 'propaganda', 'regime', 'repeal',
  'sacrifice', 'slogan', 'solemn', 'unanimous', 'waver', 'overthrow',
  'ownership', 'plaintiff', 'pledge', 'pace', 'ultimate', 'undergo',
  'zionism', 'queer', 'tariff', 'necessitate', 'president', 'statesman',
  'political', 'veteran', 'minister',

  // 文字/水印/AI乱码/海报
  'accountability', 'publicity', 'purchase', 'theory', 'reject', 'according_to', 'allegiance', 'outlaw', 'overweight', 'stomach', 'ache', 'actually', 'amend', 'apology', 'become',
  'breach', 'charm', 'chop', 'coalition', 'consistently', 'convene',
  'craft', 'credible', 'correction', 'custom', 'detail', 'directly',
  'doom', 'doubtless', 'duty', 'estimate', 'evade', 'format',
  'fume', 'fearless', 'hospitality', 'important', 'inflation', 'let',
  'literally', 'magnetic', 'malice', 'mentality', 'negro', 'nonprofit',
  'overrate', 'pale', 'permanence', 'premium', 'preposition', 'proficiency',
  'prophecy', 'protection', 'rapture', 'recipient', 'recruitment', 'recycle',
  'relief', 'resent', 'slam', 'subsidy', 'surplus', 'susceptible',
  'sympathy', 'tax', 'taxation', 'telecom', 'traditional', 'trouble',
  'truth', 'vacancy', 'vacation', 'vegetable', 'warranty', 'yell',
  'yield', 'caps',

  // 原有高风险词（保留，不得删除）
  'naked', 'rape', 'sex', 'tribe', 'terror', 'terrorist', 'horror', 'dreadful', 'frightful', 'deadly', 'coffin', 'grave', 'cemetery', 'corpse', 'suicide', 'evil', 'bloody', 'stab', 'torture', 'skull', 'slaughter', 'massacre', 'atrocity', 'murder', 'murderer', 'kidnap', 'assault', 'abuse', 'victim', 'kill', 'fatal', 'tumor', 'brutal', 'assassinate', 'artery', 'explosion', 'destruction', 'catastrophe', 'catastrophic', 'execution', 'gun', 'gunpowder', 'missile', 'military', 'war', 'warfare', 'violence', 'violent', 'gangster',
]);