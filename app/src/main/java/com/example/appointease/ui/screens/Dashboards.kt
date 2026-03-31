package com.example.appointease.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun CustomerDashboardScreen(onBrowseServices: () -> Unit, onViewAppointments: () -> Unit, onLogout: () -> Unit) {
    Scaffold(
        topBar = {
            TopAppBar(title = { Text("Customer Dashboard") }, actions = {
                TextButton(onClick = onLogout) {
                    Text("Logout", color = MaterialTheme.colorScheme.error)
                }
            })
        }
    ) { padding ->
        Column(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("Welcome, Customer!", style = MaterialTheme.typography.headlineMedium)
            Spacer(modifier = Modifier.height(16.dp))
            Button(onClick = onBrowseServices, modifier = Modifier.fillMaxWidth()) {
                Text("Browse Services")
            }
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedButton(onClick = onViewAppointments, modifier = Modifier.fillMaxWidth()) {
                Text("My Appointments")
            }
        }
    }
}

@Composable
fun ProviderDashboardScreen(onViewAppointments: () -> Unit, onManageServices: () -> Unit, onAddService: () -> Unit, onLogout: () -> Unit) {
    Scaffold(
        topBar = {
            TopAppBar(title = { Text("Provider Dashboard") }, actions = {
                TextButton(onClick = onLogout) {
                    Text("Logout", color = MaterialTheme.colorScheme.error)
                }
            })
        }
    ) { padding ->
        Column(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("Welcome, Provider!", style = MaterialTheme.typography.headlineMedium)
            Spacer(modifier = Modifier.height(16.dp))
            Button(onClick = onViewAppointments, modifier = Modifier.fillMaxWidth()) {
                Text("View Appointments")
            }
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedButton(onClick = onManageServices, modifier = Modifier.fillMaxWidth()) {
                Text("Manage My Services")
            }
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedButton(onClick = onAddService, modifier = Modifier.fillMaxWidth()) {
                Text("Add New Service")
            }
        }
    }
}

@Composable
fun AdminDashboardScreen(onLogout: () -> Unit) {
    Scaffold(
        topBar = {
            TopAppBar(title = { Text("Admin Dashboard") }, actions = {
                TextButton(onClick = onLogout) {
                    Text("Logout", color = MaterialTheme.colorScheme.error)
                }
            })
        }
    ) { padding ->
        Column(
            modifier = Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("Welcome, Admin!", style = MaterialTheme.typography.headlineMedium)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TopAppBar(title: @Composable () -> Unit, actions: @Composable RowScope.() -> Unit = {}) {
    CenterAlignedTopAppBar(title = title, actions = actions)
}
