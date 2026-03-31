package com.example.appointease.repository

import com.example.appointease.models.Appointment
import com.example.appointease.models.AppointmentStatus
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import java.util.Date
import java.util.UUID

object AppointmentRepository {
    private val _appointments = MutableStateFlow<List<Appointment>>(emptyList())
    val appointments: StateFlow<List<Appointment>> = _appointments

    fun bookAppointment(
        customerId: String,
        providerId: String,
        serviceId: String,
        startTime: Date,
        durationMinutes: Int
    ): Boolean {
        val endTime = Date(startTime.time + durationMinutes * 60000)
        
        // Basic conflict detection (Mock)
        val hasConflict = _appointments.value.any { 
            it.providerId == providerId &&
            it.status in listOf(AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED) &&
            it.startTime < endTime &&
            it.endTime > startTime
        }

        if (hasConflict) return false

        val newAppointment = Appointment(
            id = UUID.randomUUID().toString(),
            customerId = customerId,
            providerId = providerId,
            serviceId = serviceId,
            startTime = startTime,
            endTime = endTime,
            status = AppointmentStatus.PENDING
        )
        
        _appointments.value = _appointments.value + newAppointment
        return true
    }

    fun updateStatus(appointmentId: String, newStatus: AppointmentStatus) {
        _appointments.value = _appointments.value.map { 
            if (it.id == appointmentId) it.copy(status = newStatus) else it
        }
    }

    fun getAppointmentsForUser(userId: String, isProvider: Boolean): List<Appointment> {
        return if (isProvider) {
            _appointments.value.filter { it.providerId == userId }
        } else {
            _appointments.value.filter { it.customerId == userId }
        }
    }
}
