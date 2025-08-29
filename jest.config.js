module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|expo(nent)?|@expo(nent)?|@expo-google-fonts|expo-router|@expo/vector-icons|react-clone-referenced-element|@react-native-async-storage))',
  ],
};
