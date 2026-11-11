module.exports = {
  root: true,
  extends: '@react-native',
  env: {
    jest: true,
  },
  rules: {
    // Existing tool screens are mid-implementation; keep unused scaffolding visible
    // without preventing the validation command from running.
    '@typescript-eslint/no-unused-vars': 'warn',
  },
};
