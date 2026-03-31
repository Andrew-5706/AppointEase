package com.example.appointease.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.appointease.repository.ServiceRepository

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ServiceDetailsScreen(
    serviceId: String,
    onBookClick: (String) -> Unit,
    onBack: () -> Unit
) {
    val service = ServiceRepository.getServiceById(serviceId)

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Service Details") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { padding ->
        if (service != null) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
                    .padding(16.dp)
            ) {
                Text(text = service.name, style = MaterialTheme.typography.headlineMedium)
                Text(text = service.category.name, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.primary)
                Spacer(modifier = Modifier.height(16.dp))
                
                Text(text = "Description", style = MaterialTheme.typography.titleMedium)
                Text(text = service.description ?: "No description available.", style = MaterialTheme.typography.bodyMedium)
                
                Spacer(modifier = Modifier.height(16.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(text = "Duration", style = MaterialTheme.typography.titleMedium)
                    Text(text = "${service.durationMinutes} mins")
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(text = "Price", style = MaterialTheme.typography.titleMedium)
                    Text(text = "${service.currency} ${service.price}")
                }
                
                Spacer(modifier = Modifier.weight(1f))
                
                Button(
                    onClick = { onBookClick(service.id) },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Book Now")
                }
            }
        } else {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = androidx.compose.ui.Alignment.Center) {
                Text("Service not found")
            }
        }
    }
}
