// 日语配图：优先复用英语词库已经审核过的图片。
// 只按中文释义里的具体名词/动作映射，拿不到合适图就返回 null，不硬配。
import { WORD_IMAGES } from './wordImages';
import { IMAGE_HIDDEN } from './imageGate';
import { CONTENT_HIDDEN } from './contentSafety';
import { SAFE_OVERRIDE } from './safeOverride';

interface Concept {
  keys: string[];
  en: string;
}

const CONCEPTS: Concept[] = [
  // 动物
  { keys: ['猫', '猫科动物'], en: 'cat' },
  { keys: ['狗', '犬'], en: 'dog' },
  { keys: ['鱼', '鱼类'], en: 'fish' },
  { keys: ['马'], en: 'horse' },
  { keys: ['牛'], en: 'cow' },
  { keys: ['猪'], en: 'pig' },
  { keys: ['羊', '绵羊'], en: 'sheep' },
  { keys: ['兔子', '兔'], en: 'rabbit' },
  { keys: ['虎', '老虎'], en: 'tiger' },
  { keys: ['熊'], en: 'bear' },
  { keys: ['猴子', '猿'], en: 'monkey' },
  { keys: ['大象', '象'], en: 'elephant' },
  { keys: ['老鼠', '鼠'], en: 'mouse' },
  { keys: ['龙', '竜'], en: 'dragon' },
  { keys: ['鸡'], en: 'chicken' },
  { keys: ['鸭子', '鸭'], en: 'duck' },
  { keys: ['狼'], en: 'wolf' },
  { keys: ['狐狸', '狐'], en: 'fox' },
  { keys: ['狮子', '狮'], en: 'lion' },
  { keys: ['蛇'], en: 'snake' },
  { keys: ['昆虫', '虫'], en: 'insect' },
  { keys: ['蜜蜂', '蜂'], en: 'bee' },
  { keys: ['蝴蝶', '蝶'], en: 'butterfly' },

  // 自然
  { keys: ['水'], en: 'water' },
  { keys: ['火'], en: 'fire' },
  { keys: ['山'], en: 'mountain' },
  { keys: ['海'], en: 'sea' },
  { keys: ['河', '河流'], en: 'river' },
  { keys: ['湖'], en: 'lake' },
  { keys: ['花'], en: 'flower' },
  { keys: ['草'], en: 'grass' },
  { keys: ['树', '树木'], en: 'tree' },
  { keys: ['森林', '树林'], en: 'forest' },
  { keys: ['雨'], en: 'rain' },
  { keys: ['雪'], en: 'snow' },
  { keys: ['风'], en: 'wind' },
  { keys: ['云'], en: 'cloud' },
  { keys: ['太阳'], en: 'sun' },
  { keys: ['月亮'], en: 'moon' },
  { keys: ['星星', '星'], en: 'star' },
  { keys: ['天空'], en: 'sky' },
  { keys: ['土地', '地球'], en: 'earth' },
  { keys: ['石头', '石'], en: 'stone' },
  { keys: ['岛', '岛屿'], en: 'island' },
  { keys: ['海滩', '沙滩'], en: 'beach' },
  { keys: ['沙漠'], en: 'desert' },

  // 食物
  { keys: ['苹果'], en: 'apple' },
  { keys: ['香蕉'], en: 'banana' },
  { keys: ['橙子', '橙'], en: 'orange' },
  { keys: ['葡萄'], en: 'grape' },
  { keys: ['草莓'], en: 'strawberry' },
  { keys: ['桃子', '桃'], en: 'peach' },
  { keys: ['梨'], en: 'pear' },
  { keys: ['柠檬'], en: 'lemon' },
  { keys: ['米饭'], en: 'rice' },
  { keys: ['面包'], en: 'bread' },
  { keys: ['肉'], en: 'meat' },
  { keys: ['鸡蛋', '蛋'], en: 'egg' },
  { keys: ['牛奶', '奶'], en: 'milk' },
  { keys: ['茶'], en: 'tea' },
  { keys: ['咖啡'], en: 'coffee' },
  { keys: ['葡萄酒', '酒'], en: 'wine' },
  { keys: ['啤酒'], en: 'beer' },
  { keys: ['食物', '食品'], en: 'food' },
  { keys: ['早餐', '早饭'], en: 'breakfast' },
  { keys: ['午餐', '午饭'], en: 'lunch' },
  { keys: ['晚餐', '晚饭'], en: 'dinner' },
  { keys: ['汤'], en: 'soup' },
  { keys: ['蛋糕'], en: 'cake' },
  { keys: ['糖'], en: 'sugar' },
  { keys: ['盐'], en: 'salt' },
  { keys: ['油'], en: 'oil' },
  { keys: ['面条', '面'], en: 'noodle' },
  { keys: ['蔬菜'], en: 'vegetable' },
  { keys: ['水果'], en: 'fruit' },

  // 场所与物品
  { keys: ['书', '书本'], en: 'book' },
  { keys: ['学校'], en: 'school' },
  { keys: ['老师', '教师'], en: 'teacher' },
  { keys: ['学生'], en: 'student' },
  { keys: ['大学'], en: 'university' },
  { keys: ['医院'], en: 'hospital' },
  { keys: ['银行'], en: 'bank' },
  { keys: ['商店', '店铺'], en: 'shop' },
  { keys: ['超市'], en: 'supermarket' },
  { keys: ['餐厅', '饭店'], en: 'restaurant' },
  { keys: ['车站'], en: 'station' },
  { keys: ['机场'], en: 'airport' },
  { keys: ['酒店', '宾馆'], en: 'hotel' },
  { keys: ['家', '家庭'], en: 'home' },
  { keys: ['房子', '房屋'], en: 'house' },
  { keys: ['房间', '屋子'], en: 'room' },
  { keys: ['门'], en: 'door' },
  { keys: ['窗户', '窗'], en: 'window' },
  { keys: ['床'], en: 'bed' },
  { keys: ['桌子', '桌'], en: 'table' },
  { keys: ['椅子', '座位'], en: 'seat' },
  { keys: ['电脑', '计算机'], en: 'computer' },
  { keys: ['手机', '电话'], en: 'phone' },
  { keys: ['电视'], en: 'television' },
  { keys: ['相机', '照相机'], en: 'camera' },
  { keys: ['汽车', '车'], en: 'car' },
  { keys: ['火车', '列车', '电车'], en: 'train' },
  { keys: ['飞机'], en: 'airplane' },
  { keys: ['船'], en: 'ship' },
  { keys: ['自行车', '单车'], en: 'bicycle' },
  { keys: ['公交车', '巴士'], en: 'bus' },
  { keys: ['出租车'], en: 'taxi' },
  { keys: ['道路', '路'], en: 'road' },
  { keys: ['桥'], en: 'bridge' },
  { keys: ['公园'], en: 'park' },
  { keys: ['图书馆'], en: 'library' },
  { keys: ['博物馆'], en: 'museum' },
  { keys: ['教堂'], en: 'church' },
  { keys: ['城堡'], en: 'castle' },

  // 人物与身体
  { keys: ['人', '人类'], en: 'person' },
  { keys: ['男人', '男性'], en: 'man' },
  { keys: ['女人', '女性'], en: 'woman' },
  { keys: ['孩子', '儿童'], en: 'child' },
  { keys: ['男孩', '少年'], en: 'boy' },
  { keys: ['女孩', '少女'], en: 'girl' },
  { keys: ['父亲', '爸爸'], en: 'father' },
  { keys: ['母亲', '妈妈'], en: 'mother' },
  { keys: ['朋友'], en: 'friend' },
  { keys: ['家人', '家族'], en: 'family' },
  { keys: ['头', '头部'], en: 'head' },
  { keys: ['眼睛', '眼'], en: 'eye' },
  { keys: ['手'], en: 'hand' },
  { keys: ['脚', '足'], en: 'foot' },
  { keys: ['心', '心脏'], en: 'heart' },
  { keys: ['头发', '毛发'], en: 'hair' },
  { keys: ['嘴', '口'], en: 'mouth' },
  { keys: ['鼻子', '鼻'], en: 'nose' },
  { keys: ['脸', '面部'], en: 'face' },
  { keys: ['血', '血液'], en: 'blood' },

  // 时间、抽象与动作
  { keys: ['时间'], en: 'time' },
  { keys: ['年'], en: 'year' },
  { keys: ['月', '月份'], en: 'month' },
  { keys: ['日', '日子'], en: 'day' },
  { keys: ['小时'], en: 'hour' },
  { keys: ['分钟'], en: 'minute' },
  { keys: ['今天', '今日'], en: 'today' },
  { keys: ['明天', '明日'], en: 'tomorrow' },
  { keys: ['昨天', '昨日'], en: 'yesterday' },
  { keys: ['早上', '早晨'], en: 'morning' },
  { keys: ['晚上', '夜晚'], en: 'night' },
  { keys: ['星期', '周'], en: 'week' },
  { keys: ['钱', '金钱'], en: 'money' },
  { keys: ['价格', '价钱'], en: 'price' },
  { keys: ['工作'], en: 'work' },
  { keys: ['公司'], en: 'company' },
  { keys: ['办公室'], en: 'office' },
  { keys: ['音乐'], en: 'music' },
  { keys: ['歌', '歌曲'], en: 'song' },
  { keys: ['电影'], en: 'movie' },
  { keys: ['游戏'], en: 'game' },
  { keys: ['运动', '体育'], en: 'sport' },
  { keys: ['足球'], en: 'football' },
  { keys: ['篮球'], en: 'basketball' },
  { keys: ['游泳'], en: 'swim' },
  { keys: ['跑', '跑步'], en: 'run' },
  { keys: ['天气'], en: 'weather' },
  { keys: ['春天', '春'], en: 'spring' },
  { keys: ['夏天', '夏'], en: 'summer' },
  { keys: ['秋天', '秋'], en: 'autumn' },
  { keys: ['冬天', '冬'], en: 'winter' },
  { keys: ['红色', '红'], en: 'red' },
  { keys: ['蓝色', '蓝'], en: 'blue' },
  { keys: ['绿色', '绿'], en: 'green' },
  { keys: ['黄色', '黄'], en: 'yellow' },
  { keys: ['黑色', '黑'], en: 'black' },
  { keys: ['白色', '白'], en: 'white' },
  { keys: ['爱', '爱情'], en: 'love' },
  { keys: ['喜欢'], en: 'like' },
  { keys: ['高兴', '快乐', '开心'], en: 'happy' },
  { keys: ['悲伤', '难过'], en: 'sad' },
  { keys: ['生气', '愤怒'], en: 'angry' },
  { keys: ['害怕', '恐惧'], en: 'fear' },
  { keys: ['大', '大的'], en: 'large' },
  { keys: ['小', '小的'], en: 'small' },
  { keys: ['多', '许多'], en: 'many' },
  { keys: ['少', '少量'], en: 'few' },
  { keys: ['长', '长的'], en: 'long' },
  { keys: ['短', '短的'], en: 'short' },
  { keys: ['高', '高的'], en: 'high' },
  { keys: ['低', '低的'], en: 'low' },
  { keys: ['快', '快速'], en: 'fast' },
  { keys: ['慢', '缓慢'], en: 'slow' },
  { keys: ['好', '好的'], en: 'good' },
  { keys: ['新', '新的'], en: 'new' },
  { keys: ['旧', '旧的'], en: 'old' },
  { keys: ['热', '热的'], en: 'hot' },
  { keys: ['冷', '冷的'], en: 'cold' },
  { keys: ['喝', '饮'], en: 'drink' },
  { keys: ['看', '看见'], en: 'see' },
  { keys: ['听', '听见'], en: 'hear' },
  { keys: ['说', '说话'], en: 'speak' },
  { keys: ['读', '阅读'], en: 'read' },
  { keys: ['写', '书写'], en: 'write' },
  { keys: ['走', '步行'], en: 'walk' },
  { keys: ['去', '前往'], en: 'go' },
  { keys: ['开', '打开'], en: 'open' },
  { keys: ['关', '关闭'], en: 'close' },
  { keys: ['学习'], en: 'study' },
  { keys: ['睡觉', '睡眠'], en: 'sleep' },
];

