export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 补全常见规则
    'subject-case': [0],
    'type-enum': [
      2,
      'always',
      [
        'build',
        'chore',
        'ci',
        'docs',
        'feat',
        'fix',
        'perf',
        'refactor',
        'revert',
        'style',
        'test',
        'wip',
        'workflow',
        'types',
        'release',
      ],
    ],
  },
}
