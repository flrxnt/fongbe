<script setup lang="ts">
defineProps<{
  remaining: number
  limit: number
}>()
</script>

<template>
  <div 
    class="badge"
    :class="{
      'badge-success': remaining > 2,
      'badge-warning': remaining > 0 && remaining <= 2,
      'badge-error': remaining === 0,
    }"
  >
    <Icon 
      :name="remaining > 0 ? 'heroicons:sparkles' : 'heroicons:exclamation-triangle'" 
      class="w-4 h-4" 
    />
    <span>{{ remaining }}/{{ limit }} traductions restantes</span>
  </div>
</template>
