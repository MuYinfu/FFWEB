module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:vue/essential',
    'prettier',
  ],
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    ecmaVersion: 2021,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: false,
    },
  },
  plugins: ['@typescript-eslint', 'vue'],
  rules: {
    // 自定义规则（可选）
    'no-console': ['warn'],
    'no-debugger': ['error'],
    // 将未使用变量从错误改为警告
    'no-unused-vars': 'off', // 关闭基础规则
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      },
    ],
    // Vue特定的未使用变量规则
    'vue/no-unused-vars': 'warn',
    'vue/multi-word-component-names': 'off', // 关闭规则
  },
};
