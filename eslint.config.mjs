// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  // JS/TS files — full stylistic rules
  {
    files: ['**/*.{js,ts,mjs}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@stylistic/semi': ['error', 'never'],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/indent': ['error', 2],
      '@stylistic/comma-dangle': ['error', 'always-multiline'],
      '@stylistic/arrow-parens': ['error', 'always'],
      '@stylistic/space-before-function-paren': ['error', 'never'],
    },
  },
  // Vue files — separate indent handling to avoid conflicts with block indentation
  {
    files: ['**/*.vue'],
    rules: {
      // Vue component structure
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/component-definition-name-casing': ['error', 'PascalCase'],
      'vue/no-unused-vars': 'error',
      'vue/no-unused-components': 'error',
      // Vue 3 supports multiple root elements (fragments), so disable this rule
      'vue/no-multiple-template-root': 'off',
      'vue/html-self-closing': ['error', {
        html: { void: 'always', normal: 'never', component: 'always' },
        svg: 'always',
        math: 'always',
      }],
      'vue/block-order': ['error', {
        order: ['script', 'template', 'style'],
      }],
      'vue/define-macros-order': ['error', {
        order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots'],
      }],
      'vue/html-indent': ['error', 2],
      // Use vue/script-indent instead of @stylistic/indent for Vue files
      'vue/script-indent': ['error', 2, { baseIndent: 1, switchCase: 1 }],
      '@stylistic/indent': 'off',

      // Stylistic rules that work fine in Vue files
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@stylistic/semi': ['error', 'never'],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/comma-dangle': ['error', 'always-multiline'],
      '@stylistic/arrow-parens': ['error', 'always'],
      '@stylistic/space-before-function-paren': ['error', 'never'],
    },
  },
)
