<template>
  <footer>
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <img :src="appConfig.logo" :alt="appConfig.name">
          <p>{{ appConfig.footer.description }}</p>
        </div>
        <section
          v-for="section in appConfig.footer.sections"
          :key="section.title"
          class="footer-col"
          :class="{ 'is-open': isSectionOpen(section.title) }"
        >
          <button
            type="button"
            class="footer-col-title"
            :aria-expanded="isSectionOpen(section.title)"
            @click="toggleSection(section.title)"
          >
            <span>{{ section.title }}</span>
            <span class="footer-chevron" aria-hidden="true"></span>
          </button>
          <div class="footer-links" :class="{ 'is-open': isSectionOpen(section.title) }">
            <el-link
              v-for="link in section.links"
              :key="link.name"
              :href="link.url"
              :underline="false"
              class="footer-link"
              target="_blank"
            >
              {{ link.name }}
            </el-link>
          </div>
        </section>
      </div>
      <div class="footer-bottom">
        <div>{{ copyrightText }}</div>
        <div>
          <el-link
            :href="appConfig.footer.contact.url"
            :underline="false"
            class="footer-contact"
          >
            {{ appConfig.footer.contact.name }}
          </el-link>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { appConfig } from '@config/app'

const currentYear = new Date().getFullYear()
const copyrightText = appConfig.copyright.replace('{year}', String(currentYear))

const openSections = ref<string[]>([])

const isSectionOpen = (title: string) => openSections.value.includes(title)

const toggleSection = (title: string) => {
  if (window.innerWidth > 768) return
  openSections.value = isSectionOpen(title)
    ? openSections.value.filter((item) => item !== title)
    : [...openSections.value, title]
}
</script>

<style scoped>
footer {
  border-top: 1px solid var(--line);
}
.footer-inner {
  max-width: var(--max);
  margin: 0 auto;
  padding: 44px 24px 32px;
}
.footer-top {
  display: flex;
  justify-content: space-between;
  gap: 40px;
  margin-bottom: 44px;
  flex-wrap: wrap;
}
.footer-brand {
  max-width: 300px;
}
.footer-brand img {
  width: 28px;
  height: 28px;
  margin-bottom: 16px;
}
.footer-brand p {
  font-size: 0.85rem;
  color: var(--ink-2);
  line-height: 1.7;
  white-space: pre-line;
}
.footer-col {
  min-width: 0;
}
.footer-col-title {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
  margin-bottom: 14px;
  cursor: default;
  text-align: left;
}
.footer-chevron {
  display: none;
}
.footer-links {
  display: flex;
  flex-direction: column;
}
.footer-link {
  --el-link-text-color: var(--ink-2);
  --el-link-hover-text-color: var(--ink);
  display: block;
  padding: 4px 0;
  font-size: 0.9rem;
}
.footer-bottom {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  font-size: 0.8rem;
  color: var(--ink-3);
}
.footer-contact {
  --el-link-text-color: var(--ink-2);
  --el-link-hover-text-color: var(--accent);
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .footer-top {
    display: block;
  }
  .footer-brand {
    margin-bottom: 32px;
  }
  .footer-col {
    border-bottom: 1px solid var(--line);
  }
  .footer-col-title {
    justify-content: space-between;
    padding: 16px 0;
    margin-bottom: 0;
    font-size: 0.9rem;
    font-weight: 600;
    letter-spacing: 0;
    text-transform: none;
    cursor: pointer;
  }
  .footer-chevron {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-right: 1.5px solid var(--ink-3);
    border-bottom: 1.5px solid var(--ink-3);
    transform: rotate(45deg);
    transition: transform 0.25s ease;
    flex-shrink: 0;
  }
  .footer-col.is-open .footer-chevron {
    transform: rotate(225deg);
  }
  .footer-links {
    display: none;
    padding: 0 0 16px;
  }
  .footer-links.is-open {
    display: flex;
  }
  .footer-bottom {
    flex-direction: column;
  }
}
</style>