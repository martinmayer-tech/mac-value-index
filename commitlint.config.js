// commitlint requires a default export from its config file.
export default {
  extends: ['@commitlint/config-conventional'],
  // Dependabot writes "chore(deps): Bump …" and "ci: Bump …", which fail
  // the subject-case rule. Its messages are generated, so they are exempt.
  ignores: [message => /^(chore|ci)(\([^)]*\))?: Bump /.test(message)],
};
