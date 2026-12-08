import DOMPurify from 'dompurify'

const globalHooks = globalThis as typeof globalThis & {
  __fcwDomPurifyAnchorHookRegistered?: boolean
}

const allowedTags = [
  'a', 'b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'img', 'span', 'div', 'blockquote', 'code', 'pre',
]

const allowedAttrs = ['href', 'target', 'rel', 'src', 'alt', 'title', 'class', 'style']

function registerAnchorHookOnce() {
  if (globalHooks.__fcwDomPurifyAnchorHookRegistered) return

  DOMPurify.addHook('afterSanitizeAttributes', function (node) {
    if (node.tagName === 'A' && node.hasAttribute('href')) {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  globalHooks.__fcwDomPurifyAnchorHookRegistered = true
}

/** 白名单净化后台富文本，避免直接渲染不受信任的 HTML */
export function sanitizeRichText(content: string) {
  registerAnchorHookOnce()

  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: allowedAttrs,
    ADD_ATTR: ['target'],
  })
}