<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { ArrowLeft, ArrowRight, BookOpen, Check, FileText, Maximize, Menu, Minimize, Minus, MousePointer2, Star, X } from '@lucide/vue'
import { localRoute, media } from './types'
import BrandLogo from '../../components/BrandLogo.vue'
import { brand, homeUrl } from '../../brand'
import './dashboards.css'
import './landing.css'
const openMenu = ref(false),
  annual = ref(false),
  gallery = ref(0)
const lightbox = useTemplateRef<HTMLDialogElement>('lightbox')
const slide = ref(0)
const fullscreen = ref(false)
const canFullscreen = document.fullscreenEnabled
const selectedPlan = ref('')
let swipeX: number | undefined
const asset = (p: string) => media('dashboards/' + p)
const nav = [
  ['Home', 'home'],
  ['How it Works', 'how-it-works'],
  ['Features', 'features'],
  ['Pricing', 'pricing'],
  ['Projects', 'projects'],
]
const steps = [
  ['Create Your Team', 'Hire best developers by using our HR tool to get started with your project.'],
  ['Setup Your App', 'With a few clicks install required stack and database and launch your app with no code.'],
  ['Enjoy Nautica App', 'We take care of your app deployment within our cloud services hassle free, fast.'],
]
const features = [
  'This is by far the cleanest template and the most well structured platform',
  'How to Write a Blog Post, Step: Writing a Great Amazing Headline',
  'Keep All Your Sentences Short Shorte. Accept That Your Blog Post Will Never Be Perfect',
]
const plans = [
  { name: 'Startup', month: 99, year: 999, count: 2 },
  { name: 'Business', month: 199, year: 1999, count: 4 },
  { name: 'Enterprise', month: 999, year: 9999, count: 5 },
]
const perks = [
  'Up to 10 Active Users',
  'Up to 30 Project Integrations',
  'Keen Analytics Platform',
  'Targets Timelines & Files',
  'Unlimited Projects',
]
const projectTabs = ['All Items', 'Web Design', 'Mobile Apps', 'Development'],
  galleryIds = [
    [23, 22, 21, 20],
    [11, 12, 21, 20],
    [16, 12, 15, 23],
    [15, 22, 21, 14],
  ]
