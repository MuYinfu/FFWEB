/** 中国大陆 11 位手机号前三位白名单（与 ad_admin/pkg/phoneutil 保持一致） */
const ALLOWED_PREFIX3 = new Set<string>([
  '130', '131', '132', '133', '134', '135', '136', '137', '138', '139',
  '145', '147', '149',
  '150', '151', '152', '153', '155', '156', '157', '158', '159',
  '166',
  '172', '173', '175', '176', '177', '178',
  '180', '181', '182', '183', '184', '185', '186', '187', '188', '189',
  '190', '191', '192', '193',
  '195', '196', '197', '198', '199',
]);

export const MAINLAND_MOBILE_INVALID_MESSAGE = '请确认手机号码是否正确';

/** 11 位数字且前三位为白名单号段 */
export function isValidMainlandMobile(s: string): boolean {
  const v = (s ?? '').trim();
  if (v.length !== 11) return false;
  if (!/^\d{11}$/.test(v)) return false;
  return ALLOWED_PREFIX3.has(v.slice(0, 3));
}