const SORTED_CONCEPTS = [...CONCEPTS].sort((a, b) => {
  const maxA = Math.max(...a.keys.map((k) => k.length));
  const maxB = Math.max(...b.keys.map((k) => k.length));
  return maxB - maxA;
});

function splitMeaning(translation: string): string[] {
  return translation
    .replace(/【[^】]*】/g, '')
    .split(/[；;，,、|｜（）()【】\[\]\/]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getJapaneseImage(word: string, translation: string): string | null {
  // 接尾/接头/助词这类功能词不配具体图，免得「〜匹」配一张猫图误导。
  if (/^[〜～]/.test(word) || /【[^】]*(接尾|接头|助词|接续|连体|感叹词)[^】]*】/.test(translation)) {
    return null;
  }
  const segments = splitMeaning(translation);
  for (const concept of SORTED_CONCEPTS) {
    const hit = concept.keys.some((key) => {
      if (key.length === 1) {
        return word === key || segments.some((s) => s === key || s.startsWith(key + '（') || s.startsWith(key + '('));
      }
      return segments.some((s) => s.includes(key));
    });
    if (!hit) continue;
    if (CONTENT_HIDDEN.has(concept.en)) continue;
    if (IMAGE_HIDDEN.has(concept.en) && !SAFE_OVERRIDE.has(concept.en)) continue;
    const image = WORD_IMAGES[concept.en];
    if (image) return image;
  }
  return null;
}
