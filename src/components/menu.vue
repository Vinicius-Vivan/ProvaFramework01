<template>
  <v-list>
    <v-list-subheader>
      {{ titulo }}
    </v-list-subheader>
    <v-list-item prepend-icon="mdi-home-variant-outline" title="Dashboard" to="/" />
    <v-list-item prepend-icon="mdi-clipboard-plus-outline" title="Cadastrar equipamento" to="/Cadastro" />
    <v-list-item prepend-icon="mdi-clipboard-list-outline" title="Gerenciar" to="/Gerenciar" />
    <v-list-item prepend-icon="mdi-information-outline" title="Sobre" to="/Sobre" />
  </v-list>
  <v-divider />
</template>

<script setup>
const props = defineProps({
  titulo: String,
})
</script>
