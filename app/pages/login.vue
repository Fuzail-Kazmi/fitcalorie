<script setup lang="ts">
definePageMeta({
  layout: false,
})

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const email = ref("")
const password = ref("")
const loading = ref(false)
const error = ref("")
const notice = ref("")
const isRegister = ref(false)

// The supabase plugin sets the user asynchronously (onAuthStateChange →
// getClaims), so right after sign-in `useSupabaseUser()` is still null. If we
// navigate immediately the route middleware sees no user and bounces back to
// /login — which is why it used to take two clicks. Wait for the user state
// (the exact thing the middleware checks) before navigating.
function waitForUser(timeout = 3000): Promise<void> {
  if (user.value) return Promise.resolve()
  return new Promise((resolve) => {
    const stop = watch(user, (v) => {
      if (v) {
        stop()
        clearTimeout(timer)
        resolve()
      }
    })
    const timer = setTimeout(() => {
      stop()
      resolve()
    }, timeout)
  })
}

async function submit() {
  if (loading.value) return
  loading.value = true
  error.value = ""
  notice.value = ""

  try {
    const credentials = { email: email.value.trim(), password: password.value }
    const { data, error: err } = isRegister.value
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials)

    if (err) {
      error.value = err.code === "email_not_confirmed"
        ? "Open the confirmation link in your email, then sign in."
        : err.message
      return
    }
    if (isRegister.value && !data.session) {
      isRegister.value = false
      notice.value = "Check your email for a confirmation link, then sign in here."
      return
    }

    await waitForUser()
    await navigateTo("/")
  } catch {
    error.value = "Could not reach FitCalorie. Please try again."
  } finally {
    loading.value = false
  }
}

function toggleMode() {
  isRegister.value = !isRegister.value
  error.value = ""
  notice.value = ""
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4 text-gray-200">
    <div class="neon-card glow-cyan max-w-sm w-full rounded-2xl p-8">
      <h1 class="mb-2 flex items-center justify-center gap-2 text-3xl font-bold tracking-tight text-gray-100">
        <img src="/icons/icon-192x192.png" alt="" width="44" height="44" class="rounded-xl" />
        FitCalorie
      </h1>
      <p class="text-gray-500 text-center mb-6">AI calorie tracker</p>

      <form @submit.prevent="submit" class="space-y-4">
        <input
          v-model="email"
          type="email"
          placeholder="Email"
          class="neon-input w-full px-4 py-3 rounded-xl text-center"
          :disabled="loading"
        />
        <input
          v-model="password"
          type="password"
          placeholder="Password"
          class="neon-input w-full px-4 py-3 rounded-xl text-center"
          :disabled="loading"
        />
        <button
          type="submit"
          class="btn-neon w-full py-3 rounded-xl font-medium disabled:opacity-50 disabled:shadow-none"
          :disabled="loading || !email || !password"
        >
          {{ loading ? "Loading..." : isRegister ? "Sign up" : "Sign in" }}
        </button>
      </form>

      <p v-if="error" role="alert" class="text-rose-400 text-center mt-4 text-sm">{{ error }}</p>
      <p v-if="notice" role="status" class="text-cyan-300 text-center mt-4 text-sm">{{ notice }}</p>

      <p class="text-center mt-4 text-sm text-gray-500">
        <button :disabled="loading" class="text-cyan-400 underline hover:text-cyan-300" @click="toggleMode">
          {{ isRegister ? "Already have an account? Sign in" : "No account? Sign up" }}
        </button>
      </p>
    </div>
  </div>
</template>
