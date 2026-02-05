<template>
  <div class="container">
    <div class="header">
      <h1>Gestión de Vehículos</h1>
      <div class="user-info">
        <span>Bienvenido, <strong>{{ user?.username }}</strong></span>
        <button @click="handleLogout" class="btn-secondary">Cerrar Sesión</button>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="stats" v-if="promedio">
      <p style="margin-bottom: 10px; color: #666;">Promedio de Kilometraje</p>
      <h3>{{ promedio.promedio_kilometraje.toLocaleString() }} km</h3>
      <p style="color: #666;">Total de vehículos: {{ promedio.total_vehiculos }}</p>
    </div>

    <!-- Filtros -->
    <div class="filters">
      <div class="form-group">
        <label for="filtroTipo">Filtrar por tipo</label>
        <select id="filtroTipo" v-model="filtroTipo" @change="cargarVehiculos">
          <option value="">Todos los tipos</option>
          <option value="Sedán">Sedán</option>
          <option value="SUV">SUV</option>
          <option value="Camioneta">Camioneta</option>
          <option value="Deportivo">Deportivo</option>
          <option value="Hatchback">Hatchback</option>
          <option value="Pickup">Pickup</option>
        </select>
      </div>
      <button @click="mostrarModal = true" class="btn-success" style="height: 44px;">
        + Nuevo Vehículo
      </button>
    </div>

    <!-- Lista de vehículos -->
    <div v-if="vehiculos.length === 0" class="empty-state">
      <h3>No hay vehículos registrados</h3>
      <p>Agrega tu primer vehículo usando el botón "+ Nuevo Vehículo"</p>
    </div>

    <div v-else class="vehiculo-grid">
      <div v-for="vehiculo in vehiculos" :key="vehiculo.id" class="vehiculo-card">
        <div v-if="vehiculo.imagen_url" class="vehiculo-imagen">
          <img :src="vehiculo.imagen_url" :alt="`${vehiculo.marca} ${vehiculo.modelo}`" @error="handleImageError">
        </div>
        <div v-else class="vehiculo-imagen-placeholder">
          <span>Sin imagen</span>
        </div>
        <div class="vehiculo-info">
          <h3>{{ vehiculo.marca }} {{ vehiculo.modelo }}</h3>
          <p><strong>Tipo:</strong> {{ vehiculo.tipo }}</p>
          <p><strong>Año:</strong> {{ vehiculo.año }}</p>
          <p><strong>Kilometraje:</strong> {{ vehiculo.kilometraje.toLocaleString() }} km</p>
          <div class="actions">
            <button @click="editarVehiculo(vehiculo)" class="btn-primary">Editar</button>
            <button @click="eliminarVehiculo(vehiculo.id)" class="btn-danger">Eliminar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para crear/editar vehículo -->
    <div v-if="mostrarModal" class="modal" @click.self="cerrarModal">
      <div class="modal-content">
        <h2>{{ vehiculoEditando ? 'Editar' : 'Nuevo' }} Vehículo</h2>
        <form @submit.prevent="guardarVehiculo">
          <div class="form-group">
            <label for="marca">Marca</label>
            <input
              type="text"
              id="marca"
              v-model="formulario.marca"
              required
              placeholder="Ej: Toyota, Ford, Honda"
            />
          </div>

          <div class="form-group">
            <label for="modelo">Modelo</label>
            <input
              type="text"
              id="modelo"
              v-model="formulario.modelo"
              required
              placeholder="Ej: Corolla, Mustang, Civic"
            />
          </div>

          <div class="form-group">
            <label for="año">Año</label>
            <input
              type="number"
              id="año"
              v-model.number="formulario.año"
              required
              min="1900"
              :max="new Date().getFullYear() + 1"
              placeholder="Ej: 2024"
            />
          </div>

          <div class="form-group">
            <label for="tipo">Tipo</label>
            <select id="tipo" v-model="formulario.tipo" required>
              <option value="">Selecciona un tipo</option>
              <option value="Sedán">Sedán</option>
              <option value="SUV">SUV</option>
              <option value="Camioneta">Camioneta</option>
              <option value="Deportivo">Deportivo</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Pickup">Pickup</option>
            </select>
          </div>

          <div class="form-group">
            <label for="kilometraje">Kilometraje</label>
            <input
              type="number"
              id="kilometraje"
              v-model.number="formulario.kilometraje"
              required
              min="0"
              step="0.1"
              placeholder="Ej: 15000"
            />
          </div>

          <div class="form-group">
            <label for="imagen_url">URL de Imagen (opcional)</label>
            <input
              type="url"
              id="imagen_url"
              v-model="formulario.imagen_url"
              placeholder="https://ejemplo.com/imagen-vehiculo.jpg"
            />
            <small style="color: #666; margin-top: 5px; display: block;">
              Ingresa la URL de una imagen del vehículo
            </small>
          </div>

          <div v-if="error" class="error">{{ error }}</div>

          <div class="modal-actions">
            <button type="submit" class="btn-primary" :disabled="loading">
              {{ loading ? 'Guardando...' : 'Guardar' }}
            </button>
            <button type="button" @click="cerrarModal" class="btn-secondary">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../api'

