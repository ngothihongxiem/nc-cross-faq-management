// The app's name, as the side menu shows it: the name, and the role under it.
export const APP_BRAND = { name: '管理部横断FAQ', role: '管理' } as const

export const APP_NAME = `${APP_BRAND.name} ${APP_BRAND.role}`

// The browser tab's title: 「FAQ｜管理部横断FAQ 管理」, or the app name alone.
export function pageTitle(title: string | undefined): string {
  return title ? `${title}｜${APP_NAME}` : APP_NAME
}
