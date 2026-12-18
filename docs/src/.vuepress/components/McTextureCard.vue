<script setup lang="ts">
import { useTexture } from "./useTexture.js";

const props = defineProps<{ logo: string }>();
const { image, fallback } = useTexture(() => props.logo);
</script>

<template>
  <VPCard :logo="image" @error.capture="fallback" />
</template>
