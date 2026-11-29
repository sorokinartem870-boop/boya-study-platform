package ru.boyastudy.app

import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

class AuthRepository {
    private val auth get() = SupabaseProvider.client.auth
    suspend fun hasSession(): Boolean = auth.currentSessionOrNull() != null
    suspend fun signIn(username: String, password: String) {
        auth.signInWith(Email) {
            email = username.trim().lowercase() + "@example.com"
            this.password = password
        }
    }
    suspend fun signUp(username: String, fullName: String, password: String) {
        auth.signUpWith(Email) {
            email = username.trim().lowercase() + "@example.com"
            this.password = password
            data = buildJsonObject {
                put("username", username.trim().lowercase())
                put("full_name", fullName.trim())
            }
        }
    }
    suspend fun signOut() { auth.signOut() }
}
