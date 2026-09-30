<script setup lang="ts">
  import { faEnvelope } from '@fortawesome/free-solid-svg-icons'
  import { faLinkedin, faGithub } from '@fortawesome/free-brands-svg-icons'

  const { t } = useI18n()
</script>

<template>
  <div class="w-full flex flex-col items-center gap-6">
    <h2 class="text-2xl sm:text-3xl font-semibold text-center">
      {{ t("home.get_in_contact") }}
    </h2>
    <p class="text-neutral-400 text-center max-w-md">
      {{ t("home.contact_blurb") }}
    </p>
    <div class="flex flex-col sm:flex-row items-center gap-4">
      <a
        href="mailto:pontus.goth@outlook.com"
        class="btn-ghost"
      >
        <font-awesome-icon :icon="faEnvelope" />
        <span>pontus.goth@outlook.com</span>
      </a>
      <a
        href="https://www.linkedin.com/in/pontusgoeth"
        target="_blank"
        rel="noopener noreferrer"
        class="btn-ghost"
        :aria-label="t('home.linkedin')"
      >
        <font-awesome-icon :icon="faLinkedin" />
        <span>{{ t('home.linkedin') }}</span>
      </a>
      <a
        href="https://github.com/redines"
        target="_blank"
        rel="noopener noreferrer"
        class="btn-ghost"
        :aria-label="t('home.github')"
      >
        <font-awesome-icon :icon="faGithub" />
        <span>{{ t('home.github') }}</span>
      </a>
    </div>
  </div>
</template>
