// 已替换为干净、与释义对应的新图；旧 imageGate 命中时也优先显示新图。
export const SAFE_OVERRIDE = new Set<string>([
  'terrible', 'daunting', 'tangle', 'dig',
  'paint', 'myth', 'mask', 'maternity',
  'burn', 'numb', 'injury', 'throat',
  'surgeon', 'monster', 'witch', 'death',
  'destroy', 'stun',
  'hip', 'birth', 'thigh',
  'terrify', 'deform', 'deformation', 'dead',
  'funeral', 'starve', 'blood', 'bleed',
  'strangle', 'surgery', 'surgical', 'skeleton',
  'stiffness', 'complication', 'blast', 'explode',
  'destructive', 'disaster', 'disastrous',
]);
