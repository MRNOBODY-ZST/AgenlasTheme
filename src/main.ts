import { createApp, h } from 'vue'
import { createPinia } from 'pinia'
import './styles.css'
import { RouterView } from 'vue-router'
import { router, followLocalPage } from './router'
document.addEventListener('click', followLocalPage)

const app = createApp({ render: () => h(RouterView) })
  .use(createPinia())
  .use(router)
void router.isReady().then(() => app.mount('#app'))
