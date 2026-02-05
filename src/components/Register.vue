<template>
  <div class="auth-container">
    <div class="container">
      <h1>Registrarse</h1>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username">Usuario</label>
          <input
            type="text"
            id="username"
            v-model="username"
            required
            placeholder="Elige un nombre de usuario"
          />
        </div>

        <div class="form-group">
          <label for="email">Correo Electrónico</label>
          <input
            type="email"
            id="email"
            v-model="email"
            required
            placeholder="tu@email.com"
          />
        </div>
        
        <div class="form-group">
          <label for="password">Contraseña</label>
          <input
            type="password"
            id="password"
            v-model="password"
            required
            placeholder="Crea una contraseña segura"
          />
        </div>

        <button type="submit" class="btn-primary" :disabled="loading">
          {{ loading ? 'Registrando...' : 'Registrarse' }}
        </button>

        <button type="button" class="link-button" @click="goToLogin">
          ¿Ya tienes cuenta? Inicia sesión aquí
        </button>

        <div v-if="error" class="error">{{ error }}</div>
        <div v-if="success" class="success">{{ success }}</div>
      </form>
    </div>
  </div>
</template>

<script>
import api from '../api'

export default {
  name: 'Register',
  data() {
    return {
      username: '',
      email: '',
      password: '',
      loading: false,
      error: '',
      success: ''
    }
  },
  methods: {
    async handleRegister() {
      this.loading = true
      this.error = ''
      this.success = ''
      
      try {
        await api.register(this.username, this.email, this.password)
        this.success = 'Registro exitoso. Redirigiendo...'
        
        setTimeout(async () => {
          const response = await api.login(this.username, this.password)
          localStorage.setItem('token', response.access_token)
          this.$router.push('/dashboard')
        }, 1500)
      } catch (err) {
        this.error = err.response?.data?.detail || 'Error al registrarse'
      } finally {
        this.loading = false
      }
    },
    goToLogin() {
      this.$router.push('/login')
    }
  }
}
</script>
