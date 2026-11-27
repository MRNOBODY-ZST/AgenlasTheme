import { defineComponent, h, type VNode, type FunctionalComponent, type PropType } from 'vue'
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  BookOpen,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  CircleHelp,
  Clock,
  CloudUpload,
  CreditCard,
  Ellipsis,
  ExternalLink,
  Eye,
  File,
  FileText,
  Folder,
  HandCoins,
  Heart,
  Image,
  Info,
  LayoutGrid,
  Link as LinkIcon,
  List,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Pencil,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash,
  UserRound,
  Users,
  X,
} from '@lucide/vue'
import { assetPath, type ContentNode } from './model'
import WidgetChart from '../dashboards/WidgetChart.vue'
import BrandLogo from '../../components/BrandLogo.vue'
import { homeUrl } from '../../brand'
import LocalLocation from './LocalLocation.vue'

const iconMap: Array<[RegExp, FunctionalComponent<any>]> = [
  [/arrow-(?:up-right|top-right)|exit-right/, ExternalLink],
  [/arrow-(?:left|down-left)|left-square/, ArrowLeft],
  [/arrow-right|arrow-up-right/, ArrowRight],
  [/arrow-up/, ArrowUp],
  [/arrow-down/, ArrowDown],
  [/down|expand/, ChevronDown],
  [/^left/, ChevronLeft],
  [/^right|double-right/, ChevronRight],
  [/magnifier|search/, Search],
  [/check|verify/, Check],
  [/plus|add$/, Plus],
  [/minus/, Minus],
  [/cross|close/, X],
  [/pencil|notepad-edit|edit/, Pencil],
  [/trash|delete/, Trash],
  [/information|notification-on/, Info],
  [/question|information-2/, CircleHelp],
  [/dots/, Ellipsis],
  [/folder/, Folder],
  [/file|document|notepad/, FileText],
  [/user[s-]|people|profile-circle/, Users],
  [/user|profile/, UserRound],
  [/notification|bell/, Bell],
  [/setting/, Settings],
  [/phone|call/, Phone],
  [/sms|message-text|envelope/, Mail],
  [/message|chat/, MessageCircle],
  [/heart|like/, Heart],
  [/star/, Star],
  [/credit|card/, CreditCard],
  [/calendar/, CalendarDays],
  [/time|timer|watch/, Clock],
  [/location|geolocation/, MapPin],
  [/briefcase|suitcase/, BriefcaseBusiness],
  [/security|shield/, ShieldCheck],
  [/lock|key/, LockKeyhole],
  [/element|category|grid|abstract/, LayoutGrid],
  [/menu|burger/, Menu],
  [/row|list/, List],
  [/chart|graph/, ChartColumn],
  [/picture|camera|image/, Image],
  [/book|education/, BookOpen],
  [/link|attach/, LinkIcon],
  [/upload|cloud/, CloudUpload],
  [/eye/, Eye],
  [/wallet|dollar|finance/, HandCoins],
  [/save|bookmark/, Bookmark],
  [/activity|pulse/, Activity],
  [/copy|sheet/, File],
]
const renderIcon = (name: string) => iconMap.find(([pattern]) => pattern.test(name))?.[1] ?? CircleDot
const voidTags = new Set(['img', 'input', 'br', 'hr'])
const permitted = new Set(
  'article aside section header footer form label a strong b span small em i p h1 h2 h3 h4 h5 h6 table thead tbody tfoot tr th td ul ol li div br hr input textarea select option optgroup button img blockquote pre code dl dt dd sub sup figure figcaption time'.split(
    ' '
  )
)

function renderNode(node: ContentNode | string, index: number): string | VNode {
  if (typeof node === 'string') return node
  if (node.tag === 'brand-logo') return h(BrandLogo, { class: node.class, key: index })
  if (node.tag === 'icon')
    return h(renderIcon(node.icon ?? ''), {
      key: index,
      class: ['sc-icon', node.class],
      'aria-hidden': 'true',
      'stroke-width': 1.7,
    })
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
