<script setup lang="ts">
import { useTexture } from "./useTexture.js";

const props = defineProps<{ src: string }>();
const { image, fallback } = useTexture(() => props.src);
</script>

<template>
  <img :src="image" @error="fallback">
</template>
