import { defineComponent, h, type VNode, type PropType } from 'vue'
import { Ellipsis } from '@lucide/vue'
import { sectionGlyphs } from './sectionGlyphs'
import { assetPath, type ContentNode } from './model'
import WidgetChart from '../dashboards/WidgetChart.vue'
import BrandLogo from '../../components/BrandLogo.vue'
import { homeUrl } from '../../brand'
import LocalLocation from './LocalLocation.vue'
import SocialDrawer from './SocialDrawer.vue'
import CorporateMetric from './CorporateMetric.vue'
import ProfileImage from './ProfileImage.vue'
import ModalFiles from './ModalFiles.vue'
import { sectionMenuHref } from './sectionActions'

const voidTags = new Set(['img', 'input', 'br', 'hr'])
const permitted = new Set(
  'article aside section header footer form label a strong b span small em i p h1 h2 h3 h4 h5 h6 table thead tbody tfoot tr th td ul ol li div br hr input textarea select option optgroup button img blockquote pre code dl dt dd sub sup figure figcaption time'.split(
    ' '
  )
)

function renderNode(node: ContentNode | string, index: number): string | VNode {
  if (typeof node === 'string') return node
  if (node.tag === 'file-drop')
    return h(ModalFiles, {key:index, name:String(node.attrs?.name), id:String(node.attrs?.id)}, () => (node.children ?? []).map(renderNode))
  if (node.tag === 'profile-image' && node.image && node.background) {
    return h(ProfileImage, { key: index, image: node.image, placeholder: node.background, label: node.attrs?.['aria-label']?.toString() })
  }
  if (node.tag === 'counter') {
    return h(CorporateMetric, { key: index, class: node.class, value: Number(node.attrs?.value), prefix: String(node.attrs?.prefix ?? '') })
  }
  if (node.tag === 'social-drawer') {
    const side = node.attrs?.['data-side'] === 'end' ? 'end' : 'start'
    return h(SocialDrawer, { key: index, side, class: node.class }, () => (node.children ?? []).map(renderNode))
  }
  if (node.tag === 'brand-logo') return h(BrandLogo, { class: node.class, key: index })
  if (node.tag === 'icon') {
    const glyph = sectionGlyphs[node.icon ?? '']
    if (node.icon === 'three-dots') return h(Ellipsis, { key: index, class: ['sc-symbol-fallback', node.class], 'aria-hidden': true })
    if (!glyph) return h('i', { key: index, class: ['sc-icon-empty', node.class], 'aria-hidden': true })
    return h('i', {
      key: index,
      class: ['sc-icon', node.class],
      'aria-hidden': true,
      'data-ink': glyph[0],
      'data-tint': glyph[1],
    })
  }
  if (['sec-kt_modal_select_location_map', 'sec-kt_contact_map'].includes(String(node.attrs?.id ?? '')))
    return h(LocalLocation, { key: index })
  if (node.tag === 'chart' && node.chart) {
    return h(WidgetChart, { key: index, chart: node.chart, 'aria-label': node.chartTitle, ...node.attrs })
  }
  const tag = permitted.has(node.tag) ? node.tag : 'div'
  const attrs: Record<string, any> = { ...node.attrs, class: node.class, key: index }
  if (node.image) attrs.src = assetPath(node.image)
  if (node.background)
    attrs.style = [node.style, { backgroundImage: 'url("' + assetPath(node.background) + '")' }]
  else if (node.style) attrs.style = node.style
  if (node.action) {
    attrs['data-act'] = node.action.kind
    if (node.action.target) attrs['data-target'] = node.action.target
    if (node.action.value) attrs['data-value'] = node.action.value
    if (!['button', 'a', 'input', 'select', 'textarea'].includes(tag)) {
      attrs.role = 'button'
      attrs.tabindex = 0
    }
  }
  if (node.next) attrs['data-next'] = node.next
  if (tag === 'a' && typeof attrs.href === 'string') {
    if (attrs.href === '#' && !node.action) {
      const label = (node.children ?? []).filter(child => typeof child === 'string').join('').trim()
      if (node.class?.split(' ').includes('sc-menu-link') || label === 'Help Page' || label === 'Generate Reports')
        attrs.href = sectionMenuHref(label)
    }
    if (attrs.href === '?page=landing') attrs.href = homeUrl
    if (attrs.href.startsWith('media/')) attrs.href = assetPath(attrs.href)
    if (attrs.href.startsWith('https://')) {
      attrs.target = '_blank'
      attrs.rel = 'noopener noreferrer'
    }
  }
  return voidTags.has(tag) ? h(tag, attrs) : h(tag, attrs, (node.children ?? []).map(renderNode))
}

export default defineComponent({
  name: 'SectionBlocks',
  props: { nodes: { type: Array as PropType<ContentNode[]>, required: true } },
  setup(props) {
    return () => props.nodes.map(renderNode)
  },
})
