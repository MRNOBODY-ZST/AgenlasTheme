<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import GoodIcon from '../../components/GoodIcon.vue'
import { localRoute, media, type Widget } from './types'
defineProps<{ widget: Widget; data: string[] }>()
</script>
<template>
  <div class="project-feature">
    <a
      v-if="widget.images?.[0]"
      class="feature-art"
      :style="{ backgroundImage: 'url(' + media(widget.images[0]) + ')' }"
      :aria-label="'View ' + widget.title"
      :href="localRoute('apps/projects/project')"
    />
    <div class="feature-info">
      <div class="feature-heading">
        <div>
          <small>{{ data[0] }}</small>
          <h2>{{ widget.title }}</h2>
        </div>
        <span>{{ data[2] }}</span>
      </div>
      <div class="feature-people">
        <div>
          <img v-if="widget.images?.[1]" :src="media(widget.images[1])" alt="" /><span
            ><small>{{ data[3] }}</small
            ><b><a :href="localRoute('pages/user-profile/overview')">{{ data[4] }}</a></b></span
          >
        </div>
        <div>
          <i><GoodIcon name="abstract-41" :size="17" /></i
          ><span
            ><small>{{ data[5] }}</small
            ><b>{{ data[6] }}</b></span
          >
        </div>
      </div>
      <p>{{ data[7] }}</p>
      <div class="feature-facts">
        <div>
          <b>{{ data[8] }}</b
          ><small>{{ data[9] }}</small>
        </div>
        <div>
          <b>{{ data[10] }}{{ data[11] }}</b
          ><small>{{ data[12] }}</small>
        </div>
      </div>
      <div class="feature-footer">
        <div class="feature-team">
          <img v-for="img in widget.images?.slice(1).reverse()" :key="img" :src="media(img)" alt="" /><span>{{
            data[13]
          }}</span>
        </div>
        <a v-for="a in widget.actions" :key="a.label" :href="localRoute(a.path || 'apps/projects/project')"
          >{{ a.label }} <ArrowUpRight :size="15"
        /></a>
      </div>
    </div>
  </div>
</template>
<style scoped>
.project-feature {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2.25rem;
  height: 100%;
}
.feature-art {
  min-height: 350px;
  border-radius: 0.95rem;
  background-position: center;
  background-size: cover;
}
.feature-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  color: var(--text);
}
.feature-heading,
.feature-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.feature-heading {
  margin-bottom: 1.5rem;
  min-height: 3.85rem;
}
.feature-heading small {
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--muted);
}
.feature-heading h2 {
  margin: 0.25rem 0 0;
  font-size: 1.75rem;
  line-height: 1.4;
  font-weight: 600;
}
.feature-heading > span {
  flex: none;
  padding: 0.6rem 0.85rem;
  background: var(--selected);
  color: var(--primary);
  font-size: 0.95rem;
  font-weight: 600;
  border-radius: 0.4rem;
}
.feature-people {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.75rem;
}
.feature-people > div {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.feature-people > div:first-child {
  margin-right: clamp(1rem, 2.9vw, 3.25rem);
}
.feature-people img,
.feature-people > div > i {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.feature-people > div > i {
  background: var(--lime);
  color: white;
}
.feature-people small {
  display: block;
  color: var(--muted);
  font-size: 0.85rem;
  line-height: 1.5;
}
.feature-people b {
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.5;
}
.feature-info p {
  font-size: 1.075rem;
  line-height: 1.5;
  color: var(--shell-label);
  font-weight: 500;
  margin-bottom: 2rem;
}
.feature-facts {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 2.25rem;
}
.feature-facts > div {
  flex: 1 1 0;
  min-width: min(100px, 46%);
  padding: 0.5rem 1rem;
  border: 1px dashed var(--border);
  border-radius: 0.45rem;
}
.feature-facts b,
.feature-facts small {
  display: block;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.feature-facts b {
  font-size: 1.075rem;
}
.feature-facts small {
  font-size: 1rem;
  color: var(--muted);
}
.feature-footer {
  margin-top: auto;
}
.feature-footer a {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--primary);
  font-size: 1.075rem;
  font-weight: 600;
}
.feature-team {
  display: flex;
  padding-left: 10px;
}
.feature-team img,
.feature-team span {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  border: 2px solid var(--card);
  margin-left: -10px;
}
.feature-team span {
  display: grid;
  place-items: center;
  background: var(--primary);
  color: white;
  font-weight: 600;
}
@media (max-width: 575px) {
  .project-feature {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  .feature-art {
    min-height: 400px;
  }
  .feature-heading { min-height: 41px; margin-bottom: 18px; }
  .feature-heading h2 { font-size: 20px; line-height: 1.2; }
  .feature-people { margin-bottom: 21px; }
  .feature-info p { font-size: 13px; margin-bottom: 24px; }
  .feature-facts { margin-bottom: 18px; }
}
</style>
