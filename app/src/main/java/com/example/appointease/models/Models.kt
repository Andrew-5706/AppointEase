package com.example.appointease.models

import java.util.Date

enum class UserRole {
    CUSTOMER, PROVIDER, ADMIN
}

data class User(
    val id: String,
    val name: String,
    val email: String,
    val role: UserRole,
    val isVerified: Boolean = false,
    val profilePhoto: String? = null
)

enum class ServiceCategory {
    HEALTHCARE, SALON, CONSULTING, OTHER
}

data class Service(
    val id: String,
    val providerId: String,
    val name: String,
    val description: String?,
    val category: ServiceCategory,
    val durationMinutes: Int,
    val price: Double,
    val currency: String = "INR",
    val isActive: Boolean = true
)

enum class AppointmentStatus {
    PENDING, CONFIRMED, COMPLETED, CANCELLED
}

data class Appointment(
    val id: String,
    val customerId: String,
    val providerId: String,
    val serviceId: String,
    val startTime: Date,
    val endTime: Date,
    val status: AppointmentStatus,
    val providerNotes: String? = null,
    val cancellationReason: String? = null
)
