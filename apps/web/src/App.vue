<script setup lang="ts">
import { toDomain } from './data/mapper/user.mapper';

const dto = { id: 1, name: 'Lux', email: 'lux@example.com' };
console.log('Result:', toDomain(dto));
</script>

<template>
  <main
    style="
      padding: 24px;
      font-family:
        system-ui,
        -apple-system,
        Segoe UI,
        Roboto,
        Helvetica,
        Arial,
        Apple Color Emoji,
        Segoe UI Emoji,
        Segoe UI Symbol;
    "
  >
    <h1>tiny-ts-mapper</h1>
    <p>Vue + Vite 데모 앱</p>
    <p>validate("UserDTO", sample): {{ ok }}</p>
  </main>
</template>

<style scoped>
h1 {
  font-size: 24px;
  margin: 0 0 8px;
}
p {
  color: #444;
  margin: 0;
}
</style>
