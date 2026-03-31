package com.example.appointease.repository

import com.example.appointease.models.User
import com.example.appointease.models.UserRole
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

object AuthRepository {
    private val _currentUser = MutableStateFlow<User?>(null)
    val currentUser: StateFlow<User?> = _currentUser

    fun login(email: String, role: UserRole) {
        _currentUser.value = User(
            id = if (role == UserRole.PROVIDER) "p1" else "c1",
            name = if (role == UserRole.PROVIDER) "Dr. Smith" else "John Doe",
            email = email,
            role = role
        )
    }

    fun logout() {
        _currentUser.value = null
    }
}