export default {
  name: 'Dashboard',
  data() {
    return {
      user: null,
      vehiculos: [],
      promedio: null,
      filtroTipo: '',
      mostrarModal: false,
      vehiculoEditando: null,
      loading: false,
      error: '',
      formulario: {
        marca: '',
        modelo: '',
        año: new Date().getFullYear(),
        tipo: '',
        kilometraje: 0,
        imagen_url: ''
      }
    }
  },
  async mounted() {
    await this.cargarUsuario()
    await this.cargarVehiculos()
    await this.cargarPromedio()
  },
  methods: {
    handleImageError(e) {
      e.target.style.display = 'none'
      e.target.parentElement.innerHTML = '<span>Imagen no disponible</span>'
      e.target.parentElement.classList.add('vehiculo-imagen-placeholder')
    },
    async cargarUsuario() {
      try {
        this.user = await api.getUserInfo()
      } catch (err) {
        console.error('Error al cargar usuario:', err)
        this.handleLogout()
      }
    },
    async cargarVehiculos() {
      try {
        this.vehiculos = await api.getVehiculos(this.filtroTipo || null)
      } catch (err) {
        console.error('Error al cargar vehículos:', err)
        this.error = 'Error al cargar los vehículos'
      }
    },
    async cargarPromedio() {
      try {
        this.promedio = await api.getPromedioKm()
      } catch (err) {
        console.error('Error al cargar promedio:', err)
      }
    },
    editarVehiculo(vehiculo) {
      this.vehiculoEditando = vehiculo
      this.formulario = { ...vehiculo }
      this.mostrarModal = true
    },
    async guardarVehiculo() {
      this.loading = true
      this.error = ''
      
      try {
        if (this.vehiculoEditando) {
          await api.updateVehiculo(this.vehiculoEditando.id, this.formulario)
        } else {
          await api.createVehiculo(this.formulario)
        }
        
        await this.cargarVehiculos()
        await this.cargarPromedio()
        this.cerrarModal()
      } catch (err) {
        this.error = err.response?.data?.detail || 'Error al guardar el vehículo'
      } finally {
        this.loading = false
      }
    },
    async eliminarVehiculo(id) {
      if (!confirm('¿Estás seguro de eliminar este vehículo?')) {
        return
      }
      
      try {
        await api.deleteVehiculo(id)
        await this.cargarVehiculos()
        await this.cargarPromedio()
      } catch (err) {
        alert('Error al eliminar el vehículo')
      }
    },
    cerrarModal() {
      this.mostrarModal = false
      this.vehiculoEditando = null
      this.error = ''
      this.formulario = {
        marca: '',
        modelo: '',
        año: new Date().getFullYear(),
        tipo: '',
        kilometraje: 0,
        imagen_url: ''
      }
    },
    handleLogout() {
      localStorage.removeItem('token')
      this.$router.push('/login')
    }
  }
}
</script>
