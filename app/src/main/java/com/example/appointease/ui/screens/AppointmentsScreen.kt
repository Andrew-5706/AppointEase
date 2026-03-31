package com.example.appointease.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.appointease.models.Appointment
import com.example.appointease.models.AppointmentStatus
import com.example.appointease.models.UserRole
import com.example.appointease.repository.AppointmentRepository
import com.example.appointease.repository.AuthRepository
import com.example.appointease.repository.ServiceRepository
import java.text.SimpleDateFormat
import java.util.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppointmentsScreen(onBack: () -> Unit) {
    val currentUser = AuthRepository.currentUser.collectAsState().value
    val appointments by AppointmentRepository.appointments.collectAsState()
    
    val userAppointments = appointments.filter { 
        if (currentUser?.role == UserRole.PROVIDER) {
            it.providerId == currentUser.id
        } else {
            it.customerId == currentUser?.id
        }
    }.sortedByDescending { it.startTime }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("My Appointments") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { padding ->
        if (userAppointments.isEmpty()) {
            Box(modifier = Modifier.fillMaxSize().padding(padding), contentAlignment = androidx.compose.ui.Alignment.Center) {
                Text("No appointments found.")
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(userAppointments) { appointment ->
                    AppointmentItem(
                        appointment = appointment, 
                        isProvider = currentUser?.role == UserRole.PROVIDER,
                        onUpdateStatus = { newStatus ->
                            AppointmentRepository.updateStatus(appointment.id, newStatus)
                        }
                    )
                }
            }
        }
    }
}

@Composable
fun AppointmentItem(
    appointment: Appointment, 
    isProvider: Boolean,
    onUpdateStatus: (AppointmentStatus) -> Unit
) {
    val service = ServiceRepository.getServiceById(appointment.serviceId)
    val dateFormat = SimpleDateFormat("MMM dd, yyyy", Locale.getDefault())
    val timeFormat = SimpleDateFormat("hh:mm a", Locale.getDefault())

    Card(
        modifier = Modifier.fillMaxWidth(),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(text = service?.name ?: "Unknown Service", style = MaterialTheme.typography.titleMedium)
                StatusBadge(status = appointment.status)
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(text = "Date: ${dateFormat.format(appointment.startTime)}", style = MaterialTheme.typography.bodyMedium)
            Text(text = "Time: ${timeFormat.format(appointment.startTime)} - ${timeFormat.format(appointment.endTime)}", style = MaterialTheme.typography.bodyMedium)
            
            if (isProvider && appointment.status == AppointmentStatus.PENDING) {
                Spacer(modifier = Modifier.height(16.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { onUpdateStatus(AppointmentStatus.CONFIRMED) },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = androidx.compose.ui.graphics.Color(0xFF4CAF50))
                    ) {
                        Text("Confirm")
                    }
                    OutlinedButton(
                        onClick = { onUpdateStatus(AppointmentStatus.CANCELLED) },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text("Reject")
                    }
                }
            } else if (isProvider && appointment.status == AppointmentStatus.CONFIRMED) {
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = { onUpdateStatus(AppointmentStatus.COMPLETED) },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Mark as Completed")
                }
            }
        }
    }
}

@Composable
fun StatusBadge(status: AppointmentStatus) {
    val color = when (status) {
        AppointmentStatus.PENDING -> MaterialTheme.colorScheme.primary
        AppointmentStatus.CONFIRMED -> androidx.compose.ui.graphics.Color(0xFF4CAF50)
        AppointmentStatus.COMPLETED -> MaterialTheme.colorScheme.secondary
        AppointmentStatus.CANCELLED -> MaterialTheme.colorScheme.error
    }
    Surface(
        color = color.copy(alpha = 0.1f),
        shape = MaterialTheme.shapes.small,
        border = androidx.compose.foundation.BorderStroke(1.dp, color)
    ) {
        Text(
            text = status.name,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
            style = MaterialTheme.typography.labelSmall,
            color = color
        )
    }
}
