<template>
  <v-app id="inspire">
    <v-navigation-drawer v-model="drawer" location="right">
      <Menu titulo="Menu principal" />
    </v-navigation-drawer>
    <v-app-bar>
      <v-app-bar-title>Reserva de Equipamentos</v-app-bar-title>
      <v-spacer></v-spacer>
      <v-app-bar-nav-icon @click="drawer = !drawer"></v-app-bar-nav-icon>
    </v-app-bar>

    <v-main>
      <v-container class="py-6">
        <RouterView />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import Menu from '@/components/menu.vue'

const drawer = ref(true)
</script>