const slides = galleryIds.flatMap((group, g) => group.map((id, i) => {
  const size = (g === 2 ? i === 2 : i === 3) ? '600x400' : '600x600'
  return { id, src: asset('stock/' + size + '/img-' + id + '.jpg') }
}))
const activeSlide = computed(() => slides[slide.value]!)
const reviews = [
  ['Paul Miles', 'Development Lead', 'avatars/300-1.jpg'],
  ['Janya Clebert', 'Designer', 'avatars/300-2.jpg'],
  ['Steave Brown', 'Developer', 'dashboards/avatars/300-15.jpg'],
]
const footerGroups = [
  {
    title: 'Template resources',
    links: [
      ['FAQ', 'apps/support-center/faq'],
      ['Documentation', 'help/documentation'],
      ['Tutorials', 'apps/support-center/tutorials/list'],
      ['Changelog', 'help/changelog'],
      ['Components', 'help/components'],
      ['Blog', 'pages/blog/home'],
    ],
  },
  {
    title: 'Explore the demo',
    links: [
      ['Dashboard', 'index'],
      ['Projects', 'dashboards/projects'],
      ['eCommerce', 'dashboards/ecommerce'],
      ['Marketing', 'dashboards/marketing'],
      ['Logistics', 'dashboards/logistics'],
    ],
  },
] as const
function trackFullscreen() {
  fullscreen.value = Boolean(document.fullscreenElement)
}
onMounted(() => {
  document.addEventListener('fullscreenchange', trackFullscreen)
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', trackFullscreen))
function viewArt(index: number) {
  slide.value = gallery.value * 4 + index
  lightbox.value?.showModal()
}
function moveSlide(by: number) {
  slide.value = (slide.value + by + slides.length) % slides.length
}
function finishSwipe(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (swipeX !== undefined && touch && Math.abs(touch.clientX - swipeX) > 45) {
    moveSlide(touch.clientX < swipeX ? 1 : -1)
  }
  swipeX = undefined
}
async function toggleFullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
function closeLightbox() {
  if (document.fullscreenElement) void document.exitFullscreen()
}
</script>
<template>
  <main
    class="good-landing"
    id="home"
    :style="{
      '--land-shape': 'url(' + asset('svg/layout/1.svg') + ')',
      '--feature-shape': 'url(' + asset('svg/layout/3.svg') + ')',
    }"
  >
    <header class="land-head">
      <div class="land-shell">
        <a :href="homeUrl" :aria-label="brand.name + ' home'"><BrandLogo /></a>
        <button
          class="land-menu"
          aria-label="Toggle navigation"
          :aria-expanded="openMenu"
          @click="openMenu = !openMenu"
        >
          <Menu />
        </button>
        <nav :class="{ open: openMenu }" aria-label="Landing navigation">
          <a v-for="[name, id] in nav" :key="id" :href="'#' + id" @click="openMenu = false">{{ name }}</a>
        </nav>
        <a class="land-btn land-primary" :href="localRoute('index')">Try Demo</a>
      </div>
    </header>
    <section class="land-hero">
      <div class="land-shell">
        <div>
          <h1>Let Your Brand<br />Boost On-board<br />Marketing Assets</h1>
          <div class="land-buttons">
            <a :href="localRoute('index')" class="land-btn land-primary">Create a Team</a
            ><a :href="localRoute('pages/user-profile/projects')" class="land-btn">Take a Tour</a>
          </div>
        </div>
        <a
          class="land-dashboard-preview"
          :href="localRoute('index')"
          aria-label="Open the Agenlas Lab dashboard"
        >
          <img
            :src="asset('product/agenlas-dashboard-preview.webp')"
            alt="Agenlas Lab dashboard with earnings, orders and subscriber trends"
            width="1200"
            height="873"
          />
        </a>
      </div>
    </section>
    <section id="how-it-works" class="land-section land-shell">
      <h2>Our 3-Step Guide for How to Setup<br />and Deploy Your App Today</h2>
      <div class="land-three">
        <article v-for="([title, body], i) in steps" :key="title">
          <img
            class="land-step-art"
            :src="asset('svg/illustrations/easy-2/' + (i + 1) + '.svg')"
            alt=""
            loading="lazy"
          />
          <h3>
            <span class="land-step">{{ i + 1 }}</span
            >{{ title }}
          </h3>
          <p>{{ body }}</p>
        </article>
      </div>
    </section>
    <section id="features" class="land-section land-shell land-feature">
      <h2>Timely Connection to Latest Updates<br />in All Frameworks and Tools</h2>
      <div class="land-feature-grid">
        <div class="land-interface-art" aria-hidden="true">
          <img :src="asset('product/2.svg')" alt="" loading="lazy" /><img
            :src="asset('product/1.svg')"
            alt=""
            loading="lazy"
          />
        </div>
        <div class="land-feature-list">
          <article v-for="(name, i) in features" :key="name">
            <span class="land-feature-icon"
              ><component :is="[MousePointer2, BookOpen, FileText][i]" :size="23"
            /></span>
            <div>
              <h3>
                <a :href="localRoute('pages/blog/post')">{{ name }}</a>
              </h3>
              <p>
                The most well thought out design theme I have ever used.<br />The codes are up to standard and
                the CSS styles are clean.
              </p>
            </div>
          </article>
        </div>
      </div>
      <div class="land-feature-banner">
        <h3>Make Great Visual Punchlines<br />Topic That Interests YOU</h3>
        <a class="land-btn" :href="localRoute('pages/blog/post')">Get Started Now</a>
        <img :src="asset('product/3.svg')" alt="" loading="lazy" />
      </div>
    </section>
    <section class="land-reviews">
      <div class="land-shell land-section">
        <h2>{{ brand.name }} Rated a Very Strong 5 Star by Users<br />Because It’s Strong Quality</h2>
        <div class="land-three">
          <article v-for="[person, role, avatar] in reviews" :key="person">
            <div class="land-stars"><Star v-for="n in 5" :key="n" :size="16" fill="currentColor" /></div>
            <h3>This is by far the cleanest template<br />and the most well structured</h3>
            <p>
              The most well thought out design theme I have ever used. The code is up to standard. The CSS
              styles are very clean. In fact, the cleanest and the most up to standard I have ever seen.
            </p>
            <a class="land-person" :href="localRoute('pages/user-profile/overview')"
              ><img :src="media(avatar!)" alt="" width="50" height="50" loading="lazy" /><span
                ><b>{{ person }}</b
                ><small>{{ role }}</small></span
              ></a
            >
          </article>
        </div>
      </div>
    </section>
    <section id="pricing" class="land-section land-shell">
      <h2>One Stop Pricing For Your Business<br />Because <span>It’s Strong Quality</span></h2>
      <div class="land-switch">
        <button :aria-pressed="!annual" @click="annual = false">Monthly</button
        ><button :aria-pressed="annual" @click="annual = true">Annual</button>
      </div>
      <div class="land-three">
        <article v-for="plan in plans" :key="plan.name" class="land-plan">
          <h3>{{ plan.name }}</h3>
          <p>Best Settings for {{ plan.name === 'Startup' ? 'Startups' : plan.name }}</p>
          <div class="land-plan-price">
            <span>$</span> <strong>{{ annual ? plan.year : plan.month }}</strong><small> / {{ annual ? 'Ann' : 'Mon' }}</small>
          </div>
          <ul>
            <li v-for="(item, i) in perks" :key="item">
              {{ item }}<component :is="i < plan.count ? Check : Minus" :size="16" />
            </li>
          </ul>
          <button class="land-btn land-primary" :aria-pressed="selectedPlan === plan.name" @click="selectedPlan = plan.name">{{ selectedPlan === plan.name ? 'Selected' : 'Select' }}</button>
          <a v-if="selectedPlan === plan.name" class="land-plan-link" :href="localRoute('index')">Explore the dashboard</a>
        </article>
      </div>
    </section>
    <section class="land-section land-shell land-solution">
      <div>
        <h2>All-In-One Solution To Design,<br />Build and Deploy Your App Today</h2>
        <div class="land-solution-copy">
          <p>
            The most well thought out design theme I have ever used.<br />
            The code is up to standard. The CSS styles are amazingly clean.<br />
            In fact, the cleanest and the most up to standard I have ever seen.
          </p>
          <p>
            Bring the same layout to your next project with reusable components<br />
            for charts, navigation, tables and account settings.
          </p>
        </div>
        <div class="land-stats">
          <div
            v-for="[v, t] in [
              ['100%', 'Satisfaction'],
              ['124K', 'Customers'],
              ['24K', 'Transactions'],
            ]"
            :key="t"
          >
            <strong>{{ v }}</strong
            ><small>{{ t }}</small>
          </div>
        </div>
      </div>
      <img :src="asset('svg/illustrations/easy-2/4.svg')" alt="" loading="lazy" />
    </section>
    <section id="projects" class="land-section land-shell land-projects">
      <h2>Projects</h2>
      <div class="land-switch">
        <button v-for="(v, i) in projectTabs" :key="v" :aria-pressed="gallery === i" @click="gallery = i">
          {{ v }}
        </button>
      </div>
      <div class="land-gallery" :class="{ reverse: gallery === 2 }">
        <button
          v-for="(id, i) in galleryIds[gallery]"
          :key="id"
          @click="viewArt(i)"
          :aria-label="'Open project image ' + id"
        >
          <img :src="slides[gallery * 4 + i]!.src" alt="" loading="lazy" />
        </button>
      </div>
    </section>
    <footer class="land-foot">
      <div class="land-shell land-foot-resources">
        <div class="land-foot-cards">
          <article>
            <h2>Looking for license details?</h2>
            <p>Read the <a :href="localRoute('pages/licenses')">license guide</a>.</p>
          </article>
          <article>
            <h2>Starting a new project?</h2>
            <p>Choose a layout for your application. <a :href="localRoute('layout-builder')">Open Layout Builder</a>.</p>
          </article>
        </div>
        <div class="land-foot-columns">
          <nav v-for="group in footerGroups" :key="group.title" :aria-label="group.title">
            <h3>{{ group.title }}</h3>
            <a v-for="[label, route] in group.links" :key="route" :href="localRoute(route)">{{ label }}</a>
          </nav>
        </div>
      </div>
      <div class="land-foot-base">
        <div class="land-shell land-foot-bar">
          <div class="land-signature">
            <a :href="homeUrl" :aria-label="brand.name + ' home'"><BrandLogo /></a>
            <p>© {{ new Date().getFullYear() }} {{ brand.credit }}</p>
          </div>
          <nav aria-label="Footer navigation">
            <a :href="localRoute('index')">Dashboard</a>
            <a :href="localRoute('help/documentation')">Documentation</a>
            <a :href="localRoute('apps/support-center/overview')">Support</a>
          </nav>
        </div>
      </div>
    </footer>
    <dialog ref="lightbox" class="land-lightbox" aria-label="Project gallery"
      @keydown.left.prevent="moveSlide(-1)" @keydown.right.prevent="moveSlide(1)"
      @touchstart.passive="swipeX = $event.touches[0]?.clientX" @touchend.passive="finishSwipe"
      @click.self="lightbox?.close()" @close="closeLightbox">
      <p class="land-slide-count" aria-live="polite">{{ slide + 1 }} <span>/</span> {{ slides.length }}</p>
      <div class="land-lightbox-tools">
        <button v-if="canFullscreen" type="button" :aria-label="fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'" @click="toggleFullscreen"><component :is="fullscreen ? Minimize : Maximize" /></button>
        <button type="button" aria-label="Close gallery" autofocus @click="lightbox?.close()"><X /></button>
      </div>
      <img :key="activeSlide.src" :src="activeSlide.src" :alt="'Project image ' + activeSlide.id" draggable="false">
      <button type="button" class="land-slide-prev" aria-label="Previous slide" @click="moveSlide(-1)"><ArrowLeft /></button>
      <button type="button" class="land-slide-next" aria-label="Next slide" @click="moveSlide(1)"><ArrowRight /></button>
    </dialog>
  </main>
</template>
