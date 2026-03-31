package com.example.appointease.repository

import com.example.appointease.models.Service
import com.example.appointease.models.ServiceCategory
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import java.util.UUID

object ServiceRepository {
    private val _services = MutableStateFlow<List<Service>>(
        listOf(
            Service(
                id = UUID.randomUUID().toString(),
                providerId = "p1",
                name = "General Consultation",
                description = "Basic health checkup and consultation.",
                category = ServiceCategory.HEALTHCARE,
                durationMinutes = 30,
                price = 500.0
            ),
            Service(
                id = UUID.randomUUID().toString(),
                providerId = "p2",
                name = "Haircut & Styling",
                description = "Premium haircut and styling service.",
                category = ServiceCategory.SALON,
                durationMinutes = 60,
                price = 800.0
            ),
            Service(
                id = UUID.randomUUID().toString(),
                providerId = "p3",
                name = "Financial Planning",
                description = "Expert financial advice and planning.",
                category = ServiceCategory.CONSULTING,
                durationMinutes = 45,
                price = 1500.0
            )
        )
    )
    val services: StateFlow<List<Service>> = _services

    fun getServiceById(id: String): Service? {
        return _services.value.find { it.id == id }
    }

    fun addService(service: Service) {
        _services.value = _services.value + service
    }
}
