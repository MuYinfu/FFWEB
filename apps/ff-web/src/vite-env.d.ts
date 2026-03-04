/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 主后台 API 基础地址（/api：登录、品牌、SDK、App 等，对应 ad_admin） */
  readonly VITE_API_BASE_URL: string
  /** 广告 API 基础地址（/ad/v1：SSP、DSP、广告位、数据等，对应 ad_api）。不填则与 VITE_API_BASE_URL 一致 */
  readonly VITE_AD_API_BASE_URL: string
  readonly VITE_APP_BASE_PATH: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}