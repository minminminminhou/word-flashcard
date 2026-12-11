// 内容安全闸门：人工逐张复核后确认不适合展示的配图。
// 覆盖性暗示/裸露、生殖器官、血腥、尸体、恐怖怪物、极端暴力、灾难和手术画面。
// 与 imageGate 分开维护，避免自动生成脚本覆盖。
export const CONTENT_HIDDEN = new Set<string>([
  // 性暗示、裸露、生殖相关
  'naked', 'underwear', 'hip', 'birth', 'rape', 'sex', 'tribe',
  'thigh', 'paint', 'maternity', 'myth',

  // 恐怖怪物、鬼怪、面具、噩梦
  'terrible', 'terrify', 'terror', 'terrorist', 'daunting', 'deform', 'deformation',
  'horror', 'mask', 'monster', 'witch', 'tangle', 'dreadful', 'frightful',

  // 死亡、尸体、坟墓
  'dead', 'deadly', 'death', 'dig',
  'coffin', 'funeral', 'grave', 'cemetery', 'corpse', 'suicide', 'starve',
  'evil',

  // 血腥、伤口、手术
  'blood', 'bloody', 'bleed', 'stab', 'strangle', 'torture', 'surgery', 'surgeon',
  'surgical', 'skeleton', 'skull', 'slaughter', 'massacre', 'atrocity',
  'murder', 'murderer', 'kidnap', 'assault', 'abuse', 'victim', 'injury', 'kill',
  'fatal', 'numb', 'throat', 'stiffness', 'tumor', 'brutal', 'assassinate',
  'complication', 'artery',

  // 爆炸、灾难、战争、枪械
  'burn', 'blast', 'explosion', 'explode', 'destruction', 'destroy', 'destructive',
  'disaster', 'disastrous', 'catastrophe', 'catastrophic', 'execution',
  'gun', 'gunpowder', 'missile', 'military', 'war', 'warfare', 'violence', 'violent',
  'gangster',
]);
