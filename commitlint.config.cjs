/** @type {import('@commitlint/types').UserConfig} */
module.exports = {
  rules: {
    'header-max-length': [2, 'always', 200],
    'project-ticket-format': [2, 'always'],
  },
  plugins: [
    {
      rules: {
        'project-ticket-format': (parsed) => {
          const header = parsed.header || '';
          const isValid =
            /^[a-z0-9]+ :: (build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([a-z0-9-]+\))?: .+/.test(
              header
            );

          return [
            isValid,
            "Commit message must match '<ticket-number> :: <type>(optional-scope): <message>' (example: '869c4typy :: feat(jobs): add detail page').",
          ];
        },
      },
    },
  ],
};
