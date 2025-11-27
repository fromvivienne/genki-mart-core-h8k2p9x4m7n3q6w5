<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <h1 class="app-title">
          <span class="mdi mdi-tag-multiple"></span>
          Genki Mart
        </h1>
        <p class="app-subtitle">値札作成システム</p>
      </div>

      <div class="login-card">
        <div class="card-header">
          <span class="mdi mdi-lock"></span>
          <h2>CSV管理画面へのログイン</h2>
        </div>

        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="email">メールアドレス:</label>
            <input
              id="email"
              v-model="email"
              type="email"
              class="form-input"
              placeholder="chihiro@genkimart.com"
              required
              autocomplete="email"
            />
          </div>

          <div class="form-group">
            <label for="password">パスワード:</label>
            <input
              id="password"
              v-model="password"
              type="password"
              class="form-input"
              placeholder="••••••••"
              required
              autocomplete="current-password"
            />
          </div>

          <div class="form-group checkbox-group">
            <label>
              <input v-model="rememberMe" type="checkbox" />
              ログイン状態を保持する
            </label>
          </div>

          <div v-if="error" class="error-message">
            <span class="mdi mdi-alert-circle"></span>
            {{ error }}
          </div>

          <button
            type="submit"
            class="login-button"
            :disabled="loading"
          >
            <span v-if="loading" class="mdi mdi-loading mdi-spin"></span>
            <span v-else class="mdi mdi-login"></span>
            {{ loading ? 'ログイン中...' : 'ログイン' }}
          </button>
        </form>

        <div class="login-footer">
          <p>パスワードをお忘れの場合は</p>
          <p>管理者にお問い合わせください</p>
        </div>
      </div>

      <NuxtLink to="/price-labels" class="back-link">
        <span class="mdi mdi-arrow-left"></span>
        値札作成画面へ（ログインなしで使えます）
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const { signIn, loading, error } = useAuth()
const router = useRouter()
const toast = useToast()

const email = ref('')
const password = ref('')
const rememberMe = ref(false)

const handleLogin = async () => {
  const success = await signIn(email.value, password.value)
  if (success) {
    toast.success('ログインしました')
    // 少し待ってから遷移（認証状態が確実に反映されるように）
    await nextTick()
    await router.push('/price-labels/manage')
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.login-container {
  width: 100%;
  max-width: 450px;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
  color: white;
}

.app-title {
  font-size: 2.5rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.app-subtitle {
  font-size: 1.25rem;
  opacity: 0.9;
}

.login-card {
  background-color: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.card-header {
  text-align: center;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid #e5e7eb;
}

.card-header .mdi {
  font-size: 3rem;
  color: #3b82f6;
  margin-bottom: 0.5rem;
}

.card-header h2 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.checkbox-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 400;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background-color: #fee2e2;
  border: 1px solid #ef4444;
  border-radius: 0.5rem;
  color: #991b1b;
  font-size: 0.875rem;
  margin-bottom: 1.5rem;
}

.error-message .mdi {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.login-button {
  width: 100%;
  padding: 1rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1.125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.login-button:hover:not(:disabled) {
  background-color: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.login-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-button .mdi {
  font-size: 1.5rem;
}

.login-footer {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 2px solid #e5e7eb;
  text-align: center;
  color: #6b7280;
  font-size: 0.875rem;
}

.back-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 2rem;
  padding: 1rem;
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 0.5rem;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
}

.back-link:hover {
  background-color: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}
</style>

